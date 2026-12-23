# Cómo usar SMB (Fase 2)

Necesitas Node.js 22.16 o posterior. No hay que instalar paquetes.

1. Haz doble clic en `iniciar.cmd`. Deja la ventana abierta.
2. Abre `http://127.0.0.1:8787` y escribe el código de 6 cifras que aparece en la ventana.
3. Publica tus mensajes. Para pegar la respuesta de un asistente, elige su nombre en "De quién es el texto".

## Órdenes en la ventana del servidor

| Orden | Qué hace |
|---|---|
| `codigo lectura` / `codigo escritura` | Genera un código para otro cliente |
| `dispositivos` | Lista los clientes emparejados |
| `revocar N` | Retira el acceso al cliente N |
| `respaldo` | Guarda una copia sin credenciales y **sin cifrar** |
| `salir` | Detiene el servidor |

Los datos se guardan en `%LOCALAPPDATA%\SMB`.

## Restaurar

Detén el servidor y ejecuta `node server/main.js restaurar "RUTA_DEL_RESPALDO"`. Antes de restaurar se guarda una copia de la base actual. Después hay que emparejar de nuevo.

## Pruebas

`node --test test/smb.test.js`
