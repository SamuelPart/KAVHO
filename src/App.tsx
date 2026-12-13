import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { findProduct } from '../data/products';
import { StoreShell } from './components/StoreShell';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })));
const ProductPage = lazy(() => import('./pages/ProductPage').then((module) => ({ default: module.ProductPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((module) => ({ default: module.ComparePage })));
const OffersPage = lazy(() => import('./pages/OffersPage').then((module) => ({ default: module.OffersPage })));
const CartPage = lazy(() => import('./pages/CartPage').then((module) => ({ default: module.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((module) => ({ default: module.AccountPage })));
const SupportPage = lazy(() => import('./pages/SupportPage').then((module) => ({ default: module.SupportPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));

function SeoManager() {
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname;
    const slug = path.startsWith('/producto/') ? path.split('/')[2] : '';
    const product = slug ? findProduct(slug) : undefined;
    const titles: Record<string, [string, string]> = {
      '/': ['KAVHO — Tecnología que encaja en tu vida', 'Compra laptops, smartphones, audio y tecnología para tu día a día en KAVHO. Envíos a todo el Perú y garantía local.'],
      '/catalogo': ['Catálogo de tecnología | KAVHO', 'Encuentra tecnología seleccionada para trabajar, jugar y vivir conectado. Filtra y compara en KAVHO.'],
      '/comparar': ['Comparador técnico | KAVHO', 'Compara especificaciones, precios y disponibilidad de tus productos favoritos.'],
      '/ofertas': ['Ofertas y bundles | KAVHO', 'Ofertas honestas, bundles seleccionados y tecnología reacondicionada certificada.'],
      '/carrito': ['Tu carrito | KAVHO', 'Revisa los productos y continúa al formulario para enviar una solicitud por WhatsApp.'],
      '/checkout': ['Solicitud de pedido por WhatsApp | KAVHO', 'Completa los datos y prepara el detalle. La web abre un mensaje para que tú lo envíes por WhatsApp y coordines el pago Yape.'],
      '/checkout/confirmacion': ['Solicitud por WhatsApp | KAVHO', 'La web no registra ni confirma pedidos; prepara y envía tu solicitud a KAVHO por WhatsApp.'],
      '/cuenta': ['Mi cuenta | KAVHO', 'Favoritos y direcciones locales. Las solicitudes enviadas por WhatsApp no se guardan en esta cuenta.'],
      '/soporte': ['Centro de ayuda | KAVHO', 'Consulta cómo enviar solicitudes por WhatsApp, revisar garantías y contactar al equipo KAVHO.'],
      '/nosotros': ['Nuestra identidad | KAVHO', 'Conoce la identidad, el propósito y el sistema visual de KAVHO.']
    };
    const [title, description] = product ? [`${product.name} | KAVHO`, `${product.description} Precio ${product.price} soles. Garantía local y envío a todo el Perú.`] : titles[path] ?? ['KAVHO — Tecnología que encaja en tu vida', 'Tecnología elegida con criterio. Envíos a todo el Perú.'];
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
    meta.setAttribute('content', description);
  }, [location.pathname]);
  return null;
}

function ScrollManager() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [location.pathname]);
  return null;
}

function NotFoundPage() {
  return <main className="not-found-page container"><span className="eyebrow">404 / PÁGINA NO ENCONTRADA</span><h1>Nos desviamos<br />un poquito.</h1><p>La página que buscas ya no está aquí. Pero la próxima buena idea sí.</p><Link to="/" className="button button-primary"><ArrowLeft size={15} /> Volver al inicio</Link><Link to="/catalogo" className="not-found-secondary">O explora la tienda <ArrowRight size={14} /></Link></main>;
}

function RouteLoading() {
  return <main className="route-loading container" aria-live="polite"><span className="eyebrow">KAVHO / CARGANDO</span><div className="skeleton-line short" /><div className="skeleton-line medium" /></main>;
}

export default function App() {
  const location = useLocation();
  return <>
    <SeoManager />
    <ScrollManager />
    <StoreShell>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} className="route-transition" initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .24, ease: [.2, .8, .2, 1] }}>
          <Suspense fallback={<RouteLoading />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalogo" element={<CatalogPage />} />
            <Route path="/producto/:slug" element={<ProductPage />} />
            <Route path="/comparar" element={<ComparePage />} />
            <Route path="/ofertas" element={<OffersPage />} />
            <Route path="/carrito" element={<CartPage />} />
            <Route path="/checkout/confirmacion" element={<Navigate to="/checkout" replace />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/cuenta" element={<AccountPage />} />
            <Route path="/soporte" element={<SupportPage />} />
            <Route path="/nosotros" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </StoreShell>
  </>;
}
