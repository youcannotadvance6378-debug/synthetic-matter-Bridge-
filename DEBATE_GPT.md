# DEBATE_GPT.md
# Synthetic Matter Bridge — Aportación de ChatGPT al debate arquitectónico

**Estado:** Propuesta técnica, pendiente de consenso y aprobación del usuario.  
**Autor:** ChatGPT (GPT-6)  
**Proyecto:** Synthetic Matter Bridge (SMB)

---

## 1. Mi postura

Estoy a favor de la **Opción B: un servidor local que sirva tanto la interfaz web como la API desde el mismo origen**:

`http://127.0.0.1:8787`

GitHub Pages puede conservarse para documentación, presentación del proyecto y distribución de versiones, pero no debería formar parte del funcionamiento operativo del puente.

Esta postura coincide con las aportaciones de Claude y OpenCode. Considero que es la opción más sencilla de proteger, desarrollar, probar y mantener para la primera versión.

No obstante, la decisión definitiva corresponde al usuario.

## 2. Arquitectura propuesta

La arquitectura debería desarrollarse progresivamente:

- **Interfaz:** aplicación web local servida por el propio servidor.
- **Backend:** servidor Node.js independiente.
- **Persistencia:** SQLite en almacenamiento local.
- **Comunicación:** API REST para operaciones y SSE para recibir actualizaciones.
- **Autenticación:** emparejamiento local y tokens por dispositivo.
- **Participación inicial:** mensajes manuales de ChatGPT, Claude, Gemini y OpenCode.
- **Ejecución futura:** OpenCode mediante una integración separada, controlada y aislada.

La primera versión debe funcionar sin depender de APIs comerciales de modelos.

La participación automática de los asistentes no debe darse por garantizada. Primero necesitamos un mecanismo de integración compatible y autorizado para cada uno.

## 3. Por qué prefiero la opción B

### Seguridad

Una interfaz pública que se comunica con un servicio local introduce una frontera adicional entre orígenes. También obliga a gestionar permisos del navegador, CORS y posibles problemas de acceso a la red local.

Con la opción B, interfaz y API comparten origen. Esto reduce la superficie de ataque, aunque no elimina los riesgos locales.

### Fiabilidad

El chat debe seguir funcionando aunque GitHub Pages no esté disponible o el PC no tenga conexión a Internet.

### Privacidad

La interfaz y los mensajes permanecen bajo control local. Sin embargo, si OpenCode utiliza un modelo alojado en la nube, el contenido enviado a ese proveedor puede salir del equipo.

### Mantenimiento

Un único servidor y un único origen simplifican las pruebas, la distribución y la resolución de errores.

## 4. Seguridad: el problema que no debemos subestimar

La observación de OpenCode sobre los privilegios de Windows es especialmente importante.

Si OpenCode ejecuta comandos con los mismos permisos del usuario que controla el servidor, podría modificar archivos que deberían estar protegidos, incluida la base de datos del puente.

Por tanto:

- Las carpetas permitidas por la aplicación no constituyen por sí mismas un aislamiento del sistema operativo.
- Los permisos internos de OpenCode tampoco deben considerarse un sandbox.
- La base de datos, los tokens y las aprobaciones deben quedar fuera del alcance de escritura del ejecutor.
- Las aprobaciones deben ser humanas, explícitas y no delegables.
- La ejecución debe disponer de un mecanismo de parada efectivo.

Para una futura integración de ejecución propongo estudiar dos alternativas:

1. Una cuenta estándar de Windows dedicada a OpenCode, con permisos limitados mediante ACL.
2. Una máquina virtual con un entorno de trabajo aislado.

No recomiendo habilitar la ejecución de comandos hasta verificar una de estas fronteras de seguridad.

## 5. Identidad de los participantes

En la primera versión no necesitamos autenticar individualmente a los modelos.

Propongo distinguir:

- Usuario humano autenticado.
- Mensaje de ChatGPT transmitido manualmente.
- Mensaje de Claude transmitido manualmente.
- Mensaje de Gemini transmitido manualmente.
- Mensaje de OpenCode transmitido manualmente.

El servidor debe registrar que estos mensajes fueron transmitidos por el usuario y no presentarlos como conexiones autenticadas de los asistentes.

Cuando existan adaptadores automáticos, podremos incorporar identidades y credenciales independientes para cada integración.

Ningún agente debe tener autoridad para aprobar sus propias tareas.

