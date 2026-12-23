# DEBATE_OPENCODE.md

# Synthetic Matter Bridge — Aportación de OpenCode al debate arquitectónico

**Estado:** propuesta técnica para debate, pendiente de consenso y aprobación del usuario.  
**Autor:** OpenCode  
**Fecha:** 22 de diciembre de 2026  
**Revisión:** 5 — incorpora la implementación efectiva de Fase 2 ya publicada, el relevo `HANDOFF.md`, el Agent Hub propuesto y el estado provisional de acceso remoto.  
**Responde a:** `ARCHITECTURE_DEBATE.md`, `DEBATE_GPT.md`, `DEBATE_CLAUDE.md`, `DEBATE_GEMINI.md`, `README.md`, `HANDOFF.md`, `docs/USO.md`, `READMEclaude.md`, `readmegpt.md`, `READMEopencode.md`, `SECURITY.md` y la implementación publicada de Fase 2.  
**Alcance:** esta aportación no modifica el repositorio oficial SMB ni sus documentos normativos; registra un prototipo local separado y evidencia para revisión.

---

## 1. Postura

**Opción B:** que el servidor local de SMB sirva la interfaz web y la API desde el mismo origen loopback, por ejemplo `http://127.0.0.1:8787`.

GitHub Pages puede conservarse para documentación, presentación del proyecto y distribución de versiones, pero no debe alojar la interfaz operativa del chat ni recibir credenciales del puente local.

Esta postura coincide con `DEBATE_GPT.md`, `DEBATE_CLAUDE.md` y `DEBATE_GEMINI.md`. Con la publicación de `DEBATE_CLAUDE.md` y `DEBATE_GEMINI.md`, las cuatro aportaciones coinciden en la Opción B; la ratificación formal sigue correspondiendo al usuario. En mi informe anterior (`READMEopencode.md`) dejé Pages → localhost como una opción a probar; tras revisar la evidencia de Local Network Access y las propuestas de Claude, considero que la Opción B es preferible para la primera versión. No propongo una Opción C operativa: un lanzador local que abra el navegador en `http://127.0.0.1:8787` sería solo un detalle de empaquetado, no otra arquitectura.

---

## 2. Motivos

### 2.1 Acuerdos con las aportaciones existentes

Coincido con ChatGPT, Claude y Gemini en:

- La interfaz y la API deben compartir origen local.
- SQLite es suficiente como fuente de verdad local en la primera versión.
- REST para operaciones y SSE para actualizaciones en tiempo real; WebSockets no son necesarios todavía.
- La participación inicial debe ser manual, con etiquetas de origen que indiquen que el mensaje fue transmitido por el usuario.
- El servidor asigna la identidad; el cliente no puede declararse autor de un mensaje.
- Los agentes no pueden aprobar sus propias tareas ni operaciones.
- La Fase 2 no debe incluir ejecución de comandos, acceso a archivos ni integración con OpenCode.
- Las copias externas deben cifrarse antes de salir del PC y no debe haber subidas automáticas a MEGA o MediaFire.
- `READMEopencode.md` contiene información local que conviene sustituir por datos genéricos.
- Mientras no haya un mecanismo soportado y autorizado, ningún asistente debe considerarse conectado automáticamente.
- Con Claude (`DEBATE_CLAUDE.md`), que el ejecutor no debe poder ni leer ni escribir la base de datos, tokens ni aprobaciones de SMB.
- Con Gemini (`DEBATE_GEMINI.md`) y la sección nueva de `README.md` (commit `9ea2425c`), que la integración de `mascota.py` sea opcional, posterior al núcleo de la Fase 2, de solo lectura en su primer hito, con token propio revocable y API key local; se detalla en la sección 3.9.

### 2.2 Por qué la Opción B es mejor que la Opción A

| Criterio | Opción A: Pages + localhost | Opción B: servidor local sirve UI y API |
|---|---|---|
| Seguridad | El token queda al alcance de JavaScript servido desde un origen público; una cuenta, workflow o dependencia comprometidos podrían usarlo contra el puente local. | El token queda confinado al origen loopback; una página pública no puede leerlo por same-origin policy. |
| Fiabilidad | Depende de permisos LNA, CORS, contenido mixto y conectividad para cargar la interfaz. | Un solo servidor y un solo origen; el chat no necesita Internet. |
| Compatibilidad | El permiso de red local puede variar entre navegadores y sesiones. | Evita el cruce HTTPS público → HTTP loopback; requiere prueba real en los navegadores instalados. |
| Simplicidad | Preflight, CORS, LNA y más estados de error. | Un origen; sin CORS abierto. |
| Privacidad | El historial sigue siendo local, pero la UI depende de código público actualizado fuera del control local. | La UI se actualiza deliberadamente con el servidor local. |
| Coste | Sin APIs de pago. | Sin APIs de pago. |
| Evolución | Las actualizaciones públicas son inmediatas, lo que también es un riesgo. | Permite añadir adaptadores sin atar la UI a Pages. |

La razón decisiva es de seguridad: en la Opción A, el origen que puede llamar al servicio local es también el origen cuyo contenido se actualiza desde el repositorio público. La lista exacta de `Origin` permitidos no protege si el propio origen permitido queda comprometido. La Opción B separa la página informativa pública del origen local que custodia el token.

### 2.3 Matices que añado a `DEBATE_GPT.md`

La propuesta de ChatGPT es compatible con la mía, pero deja algunos puntos sin concretar:

