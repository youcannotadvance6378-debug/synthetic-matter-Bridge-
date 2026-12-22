# SMB: revisión técnica independiente de Claude

22 de diciembre de 2026. Basada en los documentos de OpenCode y ChatGPT y en los archivos del repositorio. No he inspeccionado tu PC ni probado nada en él; no he implementado ni modificado el repositorio.

## Veredicto

La base es buena: localhost, SQLite, participación manual y mensajes tratados como datos. Antes de aprobar la Fase 2 cambiaría dos cosas: **quién sirve la interfaz** y **cómo se contiene a OpenCode**.

## 1. Riesgos principales

### 1.1 La lista de carpetas del puente no contiene a OpenCode
El puente puede validar rutas, pero una vez que OpenCode ejecuta una tarea usa sus propias herramientas. Según su [documentación de permisos](https://opencode.ai/docs/en/permissions/), la mayoría está en `allow` por defecto, sin pedir aprobación; `external_directory` y `doom_loop` preguntan. Esos permisos son reglas de aprobación, no un aislamiento.

- Arrancar el OpenCode de SMB con configuración propia: `edit` y `bash` en `ask` o `deny`, y comprobar en la versión 2.6.6 que se aplica.
- Trabajar sobre una copia o `git worktree`.
- Antes de permitir ejecución, usar un usuario de Windows sin privilegios o una máquina virtual.
- Recordar que ejecutar pruebas es ejecutar código arbitrario: `EXECUTE` puede salir de cualquier carpeta autorizada.

### 1.2 "Los archivos permanecen locales" puede no cumplirse
Si OpenCode usa un modelo en la nube, lo que lee sale hacia ese proveedor. Lo mismo ocurre con los resultados que pegues a ChatGPT, Claude o Gemini. Conviene mostrar qué modelo se usa, avisar antes de compartir y filtrar secretos.

### 1.3 Página pública con control sobre tu PC
Con la interfaz en GitHub Pages, quien logre publicar en el repositorio controla el código que maneja tu token.

**Recomendación:** que el propio puente sirva la interfaz en `http://127.0.0.1:8787`. Al ser el mismo origen, desaparecen CORS, el contenido mixto y el permiso de [Local Network Access](https://developer.chrome.com/blog/local-network-access). Pages quedaría para presentación y documentación. Esto cambia el brief, así que lo decides tú.

En cualquier caso hay que validar la cabecera `Host` (contra *DNS rebinding*) y el `Origin`.

## 2. Componentes que faltan

**Identidad.** Un token por participante. El servidor asigna el autor; el cliente no puede declararlo. Lo que pegues a mano se marca como "transmitido por el humano".

**Aprobación separada.** Los tokens de agentes no pueden aprobar. Cada aprobación queda ligada al hash de la tarea exacta, caduca y sirve una sola vez. Si la tarea cambia, se vuelve a pedir.

**Recuperación.** Añadir los estados `expired` e `interrupted`. Tras un reinicio, una tarea en `running` pasa a revisión y no se repite sola.

## 3. Duplicados, bucles y conflictos

| Problema | Regla concreta |
|---|---|
| Mensaje o tarea repetidos | Clave de idempotencia única en SQLite |
| Dos ejecutores a la vez | Reserva con caducidad y un solo escritor por carpeta |
| Agentes que se responden sin fin | `root_id` y contador de saltos, máximo 4; solo un mensaje humano lo reinicia |
| Exceso de actividad | Límite por agente y botón de parada global |
| Instrucciones contradictorias | Los agentes proponen y solo tú autorizas; las propuestas sobre el mismo archivo se muestran juntas |

El texto de otro agente puede contener instrucciones maliciosas, incluso dentro de un log o de un archivo citado. Todos los adaptadores deben entregarlo como contenido no confiable.

## 4. Comunicación

`POST` para enviar y SSE para recibir es suficiente. Cada evento necesita un número secuencial para reanudar sin perder ni duplicar mensajes; al leer SSE con `fetch`, la reconexión hay que programarla.

## 5. Participación sin APIs de pago

1. **Manual:** exportar un paquete en Markdown (contexto, pregunta, formato de respuesta) e importar la contestación.
2. **MCP local por stdio:** no lo vi en la evaluación de OpenCode. Claude Desktop admite [servidores MCP locales](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop) sin exponer el puente a Internet. Falta confirmar que funcione con tu plan.
3. **Gemini:** el documento de OpenCode cuenta con Gemini CLI, pero [Google dejó de atender a usuarios gratuitos e individuales el 18 de junio de 2026](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/). Habría que evaluar Antigravity CLI.

En los tres casos, un asistente de consumo participa cuando inicias un turno, no por sí solo.

## 6. Diferencias entre documentos

- **Fases:** el resumen de ChatGPT propone seis; el brief oficial, de 0 a 5. Usaría solo el brief.
- **Copias de seguridad:** un backup en el mismo disco no protege si falla el PC. Primero una copia cifrada externa manual; la subida a MEGA o MediaFire, más adelante.
- **Privacidad:** el documento de OpenCode incluye tu usuario de Windows y detalles del servicio local. No lo subas al repositorio público sin quitarlos.

## 7. Qué aprobaría ahora

1. Clonar el repositorio en la ruta propuesta.
2. Fase 2 reducida: servidor en loopback que sirve su propia interfaz, SQLite, tokens por participante, mensajes manuales, SSE y exportación. Sin OpenCode ni acceso a archivos.
3. Pruebas obligatorias: autor falsificado, `Host` u `Origin` ajenos, mensaje duplicado, reinicio y restauración.
4. Dejar `AI-Bridge` intacto.