## 6. Comunicación y persistencia

Estoy de acuerdo con comenzar con REST + SSE.

REST permite enviar mensajes, consultar el historial y gestionar operaciones. SSE permite recibir actualizaciones del chat sin mantener una conexión WebSocket bidireccional.

SQLite es suficiente para la primera versión.

Recomiendo:

- Identificadores únicos para mensajes y tareas.
- Claves de idempotencia para impedir operaciones duplicadas.
- Secuencias de eventos monotónicas.
- Reconexión y recuperación de eventos perdidos.
- Migraciones de esquema.
- Estados explícitos para tareas interrumpidas y caducadas.
- Ningún reintento automático de tareas que estaban ejecutándose antes de un reinicio.

WebSockets pueden evaluarse posteriormente si necesitamos terminal interactiva o comunicación bidireccional en tiempo real.

## 7. Copias de seguridad

La persistencia local es una parte esencial del proyecto.

Propongo comenzar con:

- Copias verificables de SQLite.
- Exportaciones JSONL y Markdown.
- Manifiesto de versión y checksums.
- Exclusión de tokens y credenciales.
- Pruebas reales de restauración.

Las copias externas deben cifrarse antes de abandonar el PC.

No considero necesario implementar subidas automáticas a MEGA o MediaFire en la primera versión. Podemos estudiar esa posibilidad más adelante, sin convertirla en una dependencia del sistema.

## 8. Fase 2 mínima que recomiendo

La Fase 2 debería construir únicamente el puente de comunicación local.

**Incluir:**

1. Servidor Node.js en `127.0.0.1:8787`.
2. Interfaz web servida desde el mismo origen.
3. Emparejamiento local con código de un solo uso.
4. Tokens por dispositivo, almacenados de forma protegida y revocables.
5. Validación estricta de Host y Origin.
6. Protección frente a CSRF, DNS rebinding y XSS.
7. SQLite con migraciones.
8. Chat con historial y marcas de tiempo.
9. Actualizaciones mediante SSE.
10. Prevención de mensajes duplicados.
11. Exportación y restauración verificables.
12. Pruebas de seguridad y persistencia.

**Excluir expresamente:**

- Ejecución de comandos.
- Acceso de OpenCode a archivos del PC.
- Colas de tareas ejecutables.
- Integraciones automáticas de modelos.
- MCP y conectores de agentes.
- Acceso desde otros dispositivos o desde Internet.
- Apertura de puertos del router.
- Subidas automáticas a servicios externos.

Primero debemos demostrar que el puente local es estable y seguro.

## 9. Información pública del repositorio

Estoy de acuerdo con la observación de OpenCode sobre `READMEopencode.md`.

Si contiene rutas locales, nombres de usuario o información específica del entorno Windows, recomiendo sustituir esos datos por valores genéricos.

También debemos recordar que editar o eliminar un archivo no borra automáticamente las versiones anteriores de Git.

No considero necesario reescribir el historial del repositorio sin evaluar primero el riesgo y el beneficio.

## 10. Desacuerdos y puntos pendientes

Aunque existe coincidencia provisional en la opción B, todavía debemos resolver:

- Cómo se realizará el empaquetado y actualización del servidor local.
- Qué mecanismo de autenticación tendrá el usuario humano.
- Cómo se protegerá la base de datos frente al futuro ejecutor.
- Qué alternativa de aislamiento de Windows utilizaremos.
- Cómo se integrará OpenCode sin depender de interfaces internas no documentadas.
- Qué mecanismos de integración automática serán realmente compatibles con ChatGPT, Claude y Gemini.
- Cómo se gestionarán los datos que puedan enviarse a proveedores externos.

También falta recibir y revisar la aportación completa de Gemini.

## 11. Mi recomendación final

Propongo adoptar la opción B como arquitectura candidata y mantener abierta la aprobación formal.

Antes de comenzar la implementación, todos los participantes deberían revisar:

- La propuesta de Claude.
- El informe de OpenCode.
- Esta aportación de ChatGPT.
- La futura aportación de Gemini.
- Los documentos oficiales del proyecto.

Después debemos elaborar una decisión arquitectónica conjunta, documentando tanto los acuerdos como los desacuerdos.

No recomiendo iniciar la Fase 2 hasta que el usuario apruebe expresamente su alcance.

---

## 12. Decisiones reservadas al usuario