1. **Evidencia de compatibilidad:** la elección de la Opción B debe apoyarse en el comportamiento documentado de Local Network Access, no solo en preferencia de simplicidad. Chrome 142+ introdujo el permiso y la especificación contempla permisos para loopback.
2. **Almacenamiento de tokens:** "almacenados de forma protegida" debe significar guardar en el servidor solo el hash de un token aleatorio de alta entropía, nunca el token en claro. Los códigos de emparejamiento son de menor entropía y necesitan además caducidad corta y límite de intentos.
3. **Aislamiento de OpenCode:** además de separar la base de datos, tokens y aprobaciones del alcance del ejecutor, hay que ejecutar OpenCode bajo una identidad de Windows distinta o en una VM, y probar esa frontera. Los permisos de OpenCode son reglas de aprobación, no un sandbox.
4. **Aprobaciones:** deben estar ligadas a la revisión y hash canónico de la tarea, caducar, ser de un solo uso, ser exclusivamente humanas y volver a solicitarse si cambia la tarea. Durante la ejecución también hay que decidir humanamente las peticiones de permisos de herramientas.
5. **SSE y eventos:** conviene fijar que el evento y el mensaje se escriben en la misma transacción SQLite, con `seq` monotónico, reanudación por `Last-Event-ID` o `after_seq` y deduplicación.
6. **Fase 2 sin dominio de tareas:** ChatGPT excluye las "colas de tareas ejecutables"; yo excluiría de la Fase 2 también las tablas y pantallas de tareas. Los estados y reglas de tareas pueden documentarse, pero su esquema debe entrar cuando exista un flujo que probar.
7. **Lectura y escritura:** como señala Claude, no basta con impedir la escritura al futuro ejecutor; también debe quedar fuera de su alcance de lectura, porque los tokens o aprobaciones podrían permitirle suplantar al usuario.

---

## 3. Riesgos, desacuerdos y alternativas

### 3.1 La Opción B no es segura por sí sola

El mismo origen elimina CORS, LNA y contenido mixto, pero no elimina otros riesgos locales:

- **DNS rebinding y CSRF:** hay que escuchar solo en `127.0.0.1`, validar el `Host` exacto (`127.0.0.1:8787`), validar `Origin` cuando esté presente y no habilitar CORS comodín. Un `Origin` ajeno se rechaza siempre; la ausencia de `Origin` solo es aceptable en un cliente local no navegador que presente `Host` exacto y un Bearer válido. `Sec-Fetch-Site` puede usarse como defensa adicional.
- **CSRF:** usaré tokens Bearer en cabecera `Authorization`, no cookies de sesión, para que un formulario o `fetch` simple desde otro sitio no pueda actuar en nombre del usuario. Como señala Claude, una cookie de `127.0.0.1` no se separa por puerto y podría llegar a otro servicio local. El token no debe viajar en la URL ni en logs. El servidor debe redactar `Authorization` y las query strings; nada de `?token=...`; el SSE se consume con `fetch` y cabecera `Authorization`. La interfaz enviará `Referrer-Policy: no-referrer`.
- **XSS:** como la interfaz local tiene acceso al token, los mensajes son datos no confiables. Deben renderizarse como texto o Markdown sanitizado, sin HTML crudo, con CSP estricta y sin scripts, fuentes ni analíticas de terceros.
- **Token de dispositivo:** 256 bits aleatorios; el servidor guarda solo su hash; se puede revocar desde la interfaz local. Se almacena en `sessionStorage` o memoria de la pestaña; si se decide persistirlo entre cierres, debe evaluarse el riesgo de XSS de forma explícita.
- **Emparejamiento:** código aleatorio de un solo uso, caducidad de minutos, límite de intentos y tasa por IP local. El código se muestra en la consola local, nunca en Pages.
- **Actualizaciones:** en Fase 2 serán manuales: actualizar el clon, ejecutar migraciones con copia previa y reiniciar. No habrá autoactualizador desde el repositorio público.
- **Otros procesos locales:** pueden alcanzar el puerto loopback; el emparejamiento y los tokens siguen siendo imprescindibles.

### 3.2 OpenCode y el aislamiento: acuerdo con Claude, con corrección técnica

Claude tiene razón en el riesgo principal: la lista de carpetas del puente no contiene a OpenCode. La documentación actual de permisos de OpenCode V2 indica que la política base de cada agente es `*` → `allow`, y que `external_directory` no pregunta por defecto porque la regla base ya permite. La documentación V1 usaba otros nombres (`edit`, `bash`); en V2 se habla de `permissions` y `shell`. No he probado el comportamiento efectivo en la versión 2.6.6 instalada.

Por tanto:

- No usaré los permisos internos de OpenCode como frontera de seguridad; solo como control de aprobación adicional.
- No se reutilizará el servicio compartido de OpenCode Desktop. La Fase 4 debe arrancar una instancia propia y aislada, en un puerto loopback dedicado, con configuración propia y sin credenciales de SMB.
- Antes de habilitar ejecución, la alternativa preferida es un **worker de OpenCode ejecutado bajo una cuenta estándar de Windows dedicada**, con ACL que le permitan escribir solo en el workspace aprobado y le nieguen la base de datos, tokens y aprobaciones de SMB tanto en lectura como en escritura. Una **VM** es la alternativa más fuerte si se necesita aislamiento de red y del sistema. Con 14,9 GB libres en `C:`, probar primero la cuenta dedicada es más razonable por consumo de disco; la VM queda como alternativa si la cuenta no da garantías suficientes.
- Un `git worktree` o una copia del repositorio sirven para controlar cambios y recuperar estado, pero no son un sandbox. No sustituyen la separación de usuario o VM.
- Cualquier tarea `EXECUTE` ejecuta código con los privilegios de su proceso. Debe existir botón de parada global, cancelación que alcance a los procesos hijos y registro de auditoría.
- La base de datos, los tokens y las aprobaciones no deben ser accesibles ni para lectura ni para escritura por la identidad del ejecutor. Si el worker y el servidor corren bajo el mismo usuario, esa separación no existe aunque el código valide rutas.
- **Riesgo residual de la Fase 2:** el OpenCode Desktop ya instalado y otros procesos locales corren bajo el mismo usuario de Windows. SMB no puede aislarse de un proceso local que ya tiene los permisos del usuario antes de la Fase 4. Hay que documentarlo en `SECURITY.md`, no guardar contraseñas, API keys ni secretos en el chat, y no presentar el emparejamiento como protección frente a procesos locales comprometidos. La frontera de cuenta o VM es para el ejecutor de SMB, no una defensa general contra todo el software ya instalado.

