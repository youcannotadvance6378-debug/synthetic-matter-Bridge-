import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { mkdtempSync, readFileSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirBase } from '../server/db.js';
import { crearAuth, hash } from '../server/auth.js';
import { crearServidor } from '../server/http.js';
import { respaldar, restaurar } from '../server/backup.js';

const carpeta = mkdtempSync(join(tmpdir(), 'smb-'));
let db, auth, app, puerto, token, lector;

async function arrancar() {
  db = abrirBase(carpeta);
  auth = crearAuth(db);
  app = crearServidor({ db, auth, puerto: 0 });
  await app.escuchar();
  puerto = app.server.address().port;
}
const parar = async () => { await app.cerrar(); db.close(); };

function pedir(metodo, ruta, { cuerpo, cabeceras = {}, t } = {}) {
  return new Promise((ok, mal) => {
    const h = { ...cabeceras };
    if (t) h.authorization = `Bearer ${t}`;
    if (cuerpo !== undefined) h['content-type'] = 'application/json';
    const req = request({ host: '127.0.0.1', port: puerto, method: metodo, path: ruta, headers: h }, (res) => {
      let d = '';
      res.on('data', (x) => (d += x));
      res.on('end', () => ok({ estado: res.statusCode, texto: d, cabeceras: res.headers }));
    });
    req.on('error', mal);
    req.end(cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo));
  });
}
const publicar = (text, clave, extra = {}, t = token) =>
  pedir('POST', '/api/messages', { t, cuerpo: { text, ...extra }, cabeceras: { 'idempotency-key': clave } });
const lista = async () => JSON.parse((await pedir('GET', '/api/messages', { t: token })).texto).messages;
const emparejar = async (scope) =>
  JSON.parse((await pedir('POST', '/api/pair', { cuerpo: { code: auth.nuevoCodigo(scope), device_name: scope, scope: 'write' } })).texto);

before(async () => {
  await arrancar();
  token = (await emparejar('write')).token;
  lector = (await emparejar('read')).token;
});
after(parar);

test('Host y Origin ajenos se rechazan', async () => {
  assert.equal((await pedir('GET', '/', { cabeceras: { host: 'evil.example' } })).estado, 421);
  assert.equal((await pedir('GET', '/api/messages', { t: token, cabeceras: { origin: 'https://evil.example' } })).estado, 403);
  const r = await pedir('GET', '/');
  assert.equal(r.estado, 200);
  assert.match(r.cabeceras['content-security-policy'], /default-src 'none'/);
  assert.equal(r.cabeceras['access-control-allow-origin'], undefined);
});

test('sin token, con token falso o revocado no se entra', async () => {
  assert.equal((await pedir('GET', '/api/messages')).estado, 401);
  assert.equal((await pedir('GET', '/api/messages', { t: 'x'.repeat(43) })).estado, 401);
  const extra = (await emparejar('read')).token;
  auth.revocar(auth.listar().at(-1).id);
  assert.equal((await pedir('GET', '/api/messages', { t: extra })).estado, 401);
});

test('el código es de un solo uso y el cliente no elige el alcance', async () => {
  const code = auth.nuevoCodigo('read');
  const a = await pedir('POST', '/api/pair', { cuerpo: { code, scope: 'write' } });
  assert.equal(JSON.parse(a.texto).scope, 'read');
  assert.equal((await pedir('POST', '/api/pair', { cuerpo: { code } })).estado, 401);
  assert.equal((await publicar('no', 'r1', {}, lector)).estado, 403);
});

test('autor falsificado ignorado y mensaje repetido guardado una vez', async () => {
  const extra = { declared_source: 'Claude', via_device: 'impostor', seq: 999 };
  assert.equal((await publicar('<img src=x onerror=alert(1)>', 'k1', extra)).estado, 201);
  assert.equal((await publicar('<img src=x onerror=alert(1)>', 'k1', extra)).estado, 200);
  assert.equal((await publicar('otro', 'k1', extra)).estado, 409);
  const [m, ...resto] = await lista();
  assert.equal(resto.length, 0);
  assert.deepEqual([m.via_device, m.origin, m.seq], ['write', 'manual_paste', 1]);
});

test('entradas no válidas no dañan el historial', async () => {
  assert.equal((await pedir('POST', '/api/messages', { t: token, cuerpo: '{mal', cabeceras: { 'idempotency-key': 'm' } })).estado, 400);
  assert.equal((await publicar('x'.repeat(70_000), 'm2')).estado, 413);
  assert.equal((await publicar('a', 'm3', { declared_source: 'Sistema' })).estado, 400);
  assert.equal((await lista()).length, 1);
});

test('SSE reanuda sin perder ni duplicar', async () => {
  await publicar('dos', 'k2');
  const vistos = [];
  const res = await fetch(`http://127.0.0.1:${puerto}/api/events?after_seq=1`, { headers: { authorization: `Bearer ${lector}` } });
  const r = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let todo = '';
  const leerHasta = async (n) => {
    while (vistos.length < n) {
      todo += (await r.read()).value;
      vistos.splice(0, vistos.length, ...[...todo.matchAll(/^id: (\d+)$/gm)].map((x) => Number(x[1])));
    }
  };
  await leerHasta(1);
  await publicar('tres', 'k3');
  await leerHasta(2);
  assert.deepEqual(vistos, [2, 3]);
  await r.cancel();
});

test('las respuestas automáticas seguidas tienen límite', async () => {
  const auto = { origin: 'auto', declared_source: 'Gemini' };
  for (let i = 1; i <= 4; i++) assert.equal((await publicar(`a${i}`, `auto${i}`, auto)).estado, 201);
  assert.equal((await publicar('a5', 'auto5', auto)).estado, 429);
  assert.equal((await publicar('humano', 'h1')).estado, 201);
  assert.equal((await publicar('a5', 'auto5', auto)).estado, 201);
});

test('reinicio conserva datos; respaldo sin credenciales y restauración', async () => {
  await parar();
  await arrancar();
  assert.equal((await lista()).length, 9);
  const copia = await respaldar(db, carpeta);
  const bytes = readFileSync(join(copia, 'smb.sqlite'));
  for (const t of [token, lector]) assert.equal(bytes.includes(hash(t)), false);
  await publicar('posterior', 'k4');
  await parar();
  await restaurar(copia, carpeta);
  await arrancar();
  assert.equal((await pedir('GET', '/api/messages', { t: token })).estado, 401);
  token = (await emparejar('write')).token;
  assert.equal((await lista()).length, 9);
  appendFileSync(join(copia, 'messages.jsonl'), 'x');
  await assert.rejects(restaurar(copia, carpeta), /Checksum/);
});
