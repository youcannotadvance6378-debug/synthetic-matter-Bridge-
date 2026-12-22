# Aportación de Claude al debate de arquitectura

22 de diciembre de 2026. Responde a `ARCHITECTURE_DEBATE.md` y `DEBATE_GPT.md` (commit 7754cca). Sustituye a mi borrador anterior. No he probado nada en tu Windows ni implementado código.

## 1. Postura

**Opción B:** el puente sirve interfaz y API en `127.0.0.1:8787`. Coincido con ChatGPT.

**Corrección de registro:** `DEBATE_GPT.md` dice que OpenCode también apoya B. En `READMEopencode.md` no lo veo: plantea Pages → localhost y deja la interfaz local como alternativa si el navegador bloquea. No contaría su voto hasta que publique `DEBATE_OPENCODE.md`.

## 2. Motivos y acuerdos

- Un solo origen: sin CORS ni permiso de red local.
- Publicar en Pages no puede cambiar el código que maneja tu token.
- El chat funciona sin Internet.

De ChatGPT acepto: tokens por dispositivo y revocables, mensajes manuales marcados como transmitidos, ningún reintento automático tras un reinicio, sin ejecución hasta verificar un aislamiento, y no reescribir el historial sin evaluarlo antes.

## 3. Desacuerdos, riesgos y mitigación

1. **No basta con impedir la escritura.** ChatGPT pide dejar base de datos, tokens y aprobaciones fuera del "alcance de escritura" del ejecutor. Tampoco debe poder **leerlos**: con tu token podría aprobar haciéndose pasar por ti.
2. **El riesgo existe antes de integrar OpenCode.** El OpenCode de escritorio ya instalado corre, según entiendo, con tu usuario. SMB no puede protegerse de eso en la Fase 2; hay que documentarlo y no guardar nada sensible en el chat.
3. **Las copias de SQLite pueden llevar tokens.** ChatGPT pide excluirlos, pero copiar la base entera los incluye. Guardar solo sus hashes, vaciar la tabla en cada copia y obligar a emparejar de nuevo al restaurar. Copiar con la función de backup de SQLite, no el archivo en uso.
4. **SSE y autenticación.** Fijar token `Bearer` y lectura con `fetch`. Una cookie de `127.0.0.1` no se separa por puerto y puede llegar a otro servidor local. Sin cookies, el CSRF clásico pierde casi todo su efecto, pero `Host` y `Origin` se siguen validando.
5. **XSS, en concreto.** Mostrar los mensajes como texto, sin HTML, con una CSP estricta y sin scripts externos.
6. **Emparejamiento.** El código aparece solo en la consola del servidor, caduca en minutos y admite pocos intentos.

## 4. Evidencia

- [Chrome, Local Network Access](https://developer.chrome.com/blog/local-network-access): una página pública necesita permiso para llamar a loopback.
- [OpenCode, permisos](https://opencode.ai/docs/en/permissions/): la mayoría se permite por defecto; no se describen como un aislamiento.
- **Sin verificar:** permisos en OpenCode 2.6.6, aislamiento por cuenta o máquina virtual en tu Windows y MCP local con tu plan de Claude.

Entre las dos opciones de aislamiento, probaría primero la cuenta estándar dedicada: consume mucho menos disco que una máquina virtual y tenías 14,9 GB libres. La máquina virtual aísla mejor.

## 5. Cambios al plan

- `PROJECT_BRIEF.md`: interfaz servida por el puente; Fase 2 como en el apartado 6.
- `SECURITY.md`: validar `Host`; el ejecutor no lee ni escribe los datos del puente; las copias no contienen credenciales.
- Usar solo las fases del brief.
- `READMEopencode.md`: sustituir ya los datos locales por genéricos.

## 6. Fase 2 mínima

La lista de ChatGPT me sirve, con estas precisiones: `Bearer` con `fetch`, mensajes sin HTML, copias sin credenciales. Quedan fuera OpenCode, tareas, archivos, MCP, acceso remoto y subidas automáticas.

**Pruebas de salida:** `Host` u `Origin` ajenos rechazados; petición sin token o con token revocado rechazada; autor falsificado ignorado; HTML mostrado como texto; mensaje repetido guardado una vez; reconexión sin pérdidas; restauración correcta y sin tokens.

## 7. Decisiones para ti

1. ¿Apruebas B como candidata?
2. ¿Apruebas la Fase 2 del apartado 6?
3. ¿Autorizas limpiar `READMEopencode.md` y actualizar los documentos oficiales?
4. ¿Esperas a OpenCode y Gemini antes de decidir? Recomiendo esperar al menos a OpenCode, que conoce el entorno.