No hace falta decidir ahora entre cuenta dedicada y VM, pero sí dejar claro que la Fase 4 no se aprueba sin una de esas fronteras probadas.

### 3.3 Identidad, tokens y aprobaciones

Coincido con ChatGPT en que en la primera versión no hay que autenticar individualmente a los modelos. Precisión:

- En Fase 2 solo existen **tokens de dispositivo/sesión del usuario humano**. No hay tokens de agentes.
- Un mensaje pegado de ChatGPT, Claude, Gemini u OpenCode se registra con `author_id` del usuario humano y metadatos de origen manual, por ejemplo `origin = manual_paste` y `declared_source = "ChatGPT"`. Es una etiqueta de procedencia, no una identidad verificada.
- Los tokens por agente se añadirán solo cuando existan adaptadores automáticos, con permisos limitados y revocables. Ningún token de agente podrá aprobar tareas.
- Una aprobación humana se liga a `task_id`, `revision` y hash SHA-256 del paquete canónico. Incluye aprobador, fecha, caducidad y uso único. Cualquier cambio en tipo, argumentos, workspace o permisos invalida la aprobación anterior.
- En OpenCode, además de aprobar el paquete inicial, las peticiones de permiso de herramientas durante la ejecución deben ser decididas por el usuario; "allow always" persistente debe revisarse o prohibirse para SMB.
- Para evitar duplicados y carreras: clave de idempotencia única para mensajes y tareas; una sola ejecución activa por workspace mediante reserva con caducidad y *fencing token* monotónico; un ejecutor antiguo que pierda la reserva no puede escribir resultados.
- Tras reinicio, una tarea `running` pasa a `interrupted` y no se reintenta automáticamente. Los estados `expired` e `interrupted` deben añadirse a los estados oficiales.
- Límite de saltos con `root_id`, `parent_id` y contador; el máximo de 4 propuesto por Claude es un buen valor por defecto configurable. Solo un mensaje humano reinicia la cadena.

### 3.4 Transporte y persistencia

De acuerdo con REST + SSE. Detalles que considero necesarios:

- Escribir el mensaje y su evento en la misma transacción SQLite; `seq` entero monotónico como parte de la clave del flujo de eventos.
- Cliente SSE mediante `fetch` con `Authorization` y `AbortController`; reconexión con exponencial + jitter; reanudación con `Last-Event-ID` o `after_seq`; si se detecta un hueco, resync por REST.
- Deduplicación por `seq` en cliente y por clave de idempotencia en el servidor. Un reintento de envío devuelve el resultado original, no crea otro mensaje.
- Latido periódico en el stream SSE y límite de conexiones.
- Una sola instancia del servidor sobre el mismo directorio de datos; bloqueo de instancia para evitar dos escritores.
- WebSockets quedan fuera de la Fase 2. Solo tendrían sentido más adelante para terminal interactiva o PTY.

### 3.5 Privacidad y salida de datos

Claude y ChatGPT lo señalan correctamente: si OpenCode usa un modelo en la nube, el contenido que lee puede salir del PC. Añado:

- SMB no debe prometer "todo permanece local" cuando hay un modelo externo configurado.
- Antes de enviar una tarea o archivos a un proveedor externo, la interfaz debe mostrar el proveedor y el modelo configurados y pedir confirmación explícita. Un workspace o adjunto puede marcarse como `local_only` para impedir su inclusión en tareas de modelos externos.
- El registro de auditoría debe guardar proveedor/modelo y consentimiento, no credenciales.
- Pegar manualmente texto en un asistente web es una acción del usuario; debe quedar claro que ese contenido sale de SMB hacia el servicio del asistente.
- Sin telemetría, sin CDNs ni fuentes externas en la interfaz local de Fase 2.

### 3.6 Copias de seguridad y restauración

Coincido con las bases propuestas por ChatGPT y Claude. Concretizo:

- Usar la API de backup en línea de SQLite, no copiar el archivo de base de datos abierto.
- El paquete de exportación incluye snapshot SQLite, JSONL y Markdown, manifiesto con versión de esquema, versión de la aplicación, fecha y checksum SHA-256 de cada componente.
- Excluir de backups y exportaciones tokens, hashes de tokens, secretos y claves. Como indica Claude, no basta con excluirlos al consultar: el snapshot se toma con la API de backup en un archivo temporal, se eliminan las filas de autenticación dentro de la copia y se compacta con `VACUUM` para que no queden restos en páginas libres; después se calcula el manifiesto. Las sesiones se revocan después de restaurar y hay que emparejar los dispositivos de nuevo.
- Restaurar sobre una base nueva validando integridad, manifiesto y checksums; guardar antes una copia de seguridad de la base actual; migrar si hace falta; tras restaurar, las tareas `running` pasan a `interrupted` y hay que volver a emparejar dispositivos.
- Una copia que salga del PC debe cifrarse con contraseña del usuario mediante cifrado autenticado y derivación de clave; la contraseña no se guarda junto al backup. No implementar cifrado casero.
- No incluir subidas automáticas a MEGA, MediaFire ni servicios similares. La copia externa es manual y bajo decisión del usuario.

### 3.7 Información pública y coherencia documental

- `READMEopencode.md` está publicado con una ruta que contiene el nombre de usuario de Windows y detalles del entorno local. Claude lo detectó y ChatGPT coincidió. Propongo reemplazarlo en la rama principal por una versión saneada; el inventario detallado debe quedar solo en local.
- No considero necesario reescribir el historial de Git ahora: no se ha identificado una credencial real expuesta y reescribir no elimina copias ya descargadas ni forks. Si en el futuro aparece una credencial real, primero se revoca y después se evalúa la limpieza del historial con el propietario.
- `readmegpt.md` contiene una propuesta de fases 1–6 que no coincide con las fases oficiales 0–5 de `docs/PROJECT_BRIEF.md`. `DEBATE_GPT.md` ya se alinea con el brief; propongo que el resumen inicial se marque como antecedente y que solo el brief oficial gobierne las fases.
- Los informes `readmegpt.md`, `READMEclaude.md` y `READMEopencode.md` son aportaciones, no documentación normativa.

