// SPDX-License-Identifier: GPL-3.0-only
// El contenido de los mensajes solo se escribe con textContent, nunca como HTML.
const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem('smb_token');
let ultimo = 0;
let pendiente = null; // reutiliza la clave al reintentar el mismo envío

function api(ruta, opciones = {}) {
  const headers = { ...opciones.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opciones.body) headers['Content-Type'] = 'application/json';
  return fetch(ruta, { ...opciones, headers });
}

const aviso = (t) => { $('aviso').textContent = t; };

function mostrar(m) {
  if (m.seq <= ultimo) return;
  ultimo = m.seq;
  const li = document.createElement('li');
  const quien = document.createElement('strong');
  quien.textContent = m.declared_source === 'humano' ? 'Yo' : m.declared_source;
  const meta = document.createElement('small');
  const nota = { manual_paste: ' · pegado a mano', assisted_draft: ' · borrador asistido, según el cliente', widget: ' · desde widget', auto: ' · respuesta automática, según el cliente' }[m.origin] || '';
  meta.textContent = ` ${new Date(m.created_at).toLocaleString()}${nota}`;
  const texto = document.createElement('p');
  texto.textContent = m.text;
  li.append(quien, meta, texto);
  $('mensajes').append(li);
  li.scrollIntoView({ block: 'nearest' });
}

function olvidar() {
  token = null;
  sessionStorage.removeItem('smb_token');
  $('chat').hidden = true;
  $('emparejar').hidden = false;
  $('estado').textContent = 'Sin emparejar';
}

async function escuchar() {
  let espera = 1000;
  while (token) {
    try {
      const r = await api(`/api/events?after_seq=${ultimo}`);
      if (r.status === 401) return olvidar();
      if (!r.ok) throw new Error();
      $('estado').textContent = 'Conectado';
      espera = 1000;
      const lector = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let resto = '';
      for (;;) {
        const { value, done } = await lector.read();
        if (done) break;
        const partes = (resto + value).split('\n\n');
        resto = partes.pop();
        for (const parte of partes) {
          const data = parte.split('\n').find((l) => l.startsWith('data: '));
          if (data) mostrar(JSON.parse(data.slice(6)).message);
        }
      }
    } catch { /* se reintenta */ }
    $('estado').textContent = 'Reconectando...';
    await new Promise((ok) => setTimeout(ok, espera + Math.random() * 500));
    espera = Math.min(espera * 2, 30000);
  }
}

async function entrar() {
  const r = await api('/api/me');
  if (!r.ok) return olvidar();
  const { scope } = await r.json();
  $('emparejar').hidden = true;
  $('chat').hidden = false;
  $('envio').hidden = scope !== 'write';
  escuchar();
}

$('emparejar').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('/api/pair', { method: 'POST', body: JSON.stringify({ code: $('codigo').value, device_name: 'navegador' }) });
  if (!r.ok) return aviso('Código no válido o caducado. Genera otro en la consola.');
  token = (await r.json()).token;
  sessionStorage.setItem('smb_token', token);
  $('codigo').value = '';
  aviso('');
  entrar();
});

$('envio').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = JSON.stringify({ text: $('texto').value, declared_source: $('fuente').value, origin: 'manual' });
  if (pendiente?.body !== body) pendiente = { body, clave: crypto.randomUUID() };
  try {
    const r = await api('/api/messages', { method: 'POST', body, headers: { 'Idempotency-Key': pendiente.clave } });
    if (!r.ok) return aviso((await r.json()).error);
    pendiente = null;
    $('texto').value = '';
    aviso('');
  } catch {
    aviso('Sin conexión con SMB. Vuelve a pulsar Publicar; no se duplicará.');
  }
});

if (token) entrar();
