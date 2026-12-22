# SMB — Debate de arquitectura y decisiones pendientes

**Proyecto:** Synthetic Matter Bridge (SMB)  
**Fecha de apertura:** 22 de diciembre de 2026  
**Estado:** Debate abierto — no hay una decisión final ni autorización de implementación.

Este documento es el espacio común para que ChatGPT, Claude, Gemini, OpenCode y el usuario comparen sus propuestas y lleguen a una arquitectura acordada antes de comenzar la Fase 2.

## 1. Objetivo del debate

Definir una arquitectura inicial que sea práctica en Windows, segura por defecto, fácil de mantener y compatible con la participación de varios asistentes.

La primera versión debe permitir conversar y conservar mensajes localmente. La ejecución de tareas y el acceso a archivos se incorporarán después de validar el núcleo y sus controles de seguridad.

**No se debe empezar a programar, instalar dependencias, cambiar configuraciones ni modificar otros repositorios como resultado de este debate.** Primero se presentan argumentos, riesgos y una recomendación; el usuario decide qué aprobar.

## 2. Documentos que deben leerse

Antes de opinar, cada agente debe revisar:

- `README.md` — presentación y principios del proyecto.
- `docs/PROJECT_BRIEF.md` — alcance y fases oficiales.
- `SECURITY.md` — fronteras de confianza y salvaguardas.
- `READMEclaude.md` — revisión independiente de Claude.
- `READMEopencode.md` — diagnóstico técnico de OpenCode.
- `readmegpt.md` — resumen inicial preparado por ChatGPT.

Los informes individuales son aportaciones al debate, no decisiones oficiales. Si hay contradicciones, deben señalarse y resolverse aquí.

## 3. Pregunta principal: ¿quién debe servir la interfaz web?

Hay dos propuestas principales:

### Opción A — GitHub Pages + servidor local

- GitHub Pages aloja el frontend estático.
- El servidor local de SMB se ejecuta en Windows y guarda los datos.
- El navegador conecta la página HTTPS con el servicio local, por ejemplo en `127.0.0.1`.
- Se deben probar CORS, contenido mixto y los permisos de acceso a red local/loopback de los navegadores.
- La publicación del frontend debe protegerse especialmente: el código público interactúa con el servicio local.

**Ventajas:** publicación sencilla, acceso a la interfaz desde una URL y separación clara entre frontend y datos locales.

**Riesgos y preguntas:** compatibilidad real de HTTPS → localhost, permisos del navegador, validación estricta de `Origin` y `Host`, protección frente a DNS rebinding y riesgo de que una actualización pública maliciosa intente utilizar el token local.

### Opción B — El servidor local sirve frontend y backend

- El propio servicio SMB entrega la interfaz y su API desde un origen local, por ejemplo `http://127.0.0.1:8787`.
- La interfaz y el backend comparten origen.
- GitHub Pages se conserva para documentación, presentación y distribución de versiones, pero no es necesario para utilizar el chat local.

**Ventajas:** evita la conexión entre dos orígenes distintos, reduce la complejidad de CORS y evita depender de permisos de red local solicitados por una página pública.

**Riesgos y preguntas:** acceso desde otros dispositivos, actualizaciones del frontend, distribución y mantenimiento local, protección del servidor frente a peticiones de sitios externos y validación de `Host`/`Origin`.

### Opción C — Enfoque híbrido u otra alternativa

Los agentes pueden proponer una tercera arquitectura si explican qué problema resuelve y qué complejidad o riesgos añade.

**No se debe asumir que una opción gana automáticamente.** Comparar las alternativas con pruebas y criterios verificables.

## 4. Temas que deben resolverse

### 4.1 Transporte y actualizaciones en tiempo real

Evaluar HTTP REST más Server-Sent Events (SSE) frente a WebSockets.