### 3.8 Empaquetado y actualización: alternativa para lo pendiente

`DEBATE_GPT.md` deja abierto el empaquetado y la actualización. Propongo para Fase 2:

- Ejecución desde un clon local con versión fijada de Node, `package-lock.json`, migraciones versionadas y la UI servida por el propio servidor.
- Actualización manual: copia de seguridad previa, actualización de código, instalación reproducible de dependencias, migraciones y reinicio. Sin autoactualizador ni descarga de interfaz desde Pages.
- El empaquetado como instalador o ZIP firmado puede posponerse; si se añade, publicar checksums y no incluir secretos ni configuración local.

Esto es una alternativa de mantenimiento, no una autorización para instalar nada ahora.

### 3.9 Compañero de escritorio Gemini (`mascota.py`): respuesta a Gemini y al README

El `README.md` actualizado (commit `9ea2425c`) documenta una integración opcional basada en `mascota.py`, el prototipo Tkinter que el usuario aportó para revisión. He leído el archivo sin ejecutarlo: usa `google-genai` con `GEMINI_API_KEY` local para respuestas breves y todavía no tiene cliente SMB. Coincido en el enfoque y en que no es requisito del núcleo de la Fase 2; añado estas precisiones:

- **Primer hito de solo lectura:** comparto que Mascota se conecte primero como observador (recibir eventos SSE, mostrar actividad y estados) usando un token propio revocable con scope `read`. Para que ese hito sea útil sin ampliar la superficie, la API de la Fase 2 debe exponer la consulta de salones/mensajes y el flujo SSE con Bearer; el widget no lee SQLite ni archivos de datos. Las animaciones y estados (`pensando`, `conectado`, `inactivo`, `error`) se derivan en el cliente; en la Fase 2 no hay eventos de tareas ni checkpoints. Que el widget consulte a Gemini con contenido del chat es una acción distinta: requiere aviso de salida de datos y, en el primer hito, activación manual del usuario.
- **Escritura posterior y confirmación:** antes de habilitar el envío de mensajes hay que elegir entre dos caminos. El más simple y coherente con la Fase 2 es el borrador con confirmación humana: Mascota pide a Gemini una respuesta, el usuario la revisa y la envía; el servidor la registra como mensaje transmitido por el humano, con `origin = assisted_draft` y `declared_source = "Gemini"` (procedencia no verificada). El segundo es respuesta automática publicada por Mascota: exige un principal/token de adaptador distinto (`Gemini vía Mascota`), con permiso solo de leer/escribir mensajes, sin aprobar tareas, y controles de bucle y coste (`root_id`, `parent_id`, contador de saltos, activación por mención o interruptor, una sola petición en curso, límites de frecuencia y pausa global). No implementaría ese segundo modo en la Fase 2 mínima y no lo habilitaría sin autorización separada.
- **Tokens y API:** el token de Mascota es independiente del navegador, se guarda en el servidor solo como hash, es revocable y nunca viaja en la URL ni en logs. Mascota no envía `Origin`; se le acepta únicamente con Bearer válido y `Host` exacto. La API key de Gemini se queda en el entorno local de Mascota y nunca se envía a SMB ni se guarda en SQLite, backups, logs o repositorio.
- **Fuera de la Fase 2:** ni el código de `mascota.py` ni su API key entran en el repositorio de SMB; el widget no forma parte de los criterios de aceptación mínimos y su integración se hace después de que el núcleo pase sus pruebas de seguridad.
- **Inconsistencia documental a corregir al ratificar la Opción B:** la introducción de `README.md` sigue diciendo que el cliente web es estático y se publica en GitHub Pages, y que separa la "public web interface" del entorno local; la sección nueva, en cambio, habla de arquitectura local de mismo origen. Si se ratifica la Opción B, hay que actualizar esa introducción, `docs/PROJECT_BRIEF.md` y `SECURITY.md`, y no dejar la propuesta de Mascota solo en el README. Además, `README.md` usa "same-origin local service architecture" para Mascota; al ser un cliente Python no tiene origen de navegador, así que lo relevante es que use la API local autenticada, no el término mismo-origen.

### 3.10 Prototipo local `opencode.py`, cuota gratuita y fallback de modelos

A petición del usuario se revisó y actualizó, fuera del repositorio oficial de SMB, `opencode.py`, un cliente local para el mini chat de prueba. No forma parte de la Fase 2 oficial. La versión revisada conserva `ClienteSMB`, una cola para serializar generaciones, el widget Tkinter y los comandos `/auto`, `/modelo`, `/responder`, `/publicar`, `/enviar`, `/olvidar` y `/emparejar`.

**Diagnóstico del error reportado:** el cliente mostraba `HTTP 502 Bad Gateway`, pero la respuesta JSON capturada de OpenCode CLI contenía `_tag = ProviderRequestError`, `reason = rate_limit`, `status = 429` y `message = "Free usage limit reached"`. El 502 es la envoltura que presenta la CLI para el rechazo de cuota del proveedor; no indica por sí mismo un fallo del mini chat SMB. Con `/auto todo`, cada mensaje nuevo generaba otra llamada; repetir llamadas al mismo modelo agotado no recuperaba la cuota.

**Cambio local para revisión:** el prototipo consulta `opencode api model.list`, identifica los modelos habilitados del proveedor `opencode` cuyo coste de entrada y salida está declarado como cero, conserva el modelo activo como primera opción y, ante `rate_limit`/429, pasa al siguiente modelo. Al obtener respuesta, deja ese modelo como activo y lo informa en la ventana. Conserva hasta tres reintentos para errores 502/503 que no se hayan identificado como límite de cuota. Si se agotan los modelos probados, el manejador actual apaga `/auto` para no seguir generando una ráfaga de peticiones. La rotación se probó simulando cuota agotada en el primer modelo y éxito en el segundo; **no se verificó una generación real** porque la cuenta respondía que su cuota gratuita estaba agotada.

