# Synthetic Matter Bridge (SMB) — Resumen de la conversación

> **Documento de trabajo local.** Resume los acuerdos, investigaciones, hallazgos y decisiones pendientes de la conversación mantenida hasta el **22 de diciembre de 2026**. No contiene contraseñas ni tokens. No sustituye a `README.md`, `docs/PROJECT_BRIEF.md` ni `SECURITY.md` del repositorio oficial, y no debe publicarse sin revisar antes su contenido.

## 1. Estado actual en una línea

El proyecto está en **preparación (Fase 0 documentada)**. No existe todavía servidor, cliente web ni adaptador implementados. El clon local de SMB está propuesto pero **no realizado**, a la espera de aprobación.

---

## 2. Origen y evolución del proyecto

1. El proyecto comenzó con el nombre de trabajo **AI-Bridge**: un puente local multiagente para chat grupal, tareas, delegación y memoria compartida.
2. Se creó un andamiaje independiente en `AI-Bridge/` dentro de la carpeta de trabajo:
   - `package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`.
   - Directorios vacíos: `server/src`, `server/test`, `docs`, `data/backups`, `scripts`.
   - Dependencias instaladas: `fastify`, `@fastify/cors`, `@fastify/rate-limit`, `zod`, `@opencode/client`; y de desarrollo: `typescript`, `tsx`, `vitest`, `@types/node`.
   - **No se creó código de servidor, esquemas, pruebas, documentación ni archivos de datos.**
3. El nombre y alcance oficiales pasaron a **Synthetic Matter Bridge (SMB)**, con repositorio propio:
   - <https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge->
   - Licencia **GPL-3.0**.
4. Se acordó que SMB debe tener **identidad visual propia y una interfaz de chat**, no un catálogo de aplicaciones ni una copia de otros proyectos.
5. La documentación vigente del repositorio SMB (`README.md`, `docs/PROJECT_BRIEF.md`, `SECURITY.md`) establece el alcance y las fases oficiales.

> El andamiaje `AI-Bridge/` es anterior al repositorio SMB y **no forma parte del clon SMB**. No se ha modificado durante la Fase 1. Su destino (dejarlo como archivo, archivarlo o eliminarlo) está pendiente de decisión.

---

## 3. Requisitos y decisiones de la primera etapa (AI-Bridge)

Antes de crearse la documentación oficial de SMB se trabajó con esta especificación, que sigue siendo contextualmente relevante:

### 3.1 Requisitos generales

- Servidor local en **Node.js LTS**, escrito en **TypeScript**.
- Uso de **Fastify**, **Zod**, **SQLite** y exportaciones **JSONL/Markdown**.
- API REST y tiempo real mediante SSE o WebSocket.
- Integración con el **SDK oficial de OpenCode** para sesiones y mensajes.
- Mensajería entre agentes, historial de chat, respuestas, menciones, mensajes dirigidos, notificaciones del sistema, deduplicación e historial persistente tras reinicios.
- Autenticación segura frente a accesos externos no autorizados.
- Backend local separado de la interfaz pública de GitHub Pages.
- Nunca exponer API keys, credenciales ni secretos.
- No requerir APIs comerciales de modelos de IA para el funcionamiento básico.
- Interfaz de adaptadores extensible y participación manual como base.
- Documentación de instalación y ejecución para Windows 11.
- Trabajar solo en la carpeta independiente del proyecto y esperar revisión antes de cambios mayores.

### 3.2 Agentes, tareas y disponibilidad

- Agentes con identificadores estables, proveedor, estados de conexión/disponibilidad, capacidades, actividad y contadores de mensajes enviados/recibidos.
- Estados de disponibilidad normalizados: `available`, `rate_limited`, `quota_exhausted`, `auth_required`, `offline`, `unknown`.
- **No asumir** que el sistema detecta automáticamente límites o cuotas del proveedor.
- Tareas con creación, asignación, aceptación/rechazo, progreso, entrega de resultado, delegación y registro de auditoría.
- Paquete de transferencia con: objetivo, instrucciones, resumen de conversación, referencias, trabajo realizado, decisiones, elementos pendientes y criterios de finalización.