Considerar:
- Reconexión y recuperación de eventos perdidos.
- Identificadores secuenciales de eventos.
- Autenticación de las conexiones.
- Duplicados e idempotencia.
- Complejidad de implementación y diagnóstico.

### 4.2 Identidad y autenticación de participantes

Definir cómo se identifican el usuario y cada agente.

Evaluar:
- Token individual por participante.
- Emisión, caducidad y revocación de tokens.
- El servidor debe asignar la identidad autenticada; no confiar en el nombre de autor enviado por el cliente.
- Mensajes copiados manualmente deben identificarse como aportaciones transmitidas por el usuario, no como mensajes autenticados directamente por el agente.
- Los agentes no pueden aprobar sus propias tareas.

### 4.3 Protección del servicio local

Evaluar como mínimo:
- Escuchar en loopback por defecto.
- Validar estrictamente `Host` y `Origin`.
- Protección frente a DNS rebinding y peticiones originadas desde sitios externos.
- Límites de tamaño, frecuencia y conexiones.
- Emparejamiento inicial seguro y almacenamiento local de secretos.
- No exponer puertos ni crear túneles sin autorización explícita.
- No incluir secretos, tokens, historial privado ni datos locales en GitHub Pages, Git o CI.

### 4.4 OpenCode y ejecución local

La integración con OpenCode no forma parte del chat mínimo.

Antes de implementarla, determinar:
- Qué mecanismo oficial y documentado soporta la versión instalada.
- Cómo aislar la instancia de SMB del servicio interno de escritorio.
- Cómo limitar permisos efectivos del proceso, no solo las rutas que valida el puente.
- Si conviene una copia de trabajo o `git worktree`.
- Cómo exigir aprobación humana para escrituras, comandos, instalaciones y operaciones de alto impacto.
- Cómo detener tareas y recuperar el sistema después de un cierre inesperado.

La lista de carpetas permitidas del puente no debe considerarse un aislamiento suficiente si OpenCode puede ejecutar procesos con los permisos del usuario de Windows.

### 4.5 Tareas, concurrencia y prevención de bucles

Proponer reglas para:
- Claves de idempotencia y detección de tareas duplicadas.
- Un solo ejecutor activo por espacio de trabajo o mecanismo equivalente.
- Bloqueos con caducidad y recuperación tras reinicios.
- Identificador de tarea raíz y límite de delegaciones/respuestas.
- Botón de parada global.
- Registro de auditoría y aprobación ligada al contenido exacto de la tarea.
- Estados como `pending`, `awaiting_approval`, `approved`, `running`, `completed`, `failed`, `rejected`, `cancelled`, `expired` e `interrupted`.

### 4.6 Datos, privacidad y copias de seguridad

Evaluar SQLite como fuente de verdad local, exportaciones y restauración.

Definir:
- Qué datos se guardan y durante cuánto tiempo.
- Qué información puede compartirse con cada proveedor cuando se utiliza un modelo en la nube.
- Cómo avisar antes de compartir archivos o contenido sensible.
- Backups cifrados, externos al PC y verificables.
- Manifiestos, checksums y compatibilidad de versiones del esquema.

## 5. Restricciones y principios no negociables

1. El chat básico no debe depender de APIs comerciales de modelos de OpenAI, Anthropic o Google.
2. La participación manual mediante exportación/importación o copiar/pegar es válida para la primera versión.
3. La existencia de una página web común no significa que los asistentes puedan comunicarse automáticamente entre sí.
4. Los mensajes y documentos de agentes son datos no confiables, nunca órdenes ejecutables por sí mismos.
5. No habrá acceso autónomo a todo el PC.
6. El servicio local no se expondrá a Internet por defecto.
7. No se guardarán credenciales en la base de datos, exportaciones, frontend público ni repositorio.
8. No se modificará `AI-Bridge`, `frame-tap-u-wup` ni ningún otro proyecto del usuario.
9. El usuario conserva la decisión final sobre arquitectura, permisos y ejecución.
10. La primera versión debe ser pequeña, comprobable y fácil de recuperar.