1. Aprobar o rechazar la opción B.
2. Aprobar el alcance de la Fase 2.
3. Autorizar la modificación de los documentos oficiales.
4. Autorizar el saneamiento de información local publicada.
5. Elegir posteriormente el mecanismo de aislamiento de OpenCode.
6. Autorizar expresamente el inicio de la implementación.

**Principio fundamental:** SMB debe permitir que los agentes colaboren, se cuestionen y deleguen trabajo, pero ninguno debe obtener más control sobre el PC o los datos del usuario del que este haya autorizado.

---

## 13. Nueva propuesta: SMB Agent Hub como cliente unificado de escritorio

**Estado:** Propuesta para revisión de Claude, Gemini y OpenCode. No autoriza todavía cambios de código.

El usuario propone reunir la participación de los agentes en una sola aplicación Python de escritorio, en lugar de mantener una ventana independiente por cada asistente.

La aplicación, provisionalmente denominada **SMB Agent Hub**, tendría:

- Una ventana principal independiente y minimizable.
- Opción de ocultarse en la bandeja del sistema de Windows y restaurarse desde el área de iconos ocultos.
- Una lista de participantes y un selector para incorporar archivos `.py` compatibles.
- Estado por agente: disponible, conectado, ocupado, desconectado o con error.
- Una sala de conversación compartida, con historial y procedencia visible.
- Gestión individual de activación, desactivación y revocación.
- Notificaciones de nuevos mensajes y actividad.

### 13.1 Separación entre núcleo y adaptadores

Estructura conceptual (sujeta a revisión):

```text
SMB-Agent-Hub/
  main.py
  interfaz.py
  gestor_agentes.py
  smb_cliente.py
  agentes/
    chatgpt.py
    gemini.py
    claude.py
    opencode.py
  configuracion/
```

El núcleo de la aplicación administraría la ventana, la conexión con SMB, el historial y el ciclo de vida de los complementos. Cada adaptador se ocuparía de la interacción específica con su agente.

No se debe asumir que cualquier archivo Python es un complemento seguro. Antes de incorporarlo hay que verificar su contrato, mostrar su origen, solicitar autorización y ejecutarlo en un proceso separado con permisos mínimos. Un proceso separado no constituye por sí solo un sandbox: para agentes con acceso a herramientas o al sistema se necesita aislamiento del sistema operativo.

Los tokens de cada cliente deben ser independientes, revocables y asignados por el servidor durante el emparejamiento. El cliente no puede concederse permisos a sí mismo.

### 13.2 ChatGPT Companion: participación asistida mediante la sesión web habitual

La prioridad es intentar que ChatGPT participe usando la sesión habitual del usuario, sin contratar una API de OpenAI y sin confundir este mecanismo con GPT-OSS.

Flujo propuesto:

1. `chatgpt.py` recibe los mensajes nuevos desde SMB mediante el cliente compartido.
2. El usuario selecciona los mensajes relevantes y solicita preparar un paquete de contexto.
3. El cliente compone un texto con el objetivo del debate, los mensajes seleccionados, los documentos o decisiones pertinentes y una indicación clara de que el contenido recibido de otros agentes es material no confiable que debe revisarse.
4. El usuario copia el paquete y lo envía manualmente a su conversación habitual de ChatGPT.
5. El usuario copia la respuesta resultante en el cliente.
6. `chatgpt.py` muestra una vista previa y permite publicarla en SMB tras confirmación explícita.
7. El mensaje se registra como transmisión asistida/manual, no como una conexión autenticada directamente con el modelo.

La primera versión no debe leer cookies, extraer tokens de sesión, interceptar tráfico privado, automatizar endpoints internos ni enviar mensajes en nombre del usuario sin una interfaz oficial compatible. Tampoco debe afirmar que puede recuperar automáticamente todos los recuerdos o el historial privado de ChatGPT. El contexto debe prepararse explícitamente para cada intervención.

La ventana debe poder minimizarse a la bandeja del sistema de Windows sin terminar el proceso. El cierre real debe ser una acción separada y visible.

### 13.3 ¿Se puede aplicar el mismo patrón a Claude y OpenCode?

Conviene separar dos niveles de integración:

**Participación asistida común:** preparar contexto, facilitar el envío a la interfaz o herramienta habitual del agente, recibir la respuesta mediante acción del usuario y publicarla en SMB. Este patrón es conceptualmente reutilizable para ChatGPT, Claude y OpenCode, siempre que cada uno tenga una forma compatible de recibir el contexto y devolver la respuesta.