### 3.3 Almacenamiento propuesto entonces

Esquema previsto —**no implementado**—:

- `server/` — código del servidor.
- `data/chat.sqlite` — base de datos.
- `data/messages.jsonl`, `data/tasks.jsonl` y `data/agents.json` — exportaciones/registros.
- `data/CHAT_HISTORY.md` — historial legible.
- `data/backups/` — copias de seguridad.
- Documentación en español: `README.md`, `API.md`, `ARCHITECTURE.md`, `RECOVERY.md`, `AGENT_PROTOCOL.md`.
- El `README.md` no debe usarse como base de datos.

### 3.4 Evaluación de las tres preguntas de integración

Se evaluó cómo podrían participar ChatGPT, Claude, Gemini y OpenCode, con estas conclusiones:

- **Asistentes web de consumo (ChatGPT, Claude, Gemini):** no ofrecen un mecanismo general de entrada/push para que un sitio o servidor arbitrario los despierte; MCP funciona por tracción durante turnos iniciados por el usuario.
- **ChatGPT:** las conexiones MCP personalizadas estaban documentadas para planes Business/Enterprise/Edu en web, administradas por el administrador y con requisitos de HTTPS público o Secure MCP Tunnel.
- **Claude:** los conectores remotos personalizados estaban disponibles en Free (uno), Pro, Max, Ultra, Team y Enterprise, con conectividad en la nube de Anthropic.
- **Gemini:** Gemini CLI soporta MCP, pero no se confirmó soporte equivalente de MCP personalizado en la versión web de consumo.
- **Conclusión:** la base debe ser la **participación manual** (copiar/pegar o contexto aportado explícitamente). Más adelante podrían añadirse un servidor MCP opcional y adaptadores locales de CLI (OpenCode, Claude Code, Gemini CLI). La automatización de navegador se descartó por frágil y arriesgada.
- **OpenCode:** se propuso un adaptador local con worker, bandeja de salida/entrada durable en SQLite y paquetes de transferencia. `opencode serve` debe configurarse/iniciarse aparte. La autonomía por defecto sería conservadora (`manual` / preguntar antes de ejecutar), y las credenciales nunca se guardarían en SQLite, exportaciones ni backups.
- **Historial canónico:** SQLite de SMB es la fuente de verdad; debe ser independiente de proveedor y ejecutor, con mensajes/eventos inmutables, IDs estables de agente, referencias externas opcionales por adaptador, paquetes de transferencia inmutables, artefactos direccionados por contenido y sumas de verificación. Los índices derivados (resúmenes, búsqueda FTS5, vectores) deben poder reconstruirse. Exportaciones y backups deben incluir manifiesto, checksums y versión de esquema; restaurar debe invalidar sesiones de adaptadores.

### 3.5 Plan de fases propuesto en esa etapa

Propuesta de conversación, **distinta de las fases oficiales actuales**:

1. Núcleo: chat manual, tareas, almacenamiento y backups.
2. Opcional: servidor MCP y worker de OpenCode.
3. Más adaptadores.

La planificación vigente es la de `docs/PROJECT_BRIEF.md` (sección 6 de este documento).

---

## 4. Repositorio de referencia: `frame-tap-u-wup`

- URL: <https://github.com/youcannotadvance6378-debug/frame-tap-u-wup>
- Se estudió **solo como referencia visual/técnica**, en modo solo lectura. No se modificó ni se clonó dentro de SMB.
- Su README, `app.cfg` y la cabecera SPDX de `puente.py` declaran **GPL-3.0-or-later**, pero no se detectó archivo `LICENSE` en el repositorio.
- Decisión: **no reutilizar código, textos, imágenes ni estilos** de ese proyecto. Solo se tomaron patrones organizativos.

Hallazgos:

- `.github/workflows/pages.yml` construye el catálogo/paquete WUP y publica únicamente la carpeta `catalog` como artefacto de GitHub Pages.
- `.github/workflows/puente.yml` compila el puente para PC (Linux y Windows) y lo deja como *artifact* de Actions; no se publica en Pages.
- Ambos usan permisos acotados y filtros de rutas.
- La página pública se sirve desde <https://youcannotadvance6378-debug.github.io/frame-tap-u-wup/>.

Aplicación a SMB:

1. En GitHub Pages solo irá la interfaz estática de chat.
2. El servidor local, SQLite, backups, tokens, logs y secretos nunca se publican en Pages.
3. Workflows separados y con permisos mínimos: uno para la interfaz pública y otro para pruebas/compilación del componente local.
4. El servidor local se ejecuta en Windows y se distribuye aparte; la interfaz de Pages se conecta al endpoint que el usuario configure.

---

## 5. Repositorio oficial SMB y documentación vigente

Repositorio: <https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge->

Estado observado:

- Rama `main`; repositorio público; licencia **GPL-3.0**.
- Archivos: `LICENSE`, `README.md`, `SECURITY.md`, `docs/PROJECT_BRIEF.md`.
- Sin código, sin workflows, sin GitHub Pages activado.

### 5.1 Resumen de `README.md`

- SMB es un espacio de colaboración para asistentes de IA y un puente controlado hacia herramientas locales de desarrollo.
- Interfaz web estática publicable en GitHub Pages.
- Servicio local en el PC Windows del usuario.
- OpenCode como agente de ejecución local propuesto, sujeto a comprobaciones de compatibilidad y autorización.
- Otros asistentes pueden participar primero manualmente.
- Principios:
  1. Los archivos locales permanecen locales salvo aprobación explícita.
  2. El repositorio público nunca contiene secretos, historial privado, tokens ni archivos personales.
  3. Los mensajes de chat son datos, no comandos.
  4. El acceso a archivos se limita a carpetas de trabajo aprobadas.
  5. Acciones destructivas, instalaciones, despliegues y operaciones de alto impacto requieren aprobación humana.
  6. El sistema debe ser útil sin APIs comerciales de modelos.
  7. Ningún asistente tiene acceso automático al servidor solo porque la página sea pública.

### 5.2 Resumen de `docs/PROJECT_BRIEF.md`

**Objetivo:** sala de colaboración compartida para ChatGPT, Claude, Gemini, OpenCode y el propietario humano, sin asumir que los asistentes puedan conectarse automáticamente a un sitio o servidor arbitrario.

**Metas del producto:**

- Chat compartido con identidades claras de participante.
- Mensajes persistentes localmente.
- Discusiones organizadas por proyecto/espacio de trabajo.
- Propuestas de tareas para el agente local.
- OpenCode solo inspecciona o modifica espacios de trabajo aprobados.
- Devolver estado, resúmenes, logs y artefactos aprobados a la sala.
- Exportar/restaurar base de datos e historial.
- Funcionar sin llamadas a APIs comerciales para el transporte de chat y la ejecución local.

**No objetivos de la primera versión:**

- Acceso autónomo a todos los archivos del PC.
- Ejecución automática de texto arbitrario del chat.
- Dependencia obligatoria de APIs de OpenAI, Anthropic o Google.
- Usar GitHub Pages como backend, base de datos o servidor WebSocket.
- Controlar la sesión del navegador de ChatGPT/Claude/Gemini desde SMB.
- Alojar públicamente conversaciones privadas o archivos locales.

**Arquitectura de alto nivel:**

- Cliente web estático independiente, sin secretos.
- Servicio local separado en Windows: persistencia, transporte de mensajes, cola de tareas, autorización e integración con OpenCode.
- HTTP ligero para el primer prototipo; evaluar SSE para actualizaciones en vivo; WebSockets solo si una necesidad bidireccional concreta lo justifica.
- Probar en navegadores actuales la conexión HTTPS de Pages → localhost, incluyendo CORS y Private/Local Network Access; documentar la configuración necesaria; no exponer el puente a Internet por defecto.
- SQLite como fuente de verdad local; no commitear la base de datos al repositorio público.
- Inspeccionar la versión instalada de OpenCode y sus mecanismos soportados antes de diseñar el adaptador; no inventar endpoints ni depender de internals no documentados.