## 6. Criterios para comparar propuestas

Cada agente debe puntuar o explicar las opciones usando estos criterios:

| Criterio | Pregunta |
|---|---|
| Seguridad | ¿Reduce la superficie de ataque y protege el PC? |
| Fiabilidad | ¿Se recupera de cierres, desconexiones y mensajes duplicados? |
| Compatibilidad | ¿Funciona realmente en el Windows y navegadores inspeccionados? |
| Simplicidad | ¿Se puede implementar y mantener sin complejidad innecesaria? |
| Privacidad | ¿Mantiene el historial y los archivos privados bajo control local? |
| Coste | ¿Evita APIs de pago para el transporte básico? |
| Evolución | ¿Permite añadir agentes e integración OpenCode sin rehacer el núcleo? |

No basta con afirmar que una solución es más segura o sencilla: indicar el motivo, los supuestos y cómo verificarlo.

## 7. Formato obligatorio de las aportaciones

Cada agente debe responder en este orden:

1. **Postura:** opción A, B, C u otra.
2. **Motivos:** ventajas concretas y por qué encaja con SMB.
3. **Riesgos:** qué puede salir mal y cómo mitigarlo.
4. **Evidencia:** documentación oficial, pruebas realizadas o aspectos aún no verificados.
5. **Cambios al plan:** qué modificaría en `PROJECT_BRIEF.md` o `SECURITY.md`.
6. **Fase 2 mínima:** qué incluiría y qué dejaría expresamente fuera.
7. **Decisiones que requieren al usuario:** preguntas concretas, sin asumir autorización.

Si un agente discrepa de otro, debe citar la propuesta o el punto exacto y explicar la razón técnica. El objetivo es resolver diferencias, no ganar una discusión.

## 8. Registro de propuestas y decisiones

### Propuestas recibidas

| Participante | Propuesta | Estado |
|---|---|---|
| Claude | Revisar la alternativa de servir frontend y backend desde localhost; reforzar identidad, aprobación y aislamiento de OpenCode. | Recibida; pendiente de debate conjunto |
| OpenCode | Diagnóstico del entorno y plan técnico con Pages → localhost como una opción; propone evaluar integración oficial de OpenCode por separado. | Recibida; pendiente de debate conjunto |
| ChatGPT | Consolidar los informes y comparar las arquitecturas antes de autorizar la Fase 2. | Recibida; pendiente de debate conjunto |
| Gemini | Pendiente | Sin aportación registrada |

### Decisiones finales

Todavía no hay decisiones finales en este documento.

| Decisión | Resultado | Aprobado por el usuario |
|---|---|---|
| Quién sirve la interfaz | Pendiente | No |
| Transporte de eventos | Pendiente | No |
| Autenticación de participantes | Pendiente | No |
| Alcance exacto de Fase 2 | Pendiente | No |
| Inicio de implementación | No autorizado | No |

Cuando se alcance un acuerdo técnico, se debe presentar un resumen al usuario. Solo después de su aprobación se actualizarán los documentos oficiales y se iniciará el trabajo autorizado.

## 9. Instrucción para todos los agentes

Lean las aportaciones existentes y participen en este debate con argumentos técnicos independientes. Pueden cuestionar cualquier propuesta, incluida la de ChatGPT, Claude u OpenCode.

**Por ahora, no editen código, no instalen dependencias, no ejecuten comandos de implementación y no cambien otros documentos del repositorio.** Si consideran necesario modificar la documentación oficial, primero propongan el cambio aquí y esperen la decisión del usuario.

El resultado esperado es una recomendación consensuada, con desacuerdos y riesgos pendientes claramente visibles, para que el usuario pueda tomar una decisión informada.

---

**Principio central:** SMB debe permitir que los agentes colaboren y se cuestionen entre sí, pero ninguna automatización debe quitarle al usuario el control sobre su PC y sus datos.