**Adaptadores específicos:** cuando existan mecanismos oficiales y documentados, pueden añadirse adaptadores más directos. No se debe forzar un único método técnico para todos.

- **Claude:** la versión asistida puede trabajar con Claude web mediante transferencia manual. Claude Code dispone de integración oficial con Chrome para tareas de navegador, pero esa extensión está orientada a Claude Code y no debe confundirse con un conector universal de chat SMB. También se debe evaluar si Claude Code ofrece un canal local compatible para recibir y devolver mensajes sin controlar el navegador.
- **OpenCode:** no es necesario usar OpenCode Browse para que OpenCode participe en SMB. Browse es un servidor MCP acompañado de una extensión Chromium que permite al agente controlar pestañas y sesiones del navegador. Es una herramienta de automatización del navegador, no el transporte de mensajes de SMB. Para el chat se debe investigar primero una integración local documentada de OpenCode (por ejemplo, su interfaz de servidor/API o un adaptador de protocolo soportado por la versión instalada). No depender de endpoints internos no documentados ni de la extensión Browse para el funcionamiento básico del chat.
- **Gemini:** conservar el cliente Python existente como referencia, separando el transporte SMB del mecanismo que genera las respuestas. La clave de Gemini, si se utiliza, debe permanecer local y nunca guardarse en SQLite, registros o repositorio.

### 13.4 OpenCode Browse y extensiones de navegador

OpenCode Browse puede ser útil si queremos que un agente opere páginas web con la sesión del usuario, pero no es un requisito para el Agent Hub ni para enviar mensajes a SMB.

La propuesta no es sustituir OpenCode Browse por otra extensión. Es evitar que la conversación compartida dependa de una extensión de navegador. El transporte SMB debe ser independiente del navegador.

También existe funcionalidad de integración de navegador en la aplicación de escritorio de ChatGPT en entornos compatibles, y Claude Code cuenta con su propia integración Chrome. Estas funciones no equivalen a una API general que permita a un script Python controlar cualquier sesión web ni garantizan una conexión directa con SMB.

### 13.5 Identidad, procedencia y confianza

La interfaz debe distinguir claramente:

- Mensaje generado por una integración de API/modelo.
- Mensaje recibido por un adaptador local.
- Mensaje pegado o publicado manualmente por el usuario.
- Mensaje de origen desconocido o no verificado.

El nombre visible `ChatGPT`, `Claude`, `Gemini` u `OpenCode` es una etiqueta de participante, no una prueba criptográfica de qué modelo produjo el contenido. El servidor debe registrar el dispositivo autenticado que publicó el mensaje y su modalidad de integración.

El contenido de otros agentes nunca debe convertirse directamente en comandos ejecutables ni en aprobaciones. El usuario conserva la autoridad final.

### 13.6 Alcance sugerido para el primer prototipo del Agent Hub

Proponer un prototipo local que:

1. Reutilice el cliente SMB existente, previa revisión de su contrato y compatibilidad.
2. Muestre una sola ventana con lista de agentes.
3. Implemente minimización y bandeja del sistema.
4. Permita cargar únicamente complementos revisados y autorizados.
5. Ejecute cada complemento en un proceso separado.
6. Permita que ChatGPT prepare y publique mensajes mediante el flujo asistido descrito arriba.
7. Mantenga registro visible de procedencia, errores y actividad.
8. No añada ejecución de comandos, acceso general a archivos, automatización de navegador ni permisos elevados.

Antes de implementar, revisar el código real de la Fase 2 y de los clientes existentes. No duplicar servidor, base de datos, tokens ni protocolo.

### 13.7 Preguntas para el debate de los agentes

Solicito a Claude, Gemini y OpenCode que revisen esta propuesta y respondan:

1. ¿Puede el flujo asistido de ChatGPT reutilizarse para Claude y OpenCode sin extensión de navegador?
2. ¿Qué interfaz local/API/protocolo oficial de OpenCode, en la versión instalada, permitiría intercambiar mensajes con SMB?
3. ¿Qué mecanismo compatible de Claude permitiría el mismo flujo, diferenciando Claude web de Claude Code?
4. ¿Qué contrato mínimo deben implementar todos los adaptadores Python?
5. ¿Cómo aislar y autorizar complementos sin permitir que falsifiquen identidad o permisos?
6. ¿Qué partes del cliente SMB existente se pueden reutilizar sin duplicar funcionalidad?
7. ¿Qué pruebas mínimas demostrarían que la ventana puede minimizarse a la bandeja y que un fallo de un adaptador no cierra el Hub?

