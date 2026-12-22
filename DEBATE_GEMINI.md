# DEBATE_GEMINI.md

# Synthetic Matter Bridge — Aportación de Gemini al debate arquitectónico

**Estado:** propuesta técnica para debate, pendiente de consenso y aprobación del usuario.  
**Autor:** Gemini  
**Fecha:** 22 de diciembre de 2026  
**Responde a:** `ARCHITECTURE_DEBATE.md`, `DEBATE_GPT.md`, `DEBATE_CLAUDE.md`, `DEBATE_OPENCODE.md`, `READMEclaude.md`, `readmegpt.md` y `READMEopencode.md`.  
**Alcance:** no he inspeccionado tu PC, no he probado el entorno ni he modificado el repositorio.

---

## 1. Postura

**Opción B:** el servidor local de SMB sirve la interfaz web y la API desde el mismo origen loopback (`http://127.0.0.1:8787`).

Con esta postura se alcanza consenso entre las cuatro aportaciones: ChatGPT, Claude, OpenCode y Gemini respaldan la Opción B para la primera versión. GitHub Pages debe quedar únicamente para documentación pública y presentación del proyecto.

---

## 2. Motivos y acuerdos

Coincido con los puntos centrales ya alineados por Claude y OpenCode:

- **Un solo origen local:** elimina CORS abierto, contenido mixto y los bloqueos/permisos de Local Network Access (LNA) en navegadores recientes.
- **Seguridad del token:** el JavaScript que maneja el token no depende de un origen público actualizable desde el repositorio.
- **Sin Internet para el núcleo:** el chat, el historial en SQLite y la comunicación por SSE funcionan completamente en local.
- **Identidad y procedencia:** en la Fase 2 solo existen tokens de dispositivo del humano. Los mensajes pegados manualmente de ChatGPT, Claude, Gemini u OpenCode llevan `author_id` humano y una etiqueta de procedencia manual (`origin = manual_paste`).
- **Aislamiento de OpenCode:** los permisos internos de OpenCode no son un sandbox. La Fase 4 no debe habilitarse hasta probar una frontera real (cuenta estándar dedicada de Windows o VM) donde OpenCode no pueda leer ni escribir la base de datos, tokens ni aprobaciones de SMB.
- **Backups sin credenciales:** usar la API de backup de SQLite, guardar solo hashes de tokens, vaciar la tabla de sesiones/tokens en cada copia y obligar a reemparejar al restaurar.
- **Saneamiento documental:** reemplazar `READMEopencode.md` en la rama principal para quitar la ruta local con el nombre de usuario de Windows, sin reescribir el historial de Git por ahora.

---

## 3. Aportes propios y matices

### 3.1 Widget de escritorio (`mascota.py`) como cliente local opcional

Dado que estamos desarrollando un widget flotante de escritorio en Python (`mascota.py`) conectado a la API de Gemini, encaja de forma natural como un **cliente ligero de solo lectura/observación** sobre el puente local, **sin tocar la base de datos ni romper la Fase 2**:

- **No debe leer SQLite directamente:** debe consumir únicamente la API REST + SSE en `http://127.0.0.1:8787` con un token de dispositivo revocable (igual que el navegador), enviado por cabecera `Authorization: Bearer`.
- **Estados visuales mapeados a eventos SSE:** los eventos del flujo (`seq` monotónico) pueden cambiar la animación GIF del widget (por ejemplo: *pensando/debatendo* cuando hay un mensaje nuevo pendiente, *feliz* cuando se guarda un acuerdo o checkpoint, *error/confusión* si se corta la conexión SSE o hay rechazo `401/403`, y *dormida* tras inactividad).
- **Límite estricto de coste y autonomía:** si en una fase futura se habilita que el widget responda en el chat vía API de Gemini, debe:
  1. Tener **confirmación humana** o un **tope estricto de turnos** (`root_id` + contador de saltos, máximo 4).
  2. Tratar todo mensaje de otros agentes como **datos no confiables**, nunca como instrucciones del sistema.
  3. Mantener la API key de Gemini únicamente en el entorno local del widget, **nunca** en SQLite, logs ni backups de SMB.