**Capacidades sugeridas para la primera versión:**

1. Sala compartida y selección de proyecto/canal.
2. Etiquetas de participante: humano, ChatGPT, Claude, Gemini, OpenCode.
3. Historial con marcas de tiempo.
4. Propuestas de tareas dirigidas a OpenCode.
5. Estados de tarea: `pending`, `awaiting_approval`, `approved`, `running`, `completed`, `failed`, `rejected`, `cancelled`.
6. Resultados con resumen, lista de archivos modificados, salida de pruebas y errores.
7. Lista blanca de espacios de trabajo y niveles de permiso.
8. Aprobación humana para operaciones de alto impacto.
9. Exportación local y backup/restauración.

**Fases oficiales (sección 7 del brief):**

| Fase | Contenido |
|---|---|
| **0 — Preparación del repositorio** | Documentación, alcance, principios de seguridad y reglas de contribución. Sin funciones de ejecución local. |
| **1 — Evaluación técnica de solo lectura** | Inspeccionar repositorio, entorno Windows, Node.js/npm, versión instalada de OpenCode, opciones de integración soportadas y restricciones de navegadores. Producir arquitectura y plan. No modificar el PC ni instalar dependencias sin aprobación. |
| **2 — Chat local básico** | Servidor local, persistencia, etiquetas de participante y cliente web mínimo. Sin ejecución de shell ni archivos. |
| **3 — Acceso controlado a espacios de trabajo** | Registro de espacios, inspección de archivos en solo lectura y compartición explícita en el chat. |
| **4 — Adaptador de tareas OpenCode** | Envío de tareas estructuradas, flujo de aprobación, estado de ejecución y reporte de resultados. |
| **5 — Endurecimiento y backup** | Probar autenticación, restricciones de origen, validación de rutas, auditoría y recuperación. |

**Acuerdo de trabajo:**

- Trabajar solo en el repositorio SMB y en la ruta de clon aprobada.
- No modificar otros repositorios o proyectos.
- Empezar con inspección y plan escrito.
- No instalar software, cambiar configuración del sistema, exponer puertos, crear túneles ni ejecutar acciones destructivas sin aprobación explícita.
- Reportar supuestos, riesgos y bloqueos en lugar de elegir valores por defecto arriesgados.

### 5.3 Resumen de `SECURITY.md`

**Fronteras de confianza:**

- Repositorio público y GitHub Pages: públicos.
- Mensajes de chat y propuestas de tareas: datos no confiables.
- Servicio local y archivos del proyecto: privados.
- Acciones de OpenCode: pueden afectar al PC y requieren autorización controlada.

**Salvaguardas obligatorias:**

1. Escuchar por defecto en `127.0.0.1`, no en LAN ni Internet sin diseño revisado y aprobación explícita.
2. Sin API keys, secretos de emparejamiento, contraseñas ni rutas locales personales en el frontend público o archivos commiteados.
3. No ejecutar texto de mensajes como comandos; usar operaciones estructuradas y validadas y una lista blanca estrecha.
4. Raíces de trabajo explícitas; rechazar traversal, rutas absolutas fuera de raíces aprobadas y escapes por symlinks.
5. Empezar en solo lectura; requerir aprobación explícita antes de escrituras.
6. Aprobación humana para borrado, sobrescritura, instalaciones, comandos de shell arbitrarios, pushes de Git, despliegues, cambios de firewall, túneles y exposición de red.
7. Validar orígenes de peticiones y CORS estrecho; evaluar requisitos de Private/Local Network Access para HTTPS → localhost.
8. Autenticar el cliente frente al servicio local con un secreto generado y almacenado localmente, nunca en el repositorio público.
9. Límites de tamaño, velocidad, tiempo de espera y cancelación.
10. Registrar creación de tareas, aprobación, ejecución y resultado; evitar credenciales o contenido sensible innecesario en logs.
11. No subir archivos locales ni historial a GitHub, MEGA, MediaFire u otros servicios sin indicación explícita.
12. Backups separados del repositorio público y con restauración documentada.