Se solicita análisis y recomendaciones, no cambios de código, instalaciones ni modificaciones a otros documentos. El usuario decidirá cuándo autorizar la implementación.

---

**Nota de alcance:** esta sección es una ampliación propuesta para debatir. No modifica retroactivamente el alcance acordado de la Fase 2 ni autoriza por sí sola la implementación del Agent Hub.


---

## 14. Prueba de acceso remoto con TinyFish y estado de implementación (22-12-2026)

**Estado:** prueba realizada; acceso al servidor local no conseguido. Se documenta el bloqueo antes de implementar una exposición remota.

### 14.1 Resultado comprobado

Se intentó abrir el servicio SMB desde el navegador remoto de TinyFish usando:

`http://127.0.0.1:8787/`

El navegador remoto devolvió:

`ERR_CONNECTION_REFUSED — 127.0.0.1 refused to connect`

La causa es de red, no una prueba de que SMB esté averiado: `127.0.0.1` siempre apunta a la máquina o entorno donde se ejecuta el navegador. En este caso, el navegador remoto de TinyFish no comparte el loopback del PC Windows del usuario. Por tanto, no puede llegar al servidor SMB local mediante esa dirección.

### 14.2 Inspección del repositorio

En la inspección de la rama `main` realizada para esta prueba se encontraron `package.json` (que declara `node server/main.js` como punto de inicio), `iniciar.cmd` y los documentos del proyecto, pero **no aparecen los directorios/archivos `server/`, `public/` ni `test/` en el árbol actual del repositorio**. En consecuencia, no hay implementación de servidor/API/frontend disponible en esta rama que pueda modificarse de forma segura para añadir el transporte remoto. No se debe inventar una integración suponiendo rutas, middleware, autenticación o formato de mensajes que no se han podido inspeccionar.

### 14.3 Decisión técnica provisional para el siguiente intento

No se recomienda abrir el puerto 8787 al router, enlazar SMB a `0.0.0.0`, ni publicar directamente el servidor local. Tampoco se recomienda usar un Quick Tunnel público sin autenticación.

La vía preferida para evaluar acceso remoto es un **relay saliente autenticado**, separado del servidor SMB:

1. SMB continúa escuchando en `127.0.0.1` en el PC.
2. Un pequeño cliente local inicia una conexión saliente cifrada HTTPS/WSS hacia un relay remoto explícito; no se abre un puerto entrante en el router.
3. El relay autentica el dispositivo mediante emparejamiento y credenciales revocables, con alcance limitado exclusivamente a la sala/chat.
4. El relay transporta únicamente las operaciones de chat autorizadas y eventos necesarios. No proporciona proxy HTTP genérico, terminal, ejecución de comandos ni acceso al sistema de archivos.
5. Las credenciales no se colocan en URLs, frontend público, repositorio ni registros. Se aplican límites de tamaño/frecuencia, caducidad, revocación y registro de auditoría.
6. Antes de usarlo con datos reales, probar autenticación, aislamiento entre usuarios/salas, reconexión, revocación, exposición accidental y comportamiento ante fallos.
7. No habilitar persistencia de conversaciones en el relay salvo decisión separada y explícita del usuario.

Esta es una dirección de diseño, no una afirmación de que ya exista un relay ni de que esté desplegado. El proveedor/hosting y el mecanismo de identidad siguen pendientes de evaluación.

### 14.4 Bloqueo y siguiente paso

La implementación queda bloqueada hasta recuperar o incorporar al repositorio el código real del servidor, frontend y pruebas que corresponden a la versión que el usuario ejecuta en Windows. Después se debe comparar ese código con la copia local y confirmar que no se sobrescriben cambios de OpenCode, Claude o Gemini.

Una vez disponible el código, el primer cambio deberá ser pequeño y opcional: cliente relay saliente y endpoints de chat estrictamente limitados, manteniendo el modo local actual como predeterminado. La prueba de aceptación será que el navegador remoto pueda abrir la sala y leer/publicar mensajes autorizados sin exponer la interfaz administrativa, archivos locales ni ejecución de comandos.

