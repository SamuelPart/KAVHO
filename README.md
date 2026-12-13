# KAVHO Storefront

Tienda de tecnología multipágina para KAVHO, con identidad **Clean Future** como tema inicial y selector interactivo para **Cyber Minimal** y **Neo-Industrial**.

## Ejecutar localmente

```bash
npm install
npm run dev
```

El servidor Vite se expone en `0.0.0.0` para funcionar en vistas previas. Para comprobar una compilación de producción:

```bash
npm run build
npm run preview
```

## Rutas incluidas

- `/` — Inicio, categorías, producto destacado, ofertas flash y novedades.
- `/catalogo` — Catálogo con búsqueda, filtros combinables, orden y vista de cuadrícula/lista.
- `/producto/:slug` — Ficha de producto, variantes, galería, especificaciones, reseñas y preguntas.
- `/comparar` — Comparador técnico, hasta tres productos.
- `/ofertas` — Descuentos, bundles KAVHO10 y selección reacondicionada certificada.
- `/carrito` — Edición de cantidades, cupón, departamento y cálculo de envío.
- `/checkout` — Formulario de datos y entrega que prepara un mensaje detallado para que el comprador lo revise y lo envíe por WhatsApp. La ruta antigua `/checkout/confirmacion` redirige al checkout.
- `/cuenta` — Favoritos y direcciones locales; las nuevas solicitudes por WhatsApp no aparecen en el historial.
- `/soporte` — Contacto por WhatsApp, garantías, preguntas frecuentes y formulario local.
- `/nosotros` — Sistema de marca, logotipo, tono, tipografías y selector de paletas.

## Datos y estado

- Catálogo inicial en `data/products.ts` (19 productos en seis categorías).
- Carrito, favoritos, comparación, moneda y tema se guardan en Zustand/localStorage. Los datos personales del formulario de pedido solo viven en memoria mientras se completa la página; no se guardan en el sitio.
- Cambio referencial de moneda: **S/ 3.72 por US$ 1**.
- Cupón demo: **KAVHO10**.

## Solicitud por WhatsApp y pago manual por Yape

- El formulario web solo reúne datos de contacto, documento, entrega y productos mientras permanece abierto. No crea ni guarda pedidos nuevos, códigos de seguimiento o datos personales.
- Al pulsar **Abrir WhatsApp**, se prepara un mensaje para `+51 935 466 580`. El comprador debe revisarlo y enviarlo manualmente; abrir WhatsApp no envía el mensaje por sí solo.
- El pago se coordina manualmente por Yape al `935466580` después de que KAVHO confirme disponibilidad y entrega. La web no procesa pagos ni integra una pasarela; el abono real debe verificarse antes de confirmar.
- Las nuevas solicitudes enviadas por WhatsApp no aparecen en la cuenta ni en el rastreo web. No hay backend compartido ni panel administrativo para gestionarlas.
- La cancelación tras 24 horas, la verificación y los correos de confirmación/cancelación no están automatizados. Requieren gestión manual; para automatizarlos se necesitan backend, tarea programada y configuración de correo.
- No se muestran tarjetas, Plin, transferencias ni QR de cobro.

Consulta `BRAND_IDENTITY_KAVHO.md` para la guía completa de identidad de marca.