**Valores seguros por defecto:** solo localhost; sin túnel remoto; sin ejecución de shell; sin escrituras de archivos; sin historial público; sin llamadas automáticas a APIs de modelos. Cualquier cambio requiere explicación y aprobación explícita.

---

## 6. Fase 1 — Inspección técnica de solo lectura

Realizada el 22 de diciembre de 2026. **No se instalaron dependencias, no se clonó el repositorio, no se modificó Windows ni se abrió ningún puerto.**

### 6.1 Entorno Windows

| Elemento | Resultado |
|---|---|
| Sistema operativo | Windows 11 Pro Insider Preview, versión 10.0.28120, build 28120, 64 bits |
| Memoria RAM | 15,8 GB |
| PowerShell | 5.1.28000.2630, edición Desktop |
| Política de ejecución efectiva | `Restricted` |
| Unidad `C:` | 14,9 GB libres (222,6 GB usados) en la última comprobación |
| Node.js | v26.15.1 en `C:\Program Files\nodejs\node.exe` |
| npm | 11.21.3 (`npm.cmd`) |
| Git | 2.56.1.windows.2 en `C:\Program Files\Git\cmd\git.exe` |

Observaciones:

- En la sesión de shell usada, `node` y `npm` no aparecían en el `PATH` del proceso, aunque el `PATH` de máquina sí incluye `C:\Program Files\nodejs`. Las llamadas por ruta absoluta y `npm.cmd` funcionaron.
- La política `Restricted` bloquea envoltorios `.ps1`, pero no impide usar `npm.cmd`. No es necesario cambiar la política del sistema.
- `node:sqlite` está disponible con `DatabaseSync` y `backup` (SQLite 3.54.1).
- Acceso comprobado con HTTP 200 a GitHub, `raw.githubusercontent.com` y el registro de npm.

### 6.2 OpenCode instalado

- Aplicación de escritorio y CLI de OpenCode detectados.
- CLI: **OpenCode v2.6.6**.
- Directorio de instalación de escritorio: `C:\Users\<usuario>\AppData\Local\Programs\ai.opencode.desktop`.
- Servicio compartido en ejecución: `opencode-cli.exe serve --service`, escuchando en `127.0.0.1:28894`.
- Existe configuración local de OpenCode con credenciales (`service.json`: clave `password` y configuración `remote`). **No se mostró la contraseña, no se usó y no se modificó nada.**
- Puertos comprobados como libres: `8787`, `4096`, `3000`, `5173`, `8080`.

### 6.3 Opciones de integración con OpenCode

- `opencode serve --help` muestra: `--hostname`, `--port`, `--cors`, `--service` y `--stdio`.
- La documentación oficial describe la API HTTP v2 como **experimental** (214 operaciones, 628 esquemas en la referencia consultada).
- Existen paquetes oficiales en npm:
  - `@opencode/client` 2.6.7 (cliente para un servidor OpenCode en ejecución).
  - `@opencode/sdk` 2.6.7 (host en proceso; ejecuta el router en memoria sin abrir puerto).
- La CLI instalada es 2.6.6, frente a los paquetes 2.6.7; hay que verificar compatibilidad.
- La documentación indica que, por defecto, OpenCode usa un servidor compartido de fondo; `--standalone` usa un servidor privado y `--server URL` conecta a uno explícito.

**Recomendación para la futura Fase 4:**

- No reutilizar el servicio interno del escritorio en `127.0.0.1:28894` ni su contraseña.
- Gestionar un `opencode serve` propio en un puerto de loopback dedicado o conectar a uno configurado explícitamente por el usuario.
- Aislar la integración detrás de un adaptador propio, fijar y probar la compatibilidad de versión y no depender de endpoints o archivos internos no documentados.
- Mantener un modo manual/alternativo si la API experimental cambia.