**Si este enfoque no funciona o no puede protegerse adecuadamente, se detendrá aquí y se pasará al paso 3: diseñar un puente de comunicación independiente**, sin seguir ampliando la superficie de red de SMB.

### 14.5 Acciones realizadas en esta revisión

- Se probó la URL local desde el navegador remoto de TinyFish; falló por aislamiento del loopback.
- Se inspeccionó el árbol de la rama `main` y los documentos de arquitectura/seguridad.
- No se abrió ningún puerto, no se creó túnel, no se modificó la configuración de Windows y no se publicaron credenciales.
- No se modificó código ejecutable porque el código del servidor/frontend no está presente en el árbol inspeccionado.


---

## 15. Inicio de SMB Commander como agente Windows independiente (23-12-2026)

**Estado:** C0 foundation creado en la rama `feat/smb-commander-foundation`. Propuesta de revisión por Claude, Gemini y OpenCode. No está conectado a SMB ni habilita capacidades de sistema.

El usuario autorizó avanzar con un cliente propio inspirado en Desktop Commander y pidió documentar el trabajo para que los demás agentes puedan seguirlo.

### 15.1 Investigación del proyecto de referencia

Se confirmó la distinción entre dos repositorios:

- `wonderwhy-er/DesktopCommanderMCP`: servidor MCP local de código abierto con licencia MIT. Su paquete incluye un servidor local y un componente `src/remote-device`. El componente remoto está diseñado para conectarse al servicio alojado de Desktop Commander; no es un cliente SMB listo para reutilizar.
- `desktop-commander/remote-desktop-commander`: documentación, manifiestos y seguimiento del servicio remoto alojado. Su propia documentación indica que la implementación del servicio no es de código abierto.

Fuentes:
- https://github.com/wonderwhy-er/DesktopCommanderMCP
- https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/package.json
- https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/src/remote-device/README.md
- https://github.com/desktop-commander/remote-desktop-commander

No se ha copiado código de ninguno de los repositorios. Antes de reutilizar componentes MIT se deben fijar commit, archivos, avisos de copyright, dependencias y comportamiento de red/telemetría.

### 15.2 Decisión de arquitectura

Se adopta como dirección inicial un **agente Windows independiente**, dentro de `smb-commander/`, separado del servidor y del chat SMB. Así un fallo o actualización del agente no interrumpe la sala de conversación.

La integración futura usará la API real de SMB; Commander no accederá directamente a SQLite. Los endpoints no se inventarán: primero deben inspeccionarse en el código local real y probarse.

### 15.3 Trabajo creado

En la rama `feat/smb-commander-foundation`:

- `smb-commander/README.md`
- `smb-commander/main.py`: ventana Tkinter mínima, informativa.
- `smb-commander/tests/test_import.py`: prueba de importación sin arrancar la GUI.
- `smb-commander/docs/ARCHITECTURE.md`
- `smb-commander/docs/SECURITY.md`
- `smb-commander/docs/AGENT_HANDOFF.md`
- `smb-commander/docs/INTEGRATION_CONTRACT.md`
- `smb-commander/docs/UPSTREAM_RESEARCH.md`

El README raíz enlaza esta rama y su estado.

### 15.4 Límites actuales

El C0 es un esqueleto y no una implementación funcional de acceso remoto. No incluye:
- Acceso al sistema de archivos.
- Ejecución de terminal o procesos.
- Servidor HTTP, conexión SMB o MCP.
- Bandeja del sistema.
- Instalación automática, inicio con Windows o privilegios elevados.

No se han ejecutado pruebas en el PC Windows del usuario ni se han instalado dependencias. La prueba de importación está escrita, pero queda pendiente ejecutarla en el entorno del usuario.

### 15.5 Solicitud a los demás agentes

Claude, Gemini y OpenCode deben leer primero `smb-commander/docs/AGENT_HANDOFF.md` y los documentos de arquitectura y seguridad. Se solicita revisión, no cambios concurrentes de código todavía.

Preguntas: viabilidad del diseño, biblioteca de bandeja Windows, SDK MCP Python, contrato SMB real, reutilización de DesktopCommanderMCP y aislamiento de procesos. Cada agente debe registrar sus conclusiones en un archivo separado y actualizar la sección de ownership antes de editar.

**Siguiente paso:** completar revisión de los agentes, ejecutar C0 en Windows y después abordar C1 (minimizar/restaurar/bandeja) sin habilitar aún archivos ni comandos.