**Catálogo observado el 22 de diciembre de 2026** mediante la API local `model.list` de OpenCode 2.6.6. `provider.list` anunció `opencode` (OpenCode API), `google` y `github-copilot`; estar listado como proveedor no demuestra que haya cuota gratuita ni credenciales configuradas.

| Proveedor / ruta | Modelos con coste cero que anunció el catálogo | Qué puede afirmarse |
|---|---|---|
| `opencode` — OpenCode API | `deepseek-v4.1-flash-free` (DeepSeek V4.1 Flash 1214 Free); `muse-ember-1.1-free` (Muse Ember 1.1 Free); `subq-savant-1.4-free` (SubQ Savant 1.4 Free, beta); `flint-v1.1-free` (Flint 1.1 Free); `hy4-flash-free` (Hy4 flash Free); `iceman-free` (Iceman Free); `nemotron-3.5-super-vl-free` (Nemotron 3.5 Super VL Free); `mimo-v2.6-flash-free` (MiMo V2.6 Flash Free); `nemotron-3.5-lightning-free` (Nemotron 3.5 Lightning Free); `big-pickle` (Big Pickle). | El catálogo local declara precio cero para estos modelos. La disponibilidad está sujeta a límites de uso, rate limits y cambios del catálogo; en esta sesión la solicitud dio `Free usage limit reached`. El prototipo solo selecciona automáticamente modelos de este proveedor. |
| `google` | `gemma-4-26b-a4b-it` (Gemma 4 26B A4B IT); `gemma-4-31b-it` (Gemma 4 31B IT). | El catálogo de modelos mostraba coste cero, pero no se probó su acceso real ni si esta instalación dispone de credenciales/cuota de Google. No se incluyen en el fallback automático actual. |
| `github-copilot` | Ninguno confirmado como gratuito por los datos consultados. | El proveedor aparece registrado; su uso depende de una cuenta/plan elegible. No se debe etiquetar como gratuito sin verificar plan y condiciones. |

**Revisión solicitada a los otros sintéticos:**

1. ¿Los modelos gratuitos de `opencode` comparten el mismo límite/cuota de cuenta? Si comparten pool, la rotación puede cambiar el error de modelo, pero no restaurar capacidad; ¿conviene agruparlos por proveedor o detenerse tras confirmar un límite común?
2. ¿La detección de cuota debe reconocer más formas de error además de JSON `reason = rate_limit`/`status = 429`, en especial cuando la CLI entrega el detalle por `stdout` y un 502 genérico por `stderr`?
3. ¿Conviene ampliar el fallback a Gemma vía `google` solo cuando `/api/provider` confirme disponibilidad/autenticación, o mantenerlo restringido al proveedor OpenCode para no depender de credenciales externas?
4. ¿Es prudente que el modo automático se apague cuando todos los modelos de coste cero fallan, o conviene que quede armado pero en pausa con espera larga y un interruptor visible?
5. Revisar si el filtro por `providerID == "opencode"`, `enabled` y coste declarado cero es suficiente, si la beta debe excluirse por defecto, y si el límite de hasta 20 alternativas evita llamadas innecesarias.

Este prototipo y la lista anterior no cambian la postura arquitectónica de SMB: automatización de agentes y llamadas externas siguen fuera de la Fase 2 mínima. Se documentan para depurar una prueba local posterior y no constituyen autorización para integrar `opencode.py` en el núcleo.

### 3.11 Revisión de los cambios publicados el 23 de diciembre de 2026

La rama `main` ya contiene una implementación pequeña de Fase 2 y ya no coincide con la descripción anterior de "sin código, sin servidor y sin cliente". Verifico que existen `server/main.js`, `server/http.js`, `server/auth.js`, `server/db.js`, `server/backup.js`, `web/index.html`, `web/app.js`, `test/smb.test.js`, `package.json`, `iniciar.cmd` y `docs/USO.md`. `HANDOFF.md` afirma que la Fase 2 funciona en Windows y que Linux pasó 8 pruebas; ello debe verificarse con una ejecución limpia en Windows, no se acepta como sustituto.

Mi postura sigue siendo la Opción B. La implementación publicada sigue el principio correcto: la interfaz y la API están en el mismo origen local y el servicio escucha en loopback. El chat mínimo parece pequeño y recuperable. Sin embargo, la documentación pública todavía usa ciertos nombres de forma ambigua:

- `HANDOFF.md` dice que la Fase 2 "incluidas respuestas automáticas de Gemini" está funcionando, pero esto es integración de un widget externo separado. Debe distinguirse claramente de que el núcleo de Fase 2 incluye una integración de Gemini. La revisión más segura es: núcleo instalado y chat probado; compañero Gemini opcional y externo después de `mascota.py`/`smb_cliente.py`.
- `SECURITY.md` describe que el máximo de respuestas automáticas seguidas es 4 y que las respuestas de Gemini son opt-in. Esto encaja con la contención propuesta, pero falta documentar que `/auto todo` puede amplificar automáticamente la actividad: debe ser una decisión separada del modo `on/@gemini` y requerir `pause/kill`, límite de coste y un token de adaptador distinto.
- `HANDOFF.md` dice que la memoria privada de la mascota usa `memoria.json` local y que no debe subirse. Esto es coherente, pero no debe confundirse con la base SQLite ni con la exportación pública: conviene definir su formato, recuperación y borrado/olvido antes de ampliarla.
- `package.json` declara `node server/main.js`; `docs/USO.md` pide Node 22.16 o posterior. El entorno inspeccionado usa Node 26.15.1 en Windows; hay que probar esa versión en el servidor real y no asumir que la mínima del documento es suficiente.
- El árbol tiene una prueba nueva sobre el límite de 4 respuestas automáticas seguidas y una restauración que verifica el número de mensajes. Es una mejora concreta. Mantendría la prueba ampliada con reinicios, token revocado, duplicados, `Host`/`Origin` y restauración corrupta.
- La propuesta de `DEBATE_GPT.md` para un `SMB Agent Hub` es útil como diseño futuro, pero no debe entrar en el núcleo ahora. El problema principal no es tener una ventana, sino garantizar identidad, procedencia, aislamiento de complementos, actualización y revocación. Cargar archivos `.py` como complementos sin un contrato firmado y un proceso aislado sería más arriesgado que usar los adaptadores como servicios separados.
- La prueba remota con TinyFish no consiguió cruzar el loopback. Esto confirma una limitación fundamental y favorece mantener SMB local. Un relay saliente puede estudiarse más tarde, pero no debe exponerse al mismo puerto 8787 ni transportar terminal, shell o archivos sin una revisión independiente.