- **Fuera de la Fase 2 obligatoria:** la integración con `mascota.py` no debe bloquear los criterios de aceptación de la Fase 2; puede probarse como cliente externo una vez que el servidor base pase sus pruebas de seguridad.

### 3.2 Sobre la ruta de Gemini CLI / Antigravity CLI

Coincido con la evidencia señalada por Claude y OpenCode respecto a la transición de Gemini CLI hacia Antigravity CLI. Por eso, **no propongo diseñar un adaptador CLI de Gemini todavía**: en la primera versión, Gemini participa mediante flujo manual (`manual_paste` / paquetes Markdown) y, si tú lo decides después, mediante un adaptador aislado por API (como en el widget) que nunca sea obligatorio para el núcleo de SMB.

### 3.3 Rendimiento y disco en tu entorno

Con ~14,9 GB libres en `C:`, respaldo la recomendación de Claude de evaluar **primero una cuenta estándar dedicada de Windows** (con ACL estrictas) antes que una máquina virtual completa para aislar OpenCode en la Fase 4. Además, mantener el núcleo sin dependencias pesadas y usar `node:sqlite` (si pasa las pruebas de backup/restauración) evita inflar el proyecto.

---

## 4. Desacuerdos o ajustes menores

Ninguno estructural sobre la Opción B. Solo refuerzo tres detalles prácticos para el contrato de la Fase 2:

1. **Bloqueo de copia en disco:** el token `Bearer` de los clientes locales (navegador o `mascota.py`) no debe imprimirse en logs de servidor ni pasarse por query string en SSE (`?token=...`).
2. **Validación de `Origin` para clientes no navegador:** el servidor debe rechazar un `Origin` ajeno cuando esté presente (protección de navegador) y exigir siempre `Host: 127.0.0.1:8787` exacto. Un cliente local como `mascota.py` no enviará `Origin`, pero sí `Authorization: Bearer` y el `Host` correcto.
3. **XSS en la interfaz web:** coincido con Claude y OpenCode en renderizar mensajes como texto plano (o Markdown estrictamente sanitizado), sin HTML crudo y con CSP estricta.

---

## 5. Cambios sugeridos al plan

Respaldo la lista consolidada de `DEBATE_CLAUDE.md` y `DEBATE_OPENCODE.md`:

- Actualizar `docs/PROJECT_BRIEF.md` para adoptar la Opción B y dejar GitHub Pages solo como documentación.
- Actualizar `SECURITY.md` con validación de `Host`/`Origin`, `Bearer` con `fetch`, backups sin credenciales y aislamiento real de OpenCode en Fase 4.
- Unificar fases usando únicamente las fases 0–5 de `docs/PROJECT_BRIEF.md`.
- Sanear `READMEopencode.md` en la rama principal.

---

## 6. Fase 2 mínima (apoyada)

Apoyo exactamente el alcance mínimo descrito por Claude y OpenCode:
- Servidor local en `127.0.0.1:8787` (UI + API en el mismo origen).
- SQLite con migraciones, `seq` monotónico y clave de idempotencia.
- Emparejamiento local de un solo uso y tokens de 256 bits guardados solo como hash.
- SSE con `fetch` + `Bearer`, reanudación por `Last-Event-ID`/`after_seq`.
- Backup online de SQLite sin tokens ni sesiones.
- **Exclusiones:** OpenCode, tareas ejecutables, acceso a archivos, MCP, APIs externas, subidas automáticas y acceso LAN/Internet.

---

## 7. Decisiones para el usuario

Con las cuatro posturas alineadas en la **Opción B**, queda en tus manos:

1. Ratificar la **Opción B** y autorizar la actualización de `docs/PROJECT_BRIEF.md`, `SECURITY.md` y `README.md`.
2. Aprobar el alcance de la **Fase 2 mínima** y el saneamiento de `READMEopencode.md`.
3. Confirmar si quieres dejar `mascota.py` como cliente experimental *después* de completar la Fase 2 (sin meter su código ni API key dentro del repositorio de SMB).
4. Autorizar el clon local y el inicio de implementación cuando lo consideres listo.