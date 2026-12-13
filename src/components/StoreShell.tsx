import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, CreditCard, Heart, Instagram, MapPin, Menu, Minus, PackageCheck, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Truck, X, Youtube } from 'lucide-react';
import { products } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { notify } from '../toast';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link className={`brand-mark ${light ? 'brand-mark-light' : ''}`} to="/" aria-label="KAVHO, inicio">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="2" y="2" width="44" height="44" rx="14" fill="currentColor" />
        <path d="M15 12v24M15 24l18-12M22 24l11 12" fill="none" stroke="var(--logo-stroke, #fff)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="33" cy="12" r="2" fill="var(--logo-dot, #c7d2fe)" />
      </svg>
      <span>KAVHO<span className="brand-dot">.</span></span>
    </Link>
  );
}

export function TopBar() {
  return (
    <div className="announcement-bar">
      <div className="container announcement-inner">
        <span><Sparkles size={13} /> Tecnología que encaja en tu vida.</span>
        <div className="announcement-right"><span>Envíos a todo el Perú</span><span className="announce-divider" /><span>Compra segura, siempre</span><ArrowUpRight size={13} /></div>
      </div>
    </div>
  );
}

export function Navbar({ onCartOpen }: { onCartOpen: () => void }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currency = useStore((state) => state.currency);
  const setCurrency = useStore((state) => state.setCurrency);
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);
  const cart = useStore((state) => state.cart);
  const wishlist = useStore((state) => state.wishlist);
  const searchRef = useRef<HTMLDivElement>(null);
  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter((product) => `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(location.pathname === '/catalogo' ? params.get('q') ?? '' : '');
    setFocused(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setFocused(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const submitSearch = (term = query) => {
    setFocused(false);
    setMobileOpen(false);
    navigate(term.trim() ? `/catalogo?q=${encodeURIComponent(term.trim())}` : '/catalogo');
  };

  const themeOptions = [
    { id: 'clean' as const, label: 'Clean Future', swatch: '#4f46e5' },
    { id: 'cyber' as const, label: 'Cyber Minimal', swatch: '#00e5ff' },
    { id: 'industrial' as const, label: 'Neo-Industrial', swatch: '#ff5500' }
  ];

  return (
    <header className="site-header">
      <div className="container nav-main">
        <button className="icon-button mobile-menu-button" aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
        <Logo />
        <nav className={`primary-nav ${mobileOpen ? 'mobile-nav-open' : ''}`} aria-label="Navegación principal">
          <Link to="/catalogo">Tienda</Link>
          <Link to="/ofertas">Ofertas <span className="nav-sale-dot" /></Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/soporte">Ayuda</Link>
        </nav>
        <div className="nav-search-wrap" ref={searchRef}>
          <form className={`nav-search ${focused ? 'search-focused' : ''}`} onSubmit={(event) => { event.preventDefault(); submitSearch(); }} role="search">
            <Search size={17} aria-hidden="true" />
            <input aria-label="Buscar productos" placeholder="¿Qué estás buscando?" value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setFocused(true)} />
            <kbd>⌘ K</kbd>
          </form>
          <AnimatePresence>
            {focused && query && (
              <motion.div className="search-suggestions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                {suggestions.length ? suggestions.map((item) => (
                  <button key={item.id} className="suggestion-row" onClick={() => { setFocused(false); navigate(`/producto/${item.slug}`); }}>
                    <img src={item.image} alt="" />
                    <span><strong>{item.name}</strong><small>{item.brand} · {item.category}</small></span>
                    <ArrowRight size={15} />
                  </button>
                )) : <div className="suggestion-empty">No encontramos “{query}”</div>}
                <button className="suggestion-all" onClick={() => submitSearch()}>Ver todos los resultados <ArrowRight size={14} /></button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="nav-actions">
          <div className="nav-popover-wrap currency-wrap">
            <button className="nav-tool-button currency-toggle" aria-label="Cambiar moneda" onClick={() => setCurrencyOpen(!currencyOpen)}>
              <span>{currency === 'PEN' ? 'S/' : '$'}</span><ChevronDown size={13} />
            </button>
            <AnimatePresence>{currencyOpen && <motion.div className="nav-popover currency-popover" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
              <p>Mostrar precios en</p>
              <button onClick={() => { setCurrency('PEN'); setCurrencyOpen(false); }} className={currency === 'PEN' ? 'selected' : ''}><span>S/</span> Soles peruanos {currency === 'PEN' && <Check size={15} />}</button>
              <button onClick={() => { setCurrency('USD'); setCurrencyOpen(false); }} className={currency === 'USD' ? 'selected' : ''}><span>$</span> Dólares {currency === 'USD' && <Check size={15} />}</button>
              <small>Tipo de cambio referencial · S/ 3.72</small>
            </motion.div>}</AnimatePresence>
          </div>
          <Link className="nav-tool-button wishlist-nav" to="/cuenta" aria-label="Tus favoritos"><Heart size={19} /><span className="wishlist-count">{wishlist.length}</span></Link>
          <div className="nav-popover-wrap theme-wrap">
            <button className="nav-tool-button theme-trigger" aria-label="Personalizar tema" title="Personalizar tema" onClick={() => setThemeOpen(!themeOpen)}><span className="theme-swatch" /><ChevronDown size={12} /></button>
            <AnimatePresence>{themeOpen && <motion.div className="nav-popover theme-popover" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
              <p>Identidad visual</p>
              {themeOptions.map((option) => <button key={option.id} onClick={() => { setTheme(option.id); setThemeOpen(false); }} className={theme === option.id ? 'selected' : ''}><i style={{ background: option.swatch }} />{option.label}{theme === option.id && <Check size={15} />}</button>)}
              <Link className="theme-doc-link" to="/nosotros" onClick={() => setThemeOpen(false)}>Conoce la marca <ArrowRight size={13} /></Link>
            </motion.div>}</AnimatePresence>
          </div>
          <button className="cart-trigger" onClick={onCartOpen} aria-label={`Abrir carrito, ${cartCount} productos`}><ShoppingBag size={18} /><span>Carrito</span><b>{cartCount}</b></button>
        </div>
      </div>
      <div className="nav-mobile-search container">
        <form className="nav-search" onSubmit={(event) => { event.preventDefault(); submitSearch(); }} role="search"><Search size={16} /><input aria-label="Buscar productos" placeholder="Buscar tecnología..." value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setFocused(true)} /><button aria-label="Buscar"><ArrowRight size={16} /></button></form>
        <AnimatePresence>{focused && query && <motion.div className="mobile-search-suggestions" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 7 }}>{suggestions.length ? suggestions.slice(0, 4).map((item) => <button key={item.id} onClick={() => { setFocused(false); navigate(`/producto/${item.slug}`); }}><img src={item.image} alt="" /><span><strong>{item.name}</strong><small>{item.brand} · {item.category}</small></span><ArrowRight size={14} /></button>) : <span className="mobile-suggestion-empty">No encontramos “{query}”</span>}<button className="mobile-suggestion-all" onClick={() => submitSearch()}>Ver todos los resultados <ArrowRight size={13} /></button></motion.div>}</AnimatePresence>
      </div>
    </header>
  );
}

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cart = useStore((state) => state.cart);
  const updateQuantity = useStore((state) => state.updateQuantity);
  const removeFromCart = useStore((state) => state.removeFromCart);
  const currency = useStore((state) => state.currency);
  const coupon = useStore((state) => state.coupon);
  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const discount = coupon.toUpperCase() === 'KAVHO10' ? subtotal * .1 : 0;
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  return <AnimatePresence>
    {open && <>
      <motion.button className="drawer-backdrop" aria-label="Cerrar carrito" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 290 }}>
        <div className="drawer-header"><div><span className="eyebrow">Tu selección</span><h2 id="cart-title">Carrito <span>({count})</span></h2></div><button className="icon-button" aria-label="Cerrar carrito" onClick={onClose}><X size={20} /></button></div>
        {cart.length ? <>
          <div className="drawer-lines">{cart.map((line) => {
            const product = products.find((item) => item.id === line.productId);
            if (!product) return null;
            return <div className="drawer-line" key={`${line.productId}-${line.variantSku}`}>
              <Link to={`/producto/${product.slug}`} onClick={onClose} className="drawer-product-image"><img src={product.image} alt={product.name} /></Link>
              <div className="drawer-line-copy"><Link to={`/producto/${product.slug}`} onClick={onClose}>{product.name}</Link><small>{line.variantLabel}</small><strong>{formatPrice(line.unitPrice, currency)}</strong>
                <div className="quantity-control compact"><button aria-label="Disminuir cantidad" onClick={() => updateQuantity(line.productId, line.variantSku, line.quantity - 1)}><Minus size={12} /></button><span>{line.quantity}</span><button aria-label="Aumentar cantidad" onClick={() => updateQuantity(line.productId, line.variantSku, line.quantity + 1)}><Plus size={12} /></button></div>
              </div>
              <button className="remove-line" aria-label={`Quitar ${product.name}`} onClick={() => removeFromCart(line.productId, line.variantSku)}><X size={15} /></button>
            </div>;
          })}</div>
          <div className="drawer-benefit"><Truck size={16} /><span>{subtotal >= 500 ? '¡Tu envío estándar va por nuestra cuenta!' : `Te faltan ${formatPrice(500 - subtotal, currency)} para envío gratis`}</span></div>
          <div className="drawer-summary"><div><span>Subtotal</span><strong>{formatPrice(subtotal, currency)}</strong></div>{discount > 0 && <div className="discount-line"><span>Cupón KAVHO10</span><strong>−{formatPrice(discount, currency)}</strong></div>}<div className="drawer-total"><span>Total estimado</span><strong>{formatPrice(subtotal - discount, currency)}</strong></div><small>Envío calculado en el siguiente paso.</small></div>
          <div className="drawer-ctas"><Link to="/checkout" className="button button-primary button-full" onClick={onClose}>Continuar al pago <ArrowRight size={17} /></Link><Link to="/carrito" className="button button-quiet button-full" onClick={onClose}>Ver carrito</Link><div className="secure-note"><ShieldCheck size={15} /> Pago protegido · Datos encriptados</div></div>
        </> : <div className="drawer-empty"><div className="empty-bag"><ShoppingBag size={26} /></div><h3>Tu carrito está esperando</h3><p>Encuentra algo que te haga la vida más fácil.</p><Link to="/catalogo" className="button button-primary" onClick={onClose}>Explorar la tienda <ArrowRight size={16} /></Link><div className="drawer-perks"><span><PackageCheck size={15} /> Garantía local</span><span><CreditCard size={15} /> Pago seguro</span></div></div>}
      </motion.aside>
    </>}
  </AnimatePresence>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand"><Logo /><p>Tecnología que encaja en tu vida.<br />Elige mejor. Vive conectado.</p><div className="social-links"><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={17} /></a><a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><span className="facebook-letter">f</span></a></div></div>
      <div className="footer-column"><h3>Explora</h3><Link to="/catalogo">Todos los productos</Link><Link to="/ofertas">Ofertas y bundles</Link><Link to="/comparar">Comparador técnico</Link><Link to="/cuenta">Mis favoritos</Link></div>
      <div className="footer-column"><h3>Estamos contigo</h3><Link to="/soporte">Centro de ayuda</Link><Link to="/soporte#garantias">Garantías y devoluciones</Link><Link to="/soporte#seguimiento">Rastrea tu pedido</Link><Link to="/nosotros">Sobre KAVHO</Link></div>
      <div className="footer-contact"><span className="footer-kicker">¿Lo vemos juntos?</span><h3>Personas reales.<br />Respuestas claras.</h3><a href="mailto:hola@kavho.pe">hola@kavho.pe <ArrowUpRight size={15} /></a><div className="footer-location"><MapPin size={15} /><span>Atención online<br /><small>Enviamos a todo el Perú</small></span></div></div>
    </div>
    <div className="container footer-bottom"><span>© 2026 KAVHO Perú. Hecho para elegir mejor.</span><div className="footer-payment"><span>Visa</span><span>Mastercard</span><span>Yape</span><span>Plin</span></div><span className="footer-legal">Privacidad · Términos</span></div>
  </footer>;
}

export function ToastViewport() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const listener = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(''), 2800);
    };
    window.addEventListener('kavho:toast', listener);
    return () => { window.removeEventListener('kavho:toast', listener); clearTimeout(timer); };
  }, []);
  return <AnimatePresence>{message && <motion.div className="toast-message" role="status" initial={{ y: 18, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 12, opacity: 0 }}><span><Check size={15} /></span>{message}</motion.div>}</AnimatePresence>;
}

export function StoreShell({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const theme = useStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const open = () => setCartOpen(true);
    window.addEventListener('kavho:cart-open', open);
    return () => window.removeEventListener('kavho:cart-open', open);
  }, []);
  return <>
    <TopBar />
    <Navbar onCartOpen={() => setCartOpen(true)} />
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    {children}
    <Footer />
    <ToastViewport />
  </>;
}

export const openCartDrawer = () => window.dispatchEvent(new Event('kavho:cart-open'));
export const addProductToCart = (product: typeof products[number], variant?: typeof products[number]['variants'][number]) => {
  useStore.getState().addToCart(product, variant);
  notify(`${product.name} se agregó a tu carrito`);
  openCartDrawer();
};