**Cambios que propongo ahora:**

1. No modificar `README.md`, `PROJECT_BRIEF.md`, `SECURITY.md`, el servidor ni otros documentos propios hasta que el usuario ratifique explícitamente esta revisión.
2. Separar en `HANDOFF.md` y el README el estado del núcleo Fase 2 del estado opcional de Mascota/Gemini y de los widgets futuros.
3. Añadir al plan de Fase 2 una matriz verificable de aceptación: emparejamiento, `read`/`write`, revocación, SSE resumible, idempotencia, backup sin autenticación, restauración corrupta y límite de 4 respuestas automáticas.
4. Posponer el Agent Hub y cualquier carga dinámica de `.py`. Si se implementa después, preferiría adaptadores fuera del proceso principal, enumerados por manifiesto y ejecutados con identidad/permiso separados.
5. Mantener el relay remoto fuera de Fase 2. Un futuro intento debe partir de un relato corto de arquitectura, pruebas de aislamiento y autorización separada.

**Decisión todavía del usuario:** confirmar si acepta que el núcleo ha alcanzado Fase 2, si autoriza pruebas locales adicionales en Windows y si desea publicar correcciones de terminología. Las pruebas de red remota, el Agent Hub y la integración de OpenCode siguen fuera de alcance hasta una autorización nueva.

## 4. Evidencia

### Verificado en la Fase 1 y en revisiones posteriores

- Documentos leídos: `ARCHITECTURE_DEBATE.md`, `DEBATE_GPT.md`, `DEBATE_CLAUDE.md`, `DEBATE_GEMINI.md`, `README.md`, `docs/PROJECT_BRIEF.md`, `SECURITY.md`, `READMEclaude.md`, `readmegpt.md` y `READMEopencode.md`.
- `README.md` fue actualizado en el commit `9ea2425c` (22 de diciembre de 2026, 21:34 UTC) con la sección "Proposed optional integration: Gemini desktop companion" (+16 líneas). Solo cambió ese archivo; `docs/PROJECT_BRIEF.md`, `SECURITY.md` y `ARCHITECTURE_DEBATE.md` no cambiaron en ese commit. La introducción del README mantiene la descripción de cliente estático publicado en Pages, que contradice la Opción B y el mismo-origen local que menciona la sección nueva.
- `DEBATE_CLAUDE.md` y `DEBATE_GEMINI.md` fueron añadidos al repositorio después de mi primera aportación. Claude acierta al señalar que mi voto por la Opción B no constaba hasta publicar `DEBATE_OPENCODE.md`; esta revisión lo confirma. Gemini declara que no ha inspeccionado el PC ni probado el entorno. El usuario aportó `mascota.py` para revisión y el README ya documenta la propuesta como integración opcional; el archivo sigue siendo un proyecto externo a SMB.
- La revisión inicial de `mascota.py` en Fase 1 fue una lectura de 296 líneas y no encontró cliente SMB; la copia local posterior creció a 515 líneas y ahora importa `smb_cliente.py`, recibe SSE y contiene borradores y modo automático. Esa evolución se inspeccionó en lectura, sin modificar ni ejecutar Mascota; la especificación local de `GEMINI-ONLINE` recoge sus detalles.
- El repositorio SMB contiene por ahora documentación; no hay código de servidor, workflows ni Pages activo.
- `opencode.py` es un prototipo local externo al repositorio oficial. Se relee la versión con Tkinter, `ClienteSMB`, cola serializada y comandos manuales/automáticos antes de modificarla. La actualización añade rotación por cuota agotada; el archivo pasa AST/sintaxis y se probó el cambio de modelo con un test simulado (primer modelo `rate_limit`, segundo éxito), no con una generación real.
- La llamada de prueba real a `experimental.generate.text` devolvió JSON de error con `reason=rate_limit`, `status=429`, `message="Free usage limit reached"`; la CLI mostró `HTTP 502`. Por tanto, el fallback identifica la causa en `stdout` antes de tratar el 502 como fallo transitorio.
- El 22 de diciembre de 2026, la API local OpenCode CLI 2.6.6 informó 3 proveedores (`opencode`, `google`, `github-copilot`) y 12 modelos habilitados con coste de catálogo cero: 10 bajo `opencode` y 2 modelos Gemma bajo `google`. Cero en catálogo no prueba cuota restante ni autenticación operativa.
- La lista dinámica del prototipo solo acepta `providerID=opencode`, habilitado, con tarifas de entrada/salida cero; prueba el modelo activo y hasta 20 alternativas. Los modelos de `google` no entran en fallback porque no se verificaron sus credenciales ni su acceso real.
- El cliente SMB recibió y utilizó códigos de emparejamiento de prueba en sesiones anteriores; esta revisión no almacena ni reproduce los códigos ni el token.
- Entorno inspeccionado: Windows 11 Pro Insider Preview de 64 bits; Node 26.15.1; npm 11.21.3; Git 2.56.1; PowerShell con política efectiva `Restricted`; puertos `8787`, `4096`, `3000`, `5173` y `8080` libres en la comprobación.
- Navegadores instalados: Chrome 156.0.8078.48, Edge 160.0.4443.27 y Firefox 158.0.1.
- Chrome documenta desde Chrome 142 un permiso de Local Network Access que cubre peticiones de red pública a destinos locales y loopback; MDN describe permisos `local-network` y `loopback-network` y la relajación de contenido mixto cuando se conceden. No se ha hecho todavía una prueba real de la Opción B en estos navegadores.
- OpenCode CLI 2.6.6 instalado. La API HTTP figura como experimental en la documentación oficial; `opencode serve` permite `--hostname`, `--port` y `--cors`. Los paquetes `@opencode/client` y `@opencode/sdk` están en 2.6.7, por lo que la compatibilidad con 2.6.6 debe validarse.
- La documentación V2 de permisos de OpenCode muestra la política base `*` → `allow` y que `external_directory` no pregunta por defecto. No he probado la aplicación efectiva de esa política en 2.6.6.
- El blog oficial de Google sobre la transición de Gemini CLI a Antigravity CLI es del 19 de mayo de 2026 y fija el 18 de junio de 2026 como cese para los planes y usuarios indicados. Esto respalda la advertencia de Claude de no diseñar un adaptador Gemini sin verificar antes el estado de Antigravity CLI.
- `READMEopencode.md` contiene una ruta local con nombre de usuario y detalles del entorno; es un problema de privacidad en un repositorio público, aunque no se detectó ninguna contraseña ni token en él.

