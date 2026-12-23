// SPDX-License-Identifier: GPL-3.0-only
import { createInterface } from 'node:readline';
import { createServer } from 'node:net';
import { abrirBase, carpetaDatos } from './db.js';
import { crearAuth } from './auth.js';
import { crearServidor } from './http.js';
import { respaldar, restaurar } from './backup.js';

const PUERTO = 8787;
const carpeta = carpetaDatos();

const ocupado = () => new Promise((ok) => {
  const s = createServer();
  s.once('error', () => ok(true));
  s.listen(PUERTO, '127.0.0.1', () => s.close(() => ok(false)));
});

if (await ocupado()) {
  console.error(`El puerto ${PUERTO} está ocupado. No abras la página hasta saber qué programa lo usa.`);
  process.exit(1);
}

if (process.argv[2] === 'restaurar') {
  if (!process.argv[3]) { console.error('Uso: node server/main.js restaurar CARPETA'); process.exit(1); }
  const anterior = await restaurar(process.argv[3], carpeta);
  console.log('Restaurado. Hay que emparejar de nuevo.');
  if (anterior) console.log(`La base anterior quedó en: ${anterior}`);
  process.exit(0);
}

const db = abrirBase(carpeta);
const auth = crearAuth(db);
const app = crearServidor({ db, auth, puerto: PUERTO });
await app.escuchar();

const AYUDA = 'Órdenes: codigo escritura | codigo lectura | dispositivos | revocar N | respaldo | salir';
const codigo = (s) => console.log(`Código de ${s === 'write' ? 'ESCRITURA' : 'LECTURA'}: ${auth.nuevoCodigo(s)} (5 minutos, un solo uso)`);

console.log(`SMB en http://127.0.0.1:${PUERTO}\nDatos en: ${carpeta}\n${AYUDA}`);
codigo('write');

async function salir() {
  await app.cerrar();
  db.close();
  process.exit(0);
}

createInterface({ input: process.stdin }).on('line', async (linea) => {
  const [orden, arg] = linea.trim().split(/\s+/);
  try {
    if (orden === 'codigo' && ['lectura', 'escritura'].includes(arg)) codigo(arg === 'lectura' ? 'read' : 'write');
    else if (orden === 'dispositivos') console.table(auth.listar());
    else if (orden === 'revocar' && auth.revocar(Number(arg))) { app.cortarDispositivo(Number(arg)); console.log('Revocado.'); }
    else if (orden === 'respaldo') console.log(`Respaldo sin cifrar en: ${await respaldar(db, carpeta)}`);
    else if (orden === 'salir') await salir();
    else console.log(AYUDA);
  } catch (e) {
    console.error('No se pudo completar:', e.message);
  }
});
process.on('SIGINT', salir);
