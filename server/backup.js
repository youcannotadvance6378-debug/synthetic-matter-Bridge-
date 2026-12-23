// SPDX-License-Identifier: GPL-3.0-only
import { DatabaseSync, backup } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { VERSION_ESQUEMA } from './db.js';

const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const ARCHIVOS = ['smb.sqlite', 'messages.jsonl', 'CHAT.md'];

export async function respaldar(db, carpeta) {
  const sello = new Date().toISOString().replace(/[:.]/g, '-');
  const destino = join(carpeta, 'respaldos', sello);
  mkdirSync(destino, { recursive: true, mode: 0o700 });
  const copia = join(destino, 'smb.sqlite');
  await backup(db, copia);

  // Depura la copia: sin dispositivos ni restos en páginas libres.
  const c = new DatabaseSync(copia);
  c.exec('PRAGMA journal_mode=DELETE; PRAGMA secure_delete=ON; DELETE FROM devices; VACUUM;');
  const mensajes = c.prepare(
    'SELECT seq, id, text, origin, declared_source, via_device, created_at FROM messages ORDER BY seq').all();
  c.close();

  writeFileSync(join(destino, 'messages.jsonl'), mensajes.map((m) => JSON.stringify(m) + '\n').join(''));
  writeFileSync(join(destino, 'CHAT.md'), mensajes.map((m) =>
    `## ${m.seq}. ${m.declared_source} (${m.origin}, ${m.created_at})\n\n${m.text}\n\n`).join(''));
  writeFileSync(join(destino, 'manifest.json'), JSON.stringify({
    schema: VERSION_ESQUEMA, created_at: new Date().toISOString(), messages: mensajes.length,
    sha256: Object.fromEntries(ARCHIVOS.map((f) => [f, sha(join(destino, f))])),
  }, null, 2));
  return destino;
}

/** Llamar solo con el servidor detenido. */
export async function restaurar(origen, carpeta) {
  const manifiesto = JSON.parse(readFileSync(join(origen, 'manifest.json'), 'utf8'));
  if (manifiesto.schema > VERSION_ESQUEMA) throw new Error('Respaldo de una versión más nueva.');
  for (const f of ARCHIVOS) {
    if (sha(join(origen, f)) !== manifiesto.sha256?.[f]) throw new Error(`Checksum incorrecto: ${f}`);
  }
  const prueba = new DatabaseSync(join(origen, 'smb.sqlite'), { readOnly: true });
  const { integrity_check } = prueba.prepare('PRAGMA integrity_check').get();
  prueba.close();
  if (integrity_check !== 'ok') throw new Error('La base del respaldo está dañada.');

  const actual = join(carpeta, 'smb.sqlite');
  let anterior = null;
  if (existsSync(actual)) {
    const db = new DatabaseSync(actual);
    anterior = await respaldar(db, carpeta);
    db.close();
  }
  for (const extra of ['-wal', '-shm']) rmSync(actual + extra, { force: true });
  mkdirSync(carpeta, { recursive: true });
  copyFileSync(join(origen, 'smb.sqlite'), actual);
  return anterior;
}
