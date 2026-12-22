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

La seguridad y el control del usuario tienen prioridad sobre la automatización.
