// SPDX-License-Identifier: GPL-3.0-only
// Emparejamiento y tokens. El alcance lo fija quien genera el código, nunca el cliente.
import { createHash, randomBytes, randomInt } from 'node:crypto';

export const hash = (t) => createHash('sha256').update(t).digest('hex');

const VIDA_CODIGO_MS = 5 * 60 * 1000;
const MAX_FALLOS = 5;

export function crearAuth(db, ahora = Date.now) {
  const codigos = new Map(); // código -> { scope, caduca }
  let fallos = 0;
  return {
    nuevoCodigo(scope) {
      let codigo;
      do codigo = String(randomInt(0, 1_000_000)).padStart(6, '0');
      while (codigos.has(codigo));
      codigos.set(codigo, { scope, caduca: ahora() + VIDA_CODIGO_MS });
      fallos = 0;
      return codigo;
    },
    emparejar(codigo, nombre) {
      const dato = codigos.get(codigo);
      if (!dato || dato.caduca < ahora()) {
        codigos.delete(codigo);
        if (++fallos >= MAX_FALLOS) codigos.clear(); // hay que generar otro
        return null;
      }
      codigos.delete(codigo); // un solo uso
      const token = randomBytes(32).toString('base64url');
      db.prepare('INSERT INTO devices (name, token_hash, scope, created_at) VALUES (?,?,?,?)')
        .run(nombre, hash(token), dato.scope, new Date(ahora()).toISOString());
      return { token, scope: dato.scope };
    },
    identificar(cabecera) {
      const m = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(cabecera || '');
      if (!m) return null;
      return db.prepare('SELECT id, name, scope FROM devices WHERE token_hash=?').get(hash(m[1])) || null;
    },
    listar: () => db.prepare('SELECT id, name, scope, created_at FROM devices ORDER BY id').all(),
    revocar: (id) => db.prepare('DELETE FROM devices WHERE id=?').run(id).changes > 0,
  };
}