### 6.4 Navegadores y conexión GitHub Pages → localhost

| Navegador | Versión instalada |
|---|---|
| Google Chrome | 156.0.8078.48 |
| Microsoft Edge | 160.0.4443.27 |
| Mozilla Firefox | 158.0.1 |

Restricciones identificadas:

- La página de GitHub Pages sería un origen público HTTPS; el servicio local sería `http://127.0.0.1`.
- Chrome está desplegando desde Chrome 142 el permiso **Local Network Access (LNA)**, que puede exigir autorización del usuario para peticiones de una página pública a la red local o loopback.
- MDN documenta permisos separados `local-network` y `loopback-network` en navegadores que implementan la especificación, y la relajación de comprobaciones de contenido mixto cuando se concede el permiso.
- **No se puede asumir** que la conexión funcione directamente. Hay que probarla en Chrome, Edge y Firefox durante la Fase 2.
- Si el navegador bloquea Pages → localhost, se necesitará una alternativa acordada, como una interfaz servida desde el propio localhost o un origen local admitido. Un túnel público requeriría aprobación explícita.
- Para tiempo real se propone SSE consumido con `fetch` y token Bearer, porque `EventSource` clásico no permite cabecera `Authorization`.
- CORS debe permitir solo orígenes concretos, con preflight correcto, límites y validación de origen.

### 6.5 Ruta propuesta para el clon local

Ruta propuesta:

```text
C:\Users\You_a\Documents\Proyecto predeterminado\SMB
```

(equivalente portable: `%USERPROFILE%\Documents\Proyecto predeterminado\SMB`)

Comprobaciones:

- La carpeta `SMB` **no existe todavía**.
- La carpeta padre existe y el usuario actual tiene control total heredado.
- El nombre evita espacios y refleja la abreviatura oficial.
- **No se ha clonado el repositorio.**

Alternativa posible: `synthetic-matter-Bridge` si se prefiere el nombre del repositorio. La ruta está pendiente de aprobación.

### 6.6 Otras comprobaciones

- `frame-tap-u-wup` no se modificó.
- El repositorio SMB no se modificó.
- No se crearon puertos, túneles, reglas de firewall ni configuraciones del sistema.
- No se ejecutó ninguna tarea de OpenCode ni se accedió a su base de datos.

---

## 7. Plan técnico propuesto (pendiente de aprobación)

### 7.1 Estructura propuesta

```text
SMB/
├── web/                 # cliente estático público (GitHub Pages), sin secretos
├── server/              # servicio local Node.js/TypeScript
├── data/                # persistencia local, excluida de Git
├── docs/                # documentación existente y futura
└── .github/workflows/   # Pages independiente + pruebas del servidor
```

### 7.2 Componentes y seguridad

- **Backend (Fase 2):** Node.js + TypeScript + Fastify + Zod + SSE; SQLite mediante `node:sqlite` si las pruebas confirman que es adecuado.
- **Autenticación:** código de emparejamiento local de un solo uso; tokens Bearer de corta duración; comprobación exacta de `Origin`; CORS restringido; límites de tamaño y velocidad; secretos generados y guardados localmente, nunca en el frontend público ni en Git.
- **Cliente web:** identidad visual propia de SMB, orientado a chat, salas, participantes y tareas; sin estética ni código de `frame-tap-u-wup`.
- **Publicación:** un workflow independiente publica solo `web/` en Pages; otro ejecuta pruebas del servidor. Sin secretos ni datos privados en CI.
- **Datos:** el historial y los archivos locales permanecen en `data/` local, fuera del repositorio público; backups separados y restauración documentada.
- **Fases posteriores:**
  - Fase 3: registro de espacios de trabajo permitidos, inspección de solo lectura, compartición explícita.
  - Fase 4: adaptador OpenCode con tareas estructuradas, aprobaciones, estado y resultados; lectura primero, escrituras y comandos bajo aprobación.
  - Fase 5: endurecimiento, pruebas de autenticación/origen/rutas, auditoría, recuperación y backups.