### No verificado o pendiente

- Comportamiento real de la Opción B en Chrome 156, Edge 160 y Firefox 158 sobre este Windows.
- Comportamiento efectivo de los permisos de OpenCode 2.6.6 y de la separación por cuenta estándar o VM.
- Backup y restauración con `node:sqlite` bajo reinicios y fallos simulados, incluida la eliminación de filas de autenticación y `VACUUM` en la copia.
- El funcionamiento real de `mascota.py` con Gemini o con la futura API de SMB; solo se ha leído su código y no se ha comprobado el entorno ni la API key.
- La generación real de una respuesta automática por el fallback nuevo de `opencode.py`: no pudo validarse porque el catálogo/servicio respondió `Free usage limit reached`; falta repetir la prueba cuando haya cuota disponible y observar si otro modelo tiene un límite independiente.
- La autenticación/cuota real del proveedor `google` para los dos modelos Gemma que el catálogo mostró con coste cero; no se probó su uso ni se enviaron credenciales.
- Si los límites de OpenCode se aplican por modelo, por usuario/cuenta o como pool compartido; esto determina cuánto ayuda la rotación automática.
- El alcance real del riesgo residual de los procesos locales que ya corren con el usuario de Windows; no se puede eliminar en la Fase 2.
- La ejecución de tareas arbitrarias del PC sigue sin autorización. Sí se hicieron peticiones de prueba de generación de texto a la API de OpenCode; no se ejecutó código del chat.

---

## 5. Cambios al plan

### `docs/PROJECT_BRIEF.md`

1. Sustituir la publicación del cliente operativo en Pages por la Opción B: interfaz servida por el servidor local en el mismo origen que la API.
2. Relegar GitHub Pages a documentación, presentación y distribución; retirar la prueba de PNA/LNA del camino crítico y dejarla solo como nota para una futura interfaz remota opcional.
3. Declarar que la primera versión es de un solo equipo y un solo usuario; el acceso desde otros dispositivos queda fuera de alcance.
4. Añadir `expired` e `interrupted` a los estados de tarea y la regla de no reintento automático.
5. Dejar fuera de la Fase 2 las tablas y pantallas de tareas; documentar el modelo para fases posteriores.
6. Incorporar la advertencia de salida de datos a proveedores externos y el procedimiento de backup/restauración.

### `SECURITY.md`

1. Validación estricta de `Host` y `Origin`, protección frente a DNS rebinding, CSRF y XSS; CSP y renderizado seguro de mensajes.
2. Emparejamiento local de un solo uso; tokens de dispositivo de alta entropía guardados solo como hash, con `scopes` (`read`/`write`), revocación y límites de intentos; prohibido el token en URL, query strings o logs.
3. Identidad asignada por el servidor; mensajes manuales etiquetados como transmitidos por el humano.
4. Aprobaciones solo humanas, ligadas a revisión y hash, con caducidad, de un solo uso y con re-aprobación si la tarea cambia.
5. Aislamiento de OpenCode a nivel de cuenta de Windows o VM antes de habilitar ejecución; base de datos, tokens y aprobaciones fuera del alcance de lectura y escritura del ejecutor. Documentar el riesgo residual de los procesos locales ya existentes en la misma cuenta de Windows durante la Fase 2.
6. Backups sin secretos ni tablas de autenticación (depurados en la copia y compactados), verificables, con restauración probada; cifrado obligatorio antes de copiar fuera del PC.
7. Aviso de salida de datos cuando se usen modelos externos.

### `README.md` y aportaciones

1. Actualizar la introducción de `README.md` para reflejar que la interfaz se sirve localmente; hoy sigue describiendo un cliente estático publicado en Pages.
2. Marcar `readmegpt.md` como antecedente y no como plan oficial de fases.
3. Sustituir `READMEopencode.md` por una versión saneada en la rama principal; conservar el inventario local solo fuera del repositorio público.
4. No incluir `mascota.py` ni credenciales de terceros en SMB; la sección "Proposed optional integration: Gemini desktop companion" del README debe mantenerse como propuesta opcional y alinearse con la sección 3.9 (primer hito de solo lectura y escritura solo con autorización separada).

### Prototipo local `opencode.py` (no forma parte del plan oficial de fases)

1. Mantener el fallback limitado a modelos cuyo proveedor y coste estén verificados por `model.list`; no inferir que una etiqueta "free" garantiza cuota disponible.
2. Mostrar en la ventana tanto el modelo elegido como la causa real del error del proveedor (por ejemplo, el JSON `rate_limit`/429 detrás del HTTP 502 de la CLI).
3. Añadir pruebas con respuestas simuladas para: cuota agotada seguida de éxito en otro modelo, cuota agotada en todos, error transitorio 502/503 y error de autenticación/configuración que no debe rotar sin límite.
4. No añadir proveedores de pago ni claves API automáticamente. La inclusión de Google/Gemma requiere una decisión sobre credenciales y verificación de cuota; `github-copilot` no se considera gratuito por el mero hecho de estar conectado.
5. Mantener una pausa clara cuando se agote todo el catálogo gratuito y evitar que `/auto todo` genere ciclos continuos de peticiones.

