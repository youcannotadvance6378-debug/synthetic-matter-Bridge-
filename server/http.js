// SPDX-License-Identifier: GPL-3.0-only
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { hash } from './auth.js';

const MAX_CUERPO = 64 * 1024;
const MAX_TEXTO = 16_000;
const MAX_FLUJOS = 10;
const ORIGENES = ['manual', 'manual_paste', 'widget', 'assisted_draft', 'auto'];
const FUENTES = ['humano', 'ChatGPT', 'Claude', 'Gemini', 'OpenCode'];
const COLUMNAS = 'seq, id, text, origin, declared_source, via_device, created_at';

const web = (f) => readFileSync(new URL(`../web/${f}`, import.meta.url));
const ESTATICOS = {
  '/': ['text/html', web('index.html')],
  '/app.js': ['text/javascript', web('app.js')],
  '/style.css': ['text/css', web('style.css')],
};

const CABECERAS = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
};

export function crearServidor({ db, auth, puerto = 8787 }) {
  const flujos = new Set(); // { res, device, seq }
  const ritmo = new Map();  // clave -> instantes del último minuto

  function excede(clave, maximo) {
    const t = Date.now();
    const lista = (ritmo.get(clave) || []).filter((x) => t - x < 60_000);
    lista.push(t);
    ritmo.set(clave, lista);
    return lista.length > maximo;
  }

  function enviar(res, estado, cuerpo) {
    res.writeHead(estado, { ...CABECERAS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(cuerpo));
  }

  async function leerJson(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw { estado: 415 };
    const trozos = [];
    let total = 0;
    for await (const t of req) {
      total += t.length;
      if (total > MAX_CUERPO) throw { estado: 413 };
      trozos.push(t);
    }
    try {
      const v = JSON.parse(Buffer.concat(trozos).toString('utf8'));
      if (v && typeof v === 'object' && !Array.isArray(v)) return v;
    } catch { /* se responde abajo */ }
    throw { estado: 400 };
  }

  const desde = (seq, limite) =>
    db.prepare(`SELECT ${COLUMNAS} FROM messages WHERE seq>? ORDER BY seq LIMIT ?`).all(seq, limite);

  // Envía a un flujo todo lo que le falta, en orden.
  function vaciar(flujo) {
    for (;;) {
      const lote = desde(flujo.seq, 200);
      for (const m of lote) {
        flujo.res.write(`id: ${m.seq}\ndata: ${JSON.stringify({ seq: m.seq, message: m })}\n\n`);
        flujo.seq = m.seq;
      }
      if (lote.length < 200) return;
    }
  }

  const numero = (v) => (/^\d{1,15}$/.test(v || '') ? Number(v) : 0);

  async function atender(req, res) {
    // Host exacto: corta el DNS rebinding.
    const host = `127.0.0.1:${server.address().port}`;
    if (req.headers.host !== host) return enviar(res, 421, { error: 'host no permitido' });
    const origen = req.headers.origin;
    if (origen !== undefined && origen !== `http://${host}`) {
      return enviar(res, 403, { error: 'origen no permitido' });
    }
    const url = new URL(req.url, `http://${host}`);
    const ruta = `${req.method} ${url.pathname}`;

    if (req.method === 'GET' && Object.hasOwn(ESTATICOS, url.pathname)) {
      const [tipo, contenido] = ESTATICOS[url.pathname];
      res.writeHead(200, { ...CABECERAS, 'Content-Type': `${tipo}; charset=utf-8` });
      return res.end(contenido);
    }

    if (ruta === 'POST /api/pair') {
      if (excede('pair', 10)) return enviar(res, 429, { error: 'demasiados intentos' });
      const { code, device_name } = await leerJson(req);
      const nombre = String(device_name || '').trim().slice(0, 40) || 'dispositivo';
      const dado = auth.emparejar(String(code), nombre);
      return dado ? enviar(res, 201, dado) : enviar(res, 401, { error: 'código no válido' });
    }

    const device = auth.identificar(req.headers.authorization);
    if (!device) return enviar(res, 401, { error: 'no autorizado' });
    if (excede(`d${device.id}`, 120)) return enviar(res, 429, { error: 'demasiadas peticiones' });

    if (ruta === 'GET /api/me') return enviar(res, 200, { name: device.name, scope: device.scope });

    if (ruta === 'GET /api/messages') {
      return enviar(res, 200, { messages: desde(numero(url.searchParams.get('after_seq')), 500) });
    }

    if (ruta === 'POST /api/messages') {
      if (device.scope !== 'write') return enviar(res, 403, { error: 'dispositivo de solo lectura' });
      const cuerpo = await leerJson(req);
      const clave = req.headers['idempotency-key'] || '';
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(clave)) return enviar(res, 400, { error: 'falta Idempotency-Key' });
      const { text, declared_source = 'humano' } = cuerpo;
      let { origin = 'manual' } = cuerpo;
      if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXTO
          || !ORIGENES.includes(origin) || !FUENTES.includes(declared_source)) {
        return enviar(res, 400, { error: 'mensaje no válido' });
      }
      if (origin === 'manual' && declared_source !== 'humano') origin = 'manual_paste';
      const huella = hash(JSON.stringify([device.id, text, origin, declared_source]));
      const previo = db.prepare(`SELECT ${COLUMNAS}, request_hash FROM messages WHERE idempotency_key=?`).get(clave);
      if (previo) {
        const { request_hash, ...mensaje } = previo;
        return request_hash === huella
          ? enviar(res, 200, { message: mensaje })
          : enviar(res, 409, { error: 'clave reutilizada con otro contenido' });
      }
      // Freno de bucles: como máximo 4 respuestas automáticas seguidas.
      if (origin === 'auto') {
        const ultimos = db.prepare('SELECT origin FROM messages ORDER BY seq DESC LIMIT 4').all();
        if (ultimos.length === 4 && ultimos.every((u) => u.origin === 'auto')) {
          return enviar(res, 429, { error: 'límite de respuestas automáticas seguidas' });
        }
      }
      db.prepare(`INSERT INTO messages
        (id, idempotency_key, request_hash, text, origin, declared_source, via_device, created_at)
        VALUES (?,?,?,?,?,?,?,?)`)
        .run(randomUUID(), clave, huella, text, origin, declared_source, device.name, new Date().toISOString());
      const mensaje = db.prepare(`SELECT ${COLUMNAS} FROM messages WHERE idempotency_key=?`).get(clave);
      flujos.forEach(vaciar);
      return enviar(res, 201, { message: mensaje });
    }

    if (ruta === 'GET /api/events') {
      if (flujos.size >= MAX_FLUJOS) return enviar(res, 429, { error: 'demasiadas conexiones' });
      res.writeHead(200, { ...CABECERAS, 'Content-Type': 'text/event-stream; charset=utf-8' });
      res.write(': conectado\n\n');
      const flujo = {
        res, device: device.id,
        seq: Math.max(numero(url.searchParams.get('after_seq')), numero(req.headers['last-event-id'])),
      };
      flujos.add(flujo);
      req.on('close', () => flujos.delete(flujo));
      return vaciar(flujo);
    }

    return enviar(res, 404, { error: 'no existe' });
  }

  const server = createServer((req, res) => {
    atender(req, res).catch((e) => {
      if (!e.estado) console.error('Error interno:', e.message);
      if (res.headersSent) return res.end();
      enviar(res, e.estado || 500, { error: 'petición rechazada' });
    });
  });

  const latido = setInterval(() => flujos.forEach((f) => f.res.write(': latido\n\n')), 20_000);
  latido.unref();

  return {
    server,
    escuchar: () => new Promise((ok, mal) => {
      server.once('error', mal);
      server.listen(puerto, '127.0.0.1', ok); // solo loopback
    }),
    cortarDispositivo(id) {
      for (const f of flujos) if (f.device === id) { flujos.delete(f); f.res.end(); }
    },
    cerrar: () => new Promise((ok) => {
      clearInterval(latido);
      server.close(() => ok());
      server.closeAllConnections();
    }),
  };
}