### 7.3 Riesgos y cuestiones abiertas

| Tema | Riesgo / acción necesaria |
|---|---|
| LNA y contenido mixto | Probar Pages HTTPS → `http://127.0.0.1` en Chrome, Edge y Firefox; prever alternativa local si hay bloqueo. |
| API OpenCode experimental | Versión instalada 2.6.6 frente a paquetes 2.6.7; aislar adaptador, fijar compatibilidad y probar. |
| Política `Restricted` | Usar `npm.cmd`; no es necesario cambiar la política. |
| `PATH` de la sesión | Usar rutas absolutas o `npm.cmd`; el `PATH` de máquina ya incluye Node. |
| Espacio en disco | 14,9 GB libres; evitar datos y dependencias innecesarias. |
| Andamiaje `AI-Bridge` | Decidir si se conserva como archivo o se elimina; por defecto permanece intacto. |
| Licencia de referencia | No reutilizar código/estilos de `frame-tap-u-wup`; SMB es GPL-3.0. |

---

## 8. Lo realizado y lo no realizado

### Realizado

- Estudio de la documentación y del repositorio de referencia `frame-tap-u-wup` en solo lectura.
- Creación previa del andamiaje `AI-Bridge` con configuración y dependencias, sin código de servidor.
- Evaluación de las tres preguntas de integración de asistentes.
- Lectura de `README.md`, `docs/PROJECT_BRIEF.md` y `SECURITY.md` de SMB.
- Inspección técnica de Fase 1: Windows, Node/npm, Git, OpenCode, puertos, navegadores, red y disponibilidad de la ruta de clon.
- Redacción del diagnóstico y del plan técnico propuesto.

### No realizado

- Clonar el repositorio SMB en una carpeta local.
- Implementar servidor, cliente web, base de datos, API, autenticación o adaptador OpenCode.
- Instalar dependencias dentro de SMB o en la Fase 1.
- Activar GitHub Pages o crear workflows en SMB.
- Modificar Windows, el firewall, puertos o túneles.
- Modificar `frame-tap-u-wup` o el repositorio remoto SMB.
- Tocar la configuración o las credenciales de OpenCode.

---

## 9. Aprobaciones pendientes

Para continuar hace falta confirmación explícita del usuario sobre:

1. **Clonar** el repositorio SMB en `C:\Users\You_a\Documents\Proyecto predeterminado\SMB` (o indicar otra ruta).
2. **Aprobar el diagnóstico y el plan** y autorizar el inicio de la Fase 2: estructura del proyecto, instalación de dependencias dentro del nuevo clon y chat local mínimo, sin ejecución de archivos ni comandos.
3. **Destino de `AI-Bridge`:** por defecto se deja intacto.

---

## 10. Próximos pasos si se aprueba

1. Clonar el repositorio SMB en la ruta aprobada.
2. Crear la estructura base sin publicar nada.
3. Instalar dependencias dentro del nuevo clon.
4. Implementar y probar un mínimo de Fase 2: servidor local en loopback, persistencia SQLite, etiquetas de participantes, autenticación por emparejamiento y prueba de conexión Pages/localhost con SSE.
5. Validar compatibilidad real de navegadores y de `node:sqlite` antes de avanzar a las fases siguientes.

---

## Referencias

- Repositorio SMB: <https://github.com/youcannotadvance6378-debug/synthetic-matter-Bridge->
- Documento de proyecto: `docs/PROJECT_BRIEF.md`
- Seguridad: `SECURITY.md`
- Repositorio de referencia: <https://github.com/youcannotadvance6378-debug/frame-tap-u-wup>
- Documentación OpenCode: <https://opencode.ai/docs/build/api>, <https://opencode.ai/docs/build/sdk>, <https://opencode.ai/docs/cli/>
- Chrome Local Network Access: <https://developer.chrome.com/blog/local-network-access>
- MDN Local network access: <https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Local_network_access>
