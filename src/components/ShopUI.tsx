import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BarChart3, Heart, Plus, Sparkles, Star, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import type { Product } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { addProductToCart } from './StoreShell';
import { notify } from '../toast';

export function ProductCard({ product, index = 0, view = 'grid' }: { product: Product; index?: number; view?: 'grid' | 'list' }) {
  const currency = useStore((state) => state.currency);
  const wishlist = useStore((state) => state.wishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const compare = useStore((state) => state.compare);
  const toggleCompare = useStore((state) => state.toggleCompare);
  const isSaved = wishlist.includes(product.id);
  const isCompared = compare.includes(product.id);
  const reducedMotion = useReducedMotion();
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  const handleCompare = () => {
    if (!isCompared && compare.length >= 3) { notify('El comparador admite hasta 3 productos.'); return; }
    toggleCompare(product.id);
    notify(isCompared ? 'Quitado del comparador' : 'Agregado al comparador');
  };

  return <motion.article className={`product-card ${view === 'list' ? 'product-card-list' : ''}`} layout="position" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .32, delay: Math.min(index * .045, .28) }} whileHover={reducedMotion ? undefined : { y: -4 }}>
    <div className="product-card-visual" onMouseMove={(event) => { if (reducedMotion || view === 'list' || !window.matchMedia('(pointer: fine)').matches) return; const bounds = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - bounds.left) / bounds.width - .5; const y = (event.clientY - bounds.top) / bounds.height - .5; event.currentTarget.style.setProperty('--tilt-x', `${-y * 5}deg`); event.currentTarget.style.setProperty('--tilt-y', `${x * 5}deg`); }} onMouseLeave={(event) => { event.currentTarget.style.setProperty('--tilt-x', '0deg'); event.currentTarget.style.setProperty('--tilt-y', '0deg'); }}>
      <Link to={`/producto/${product.slug}`} className="product-image-link" aria-label={`Ver ${product.name}`}>
        <img src={product.image} alt={product.name} loading={index > 3 ? 'lazy' : 'eager'} />
      </Link>
      {product.badge && <span className={`product-badge ${product.badge.toLowerCase().includes('nuevo') ? 'badge-new' : ''}`}>{product.badge}</span>}
      {discount > 0 && <span className="discount-badge">−{discount}%</span>}
      <button className={`favorite-button ${isSaved ? 'favorite-active' : ''}`} aria-label={isSaved ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`} onClick={() => { toggleWishlist(product.id); }}><Heart size={17} fill={isSaved ? 'currentColor' : 'none'} /></button>
      <div className="product-quick-actions">
        <button className={isCompared ? 'quick-active' : ''} onClick={handleCompare} aria-label={isCompared ? 'Quitar del comparador' : 'Comparar producto'}><BarChart3 size={15} />{isCompared ? 'En comparar' : 'Comparar'}</button>
      </div>
    </div>
    <div className="product-card-info">
      <div className="product-brand-line"><span>{product.brand}</span><span className="stock-indicator"><i />{product.stock > 0 ? 'En stock' : 'Agotado'}</span></div>
      <Link to={`/producto/${product.slug}`} className="product-name">{product.name}</Link>
      <div className="product-rating"><Star size={13} fill="currentColor" /><strong>{product.rating.toFixed(1)}</strong><span>({product.reviews})</span></div>
      <div className="product-card-bottom"><div className="price-stack"><strong className="price-mono">{formatPrice(product.price, currency)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice, currency)}</del>}</div>
        <button className="add-product-button" onClick={() => addProductToCart(product, product.variants[0])} aria-label={`Agregar ${product.name} al carrito`}><Plus size={17} /></button>
      </div>
      {view === 'list' && <div className="list-description">{product.description}</div>}
      {view === 'list' && <Link to={`/producto/${product.slug}`} className="list-details-link">Ver ficha técnica <ArrowRight size={14} /></Link>}
    </div>
  </motion.article>;
}

export function ProductGrid({ items, view = 'grid', loading = false, emptyTitle = 'Todavía no hay productos aquí' }: { items: Product[]; view?: 'grid' | 'list'; loading?: boolean; emptyTitle?: string }) {
  if (loading) return <div className={`product-grid ${view === 'list' ? 'list-view' : ''}`}>{Array.from({ length: 6 }).map((_, index) => <div key={index} className={`product-skeleton ${view === 'list' ? 'product-skeleton-list' : ''}`}><div className="skeleton-block skeleton-photo" /><div className="skeleton-line short" /><div className="skeleton-line" /><div className="skeleton-line medium" /></div>)}</div>;
  if (!items.length) return <div className="empty-state"><div className="empty-state-icon"><Sparkles size={22} /></div><h3>{emptyTitle}</h3><p>Prueba con otra búsqueda o ajusta tus filtros para ver más opciones.</p><Link className="button button-outline" to="/catalogo">Ver todo el catálogo <ArrowRight size={15} /></Link></div>;
  return <div className={`product-grid ${view === 'list' ? 'list-view' : ''}`}>{items.map((product, index) => <ProductCard key={product.id} product={product} index={index} view={view} />)}</div>;
}

export function MagneticLink({ to, className = '', children, onClick }: { to: string; className?: string; children: ReactNode; onClick?: () => void }) {
  const reducedMotion = useReducedMotion();
  const onMove = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = ((event.clientX - rect.left) / rect.width - .5) * 7;
    const offsetY = ((event.clientY - rect.top) / rect.height - .5) * 5;
    event.currentTarget.style.setProperty('--magnetic-x', `${offsetX}px`);
    event.currentTarget.style.setProperty('--magnetic-y', `${offsetY}px`);
  };
  const reset = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty('--magnetic-x', '0px');
    event.currentTarget.style.setProperty('--magnetic-y', '0px');
  };
  return <Link to={to} className={`magnetic-cta ${className}`} onClick={onClick} onMouseMove={onMove} onMouseLeave={reset}>{children}</Link>;
}

export function SectionHeading({ eyebrow, title, description, link, to = '/catalogo', align = 'left' }: { eyebrow?: string; title: string; description?: string; link?: string; to?: string; align?: 'left' | 'center' }) {
  return <div className={`section-heading section-heading-${align}`}>
    <div>{eyebrow && <span className="eyebrow section-eyebrow">{eyebrow}</span>}<h2>{title}</h2>{description && <p>{description}</p>}</div>
    {link && <Link className="text-link" to={to}>{link}<ArrowRight size={16} /></Link>}
  </div>;
}

export function PageIntro({ eyebrow, title, description, breadcrumb }: { eyebrow: string; title: string; description: string; breadcrumb?: string }) {
  return <div className="page-intro container">
    <div className="breadcrumbs"><Link to="/">Inicio</Link><span>/</span>{breadcrumb && <><span>{breadcrumb}</span><span>/</span></>}<span>{title}</span></div>
    <div className="page-intro-copy"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
  </div>;
}

export function TrustStrip() {
  return <div className="trust-strip container"><div><Truck size={18} /><span><strong>Envíos a todo el Perú</strong><small>Gratis desde S/ 500</small></span></div><div><ShieldCheckIcon /><span><strong>Compra protegida</strong><small>Pagos seguros y verificados</small></span></div><div><Star size={17} /><span><strong>Garantía local</strong><small>Respaldo que sí responde</small></span></div></div>;
}

function ShieldCheckIcon() {
  return <span className="trust-shield">✓</span>;
}
