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
- `/checkout` y `/checkout/confirmacion` — Flujo guiado de tres pasos, tarjeta con validación Luhn, QR de prueba para Yape/Plin, transferencia y comprobante imprimible.
- `/cuenta` — Pedidos, wishlist y direcciones almacenadas en el dispositivo.
- `/soporte` — Seguimiento local, garantías, preguntas frecuentes y formulario.
- `/nosotros` — Sistema de marca, logotipo, tono, tipografías y selector de paletas.

## Datos y estado

- Catálogo inicial en `data/products.ts` (19 productos en seis categorías).
- Estado de carrito, favoritos, comparación, moneda, tema y checkout en Zustand con persistencia local.
- Cambio referencial de moneda: **S/ 3.72 por US$ 1**.
- Cupón demo: **KAVHO10**.

## Nota sobre pagos

El checkout implementa validaciones y estados de interacción en el navegador, pero **es una demostración**: no se conecta a un adquirente, no procesa cargos y no inicia transferencias reales. Los códigos QR son dinámicos para esta experiencia de prueba. Antes de aceptar pedidos reales, conectar un proveedor de pagos, backend y gestión de inventario; nunca recibir datos de tarjetas en un frontend estático.

Consulta `BRAND_IDENTITY_KAVHO.md` para la guía completa de identidad de marca.
