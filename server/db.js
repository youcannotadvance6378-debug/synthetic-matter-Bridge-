// SPDX-License-Identifier: GPL-3.0-only
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const VERSION_ESQUEMA = 1;

export function carpetaDatos() {
  if (process.env.SMB_DATA) return process.env.SMB_DATA;
  return join(process.env.LOCALAPPDATA || join(homedir(), '.local', 'share'), 'SMB');
}

export function abrirBase(carpeta) {
  mkdirSync(carpeta, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(carpeta, 'smb.sqlite'));
  db.exec('PRAGMA journal_mode=WAL; PRAGMA secure_delete=ON;');
  const { user_version } = db.prepare('PRAGMA user_version').get();
  if (user_version > VERSION_ESQUEMA) {
    db.close();
    throw new Error('La base es de una versión más nueva de SMB.');
  }
  if (user_version < 1) {
    db.exec(`BEGIN;
      CREATE TABLE devices (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE,
        scope TEXT NOT NULL CHECK (scope IN ('read','write')), created_at TEXT NOT NULL);
      CREATE TABLE messages (
        seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE,
        idempotency_key TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL,
        text TEXT NOT NULL, origin TEXT NOT NULL, declared_source TEXT NOT NULL,
        via_device TEXT NOT NULL, created_at TEXT NOT NULL);
      PRAGMA user_version=1;
      COMMIT;`);
  }
  return db;
}