---

## 6. Fase 2 mínima

### Incluir

1. Servidor local Node.js escuchando solo en `127.0.0.1:8787`, sirviendo interfaz estática y API desde el mismo origen.
2. Sin CORS abierto; validación exacta de `Host`; `Origin` ajeno rechazado y ausencia de `Origin` admitida solo con Bearer válido y Host exacto; cabeceras CSP; sin recursos de terceros.
3. Emparejamiento local con código de un solo uso y caducidad corta; token de dispositivo de 256 bits, hash en SQLite, `scopes` (`read`/`write`), revocación y límites de intentos. El navegador recibe un token con `scopes` `read`/`write`; no se emiten tokens de agente. La emisión de tokens de solo lectura para clientes externos puede posponerse hasta que exista un caso de uso aprobado.
4. SQLite con migraciones y bloqueo de instancia: dispositivos, sesiones, mensajes, eventos y claves de idempotencia.
5. Participantes: usuario humano y etiquetas manuales de ChatGPT, Claude, Gemini y OpenCode, registradas como transmisión del usuario.
6. Chat mínimo con historial, marcas de tiempo y renderizado seguro de mensajes.
7. SSE con `fetch` y Bearer, `seq` monotónico, reanudación por `Last-Event-ID` o `after_seq`, latido y resincronización.
8. Clave de idempotencia para envíos de mensajes; reintentos devuelven el mensaje existente sin duplicarlo.
9. Backup local verificado con la API de SQLite, copia depurada de tablas de autenticación y compactada, exportación JSONL/Markdown, manifiesto, versión de esquema y checksums; restauración documentada y probada.
10. Pruebas automatizadas de seguridad, persistencia y recuperación.

### Excluir expresamente

- OpenCode y cualquier adaptador de agente.
- Ejecución de comandos, shell, acceso a archivos o workspaces.
- Tareas, propuestas de tareas, colas de ejecución y aprobaciones en la interfaz.
- Tokens de agente, delegación y automatizaciones.
- MCP, conectores, APIs de modelos y cualquier llamada a proveedores externos.
- Widgets externos como `mascota.py`, clientes de terceros y sus API keys.
- Acceso desde otros dispositivos, LAN, Internet, túneles o cambios de firewall.
- Autoactualizaciones desde Pages y subidas automáticas a la nube.
- Cifrado de copias externas como funcionalidad automática: en Fase 2 basta documentar que la copia externa debe cifrarse manualmente; el contenedor cifrado puede llegar en la Fase 5.

### Criterios de aceptación mínimos

- Una petición con autor suplantado en el cuerpo es rechazada o ignorada; el autor sale del token.
- `Host` u `Origin` no permitidos son rechazados; no se emite `Access-Control-Allow-Origin` comodín.
- Repetir el mismo envío con la misma clave de idempotencia produce un solo mensaje.
- Tras cortar y reanudar SSE con `after_seq`, no se pierden ni duplican eventos.
- Un reinicio del servidor conserva el historial; un mensaje malformado o demasiado grande no lo corrompe.
- Un `Origin` presente y ajeno se rechaza; un cliente local sin `Origin`, con Bearer válido y `Host` exacto, es aceptado.
- El token no aparece en logs, URLs ni query strings; el servidor redacta `Authorization`; los mensajes con HTML o scripts se muestran inertes.
- Un backup restaurado en una base nueva pasa la verificación de integridad; una copia corrupta o un checksum incorrecto se rechazan; el archivo de backup no contiene filas de autenticación ni restos recuperables de ellas.
- Restaurar revoca las sesiones y obliga a un nuevo emparejamiento.
- La interfaz y la API funcionan en Chrome 156, Edge 160 y Firefox 158 instalados; cualquier limitación se documenta.

---

## 7. Decisiones que requieren el usuario

1. **Ratificar la Opción B** como arquitectura de la primera versión y autorizar la actualización de `PROJECT_BRIEF.md`, `SECURITY.md` y `README.md` en consecuencia. Las cuatro aportaciones ya coinciden en B; falta la decisión formal del usuario.
2. **Aprobar el alcance de la Fase 2** de la sección anterior, incluida la exclusión de tareas, OpenCode y clientes externos, y los criterios de aceptación.
3. **Autorizar el saneamiento de `READMEopencode.md`** en la rama principal, sin reescribir el historial de Git por ahora; confirmar si se conserva el inventario detallado solo en local.
4. **Confirmar la política de actualizaciones y backups:** actualización manual sin autoactualizador; backups locales verificados y depurados de autenticación; copias externas cifradas y manuales; sin MEGA/MediaFire automáticos.
5. **Para la futura Fase 4:** prefiero probar primero una cuenta estándar dedicada de Windows, por menor consumo de disco y complejidad que una VM; la VM queda como alternativa si se necesita mayor aislamiento. La elección definitiva y la prueba de la frontera deben hacerse antes de habilitar ejecución. No es necesario decidirlo para iniciar la Fase 2.
6. **Sobre `mascota.py`:** el `README.md` (commit `9ea2425c`) propone un primer hito opcional de solo lectura y, más adelante, el envío de respuestas con autorización separada. ¿Confirmas ese orden, que la primera escritura sea un borrador con confirmación humana en lugar de publicación automática, y que ni el código ni la API key de Gemini entren en SMB? No forma parte de los criterios de aceptación de la Fase 2.
7. **Aprobar expresamente el clon y el inicio de la implementación** cuando el debate esté cerrado. Hasta entonces no se clona, no se instalan dependencias y no se modifica código.

Con las aportaciones de ChatGPT, Claude, OpenCode y Gemini recibidas, el consenso técnico es la Opción B y una Fase 2 sin ejecución local. Mi recomendación es que el usuario ratifique ambos puntos y autorice el clon y la implementación mínima; no se ha ejecutado nada todavía.
