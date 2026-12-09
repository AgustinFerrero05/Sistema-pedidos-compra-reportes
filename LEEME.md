# Gestión – Pedidos, compras y gastos

App instalable (PWA) para iPhone y Android. Todos los datos (pedidos, compras, gastos, clientes, listas de precios) se guardan **solo en el celular**, sin base de datos en la nube. La única parte online es una función chica que manda el email de recuperación de contraseña con Brevo, así la clave de Brevo nunca queda en el teléfono.

## Qué hay en la carpeta

```
public/            → la app (index.html, manifest, service worker, íconos)
netlify/functions/ → enviar-codigo.mjs (envía el código con Brevo)
netlify.toml       → configuración de Netlify
```

## 1. Preparar Brevo

1. Creá una cuenta en brevo.com (el plan gratis alcanza: 300 emails por día).
2. En **Senders, domains & dedicated IPs → Senders**, agregá y verificá el email que va a enviar los códigos (por ejemplo tu Gmail).
3. En **SMTP & API → API Keys**, generá una API key y copiala (se muestra una sola vez).
4. Si después el envío falla con un error de "IP no reconocida", entrá a **Security → Authorized IPs** y desactivá el bloqueo de IPs: Netlify envía desde IPs que cambian.

## 2. Publicar en Netlify (gratis)

La forma más simple es con GitHub:

1. Subí esta carpeta a un repositorio de GitHub.
2. En netlify.com: **Add new site → Import an existing project** y elegí el repositorio. Netlify lee `netlify.toml` solo, no hace falta configurar el build.
3. En **Site configuration → Environment variables** agregá:

| Variable | Valor |
|---|---|
| `BREVO_API_KEY` | la API key de Brevo |
| `SENDER_EMAIL` | el email verificado en Brevo |
| `SENDER_NAME` | opcional, por ejemplo `Gestión` |
| `ALLOWED_EMAILS` | el email con el que tu hermano se registra en la app (si son varios, separados por coma) |

4. Hacé **Deploys → Trigger deploy** para que tome las variables.

Alternativa sin GitHub: `npm i -g netlify-cli`, después `netlify login` y `netlify deploy --prod` dentro de esta carpeta. (Arrastrar la carpeta a Netlify Drop **no** sirve, porque no publica la función de email.)

## 3. Instalar en el celular

- **iPhone (Safari):** abrir la dirección de Netlify → botón **Compartir** → **Agregar a inicio**.
- **Android (Chrome):** abrir la dirección → menú **⋮** → **Instalar app**.

Después de instalarla, abrirla siempre desde el ícono: los datos quedan guardados en la app instalada. Crear el usuario con el mismo email que pusiste en `ALLOWED_EMAILS`, y en **Ajustes → Enviar email de prueba** confirmar que llega.

## 4. Copias de seguridad (importante)

Como los datos viven solo en el celular, si se borra la app o los datos del navegador, se pierden. En **Ajustes → Guardar copia de seguridad** se genera un archivo `.json` que conviene guardar en Archivos, iCloud Drive o Google Drive. La app avisa en Reportes si pasaron más de 2 semanas sin copia. Con **Restaurar una copia** se recupera todo, incluso en otro teléfono.

## Tutoriales

Cada sección tiene un recorrido guiado, igual que el sistema CEP:

- La primera vez que entrás a una sección aparece abajo a la derecha una invitación: **Ver tutorial** o **Ahora no**.
- El botón **? Tutorial**, siempre abajo a la derecha, lo vuelve a abrir cuando quieras.
- En cada paso se resalta un botón o una parte de la pantalla con su explicación. **Entendido** pasa al siguiente, **Atrás** vuelve y **Omitir** (o Escape) lo cierra. Cuando la función está dentro de un formulario (cargar pedido, compra o gasto), el recorrido lo abre y muestra cada campo sin guardar nada.
- En **Ajustes → Tutoriales** están los 6 recorridos: Pedidos (16 pasos), Compras (12), Gastos (12), Clientes (6), Reportes (6) y Ajustes (6).

## Notas

- **Escanear pedido (botón cámara en Pedidos):** saca o elige una foto de una nota en papel y la convierte en pedido. Funciona mejor con letra clara y una línea por producto, por ejemplo `3 x Coca Cola 2.25L`. Siempre revisá lo que leyó antes de guardar.
- **Escanear factura de proveedor (botón cámara en Compras):** lee la factura impresa y arma la compra con cada artículo, cantidad y precio unitario. Reconoce al proveedor (si su nombre en la app coincide con el de la factura), la fecha de emisión y el importe total, y avisa si el total coincide o si la diferencia es el IVA. Funciona con distintos formatos de factura porque busca en cada renglón la cantidad y el precio que multiplicados dan el subtotal.
- **El lector de fotos viene incluido** en la carpeta `public/ocr/` (unos 10 MB que el celular descarga una sola vez, la primera vez que escaneás). Después funciona sin internet.
- **Lista de precios (Excel o PDF):** acepta .xlsx, .xls, .csv y .pdf. En los PDF toma cada renglón como un producto y los números del final como precios; si hay varios (por ejemplo sin IVA y final), elige el último y podés cambiarlo. Los PDF escaneados (fotos) no se pueden leer: en ese caso hay que pedir el Excel o el PDF original. La app detecta sola la columna del nombre y la del precio, y si se equivoca las elegís a mano. Al reemplazar una lista te muestra cuántos precios subieron o bajaron.
- **Ganancia del mes** = lo cobrado en el mes (cobros registrados con fecha de ese mes) − lo gastado (compras no canceladas + combustible + otros gastos).
- Para actualizar la app, se sube la nueva versión a Netlify y el celular la toma sola la próxima vez que la abra con internet. Los datos no se tocan.
