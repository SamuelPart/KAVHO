import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Headphones, Laptop, PackageCheck, ShieldCheck, Smartphone, Sparkles, Truck, Wifi, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories, products, saleProducts } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { MagneticLink, ProductCard, ProductGrid, SectionHeading, TrustStrip } from '../components/ShopUI';

const categoryIcon: Record<string, React.ReactNode> = {
  Laptop: <Laptop size={20} />, Smartphone: <Smartphone size={20} />, Headphones: <Headphones size={20} />, Keyboard: <Laptop size={20} />, HouseWifi: <Wifi size={20} />, Cpu: <Zap size={20} />
};

export function HomePage() {
  const currency = useStore((state) => state.currency);
  const [seconds, setSeconds] = useState(6 * 60 * 60 + 24 * 60 + 35);
  const [heroIndex, setHeroIndex] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value > 0 ? value - 1 : 6 * 60 * 60 + 24 * 60 + 35), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const time = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((v) => String(v).padStart(2, '0'));
  const heroSlides = [products[0], products[3], products[6]];
  const heroProduct = heroSlides[heroIndex];
  const saleFeature = saleProducts.find((item) => item.slug === 'echo-dot-5-generacion') ?? saleProducts[0];
  const featured = [products[1], products[4], products[6], products[13]];

  return <main>
    <section className="hero-section container">
      <div className="hero-copy">
        <motion.div className="hero-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span className="pulse-dot" /> EL FUTURO, MÁS CERCA DE LO QUE CREES</motion.div>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }}>Tecnología que<br /><em>encaja</em> en tu vida.</motion.h1>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .14 }}>Lo que necesitas para crear, trabajar, jugar y vivir conectado. Elegido con criterio. Pensado para ti.</motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}><MagneticLink to="/catalogo" className="button button-primary">Explorar la tienda <ArrowRight size={17} /></MagneticLink><Link to="/nosotros" className="button button-quiet">Conoce KAVHO <ArrowUpRight size={16} /></Link></motion.div>
        <div className="hero-proof"><div className="proof-avatars"><span>V</span><span>M</span><span>A</span><span>+</span></div><span><strong>4.9 / 5</strong> · Más de 2,000 compras felices</span></div>
      </div>
      <motion.div className="hero-visual" initial={{ opacity: 0, scale: .96, x: 14 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .65, ease: [.2, .75, .2, 1] }}>
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <Link to={`/producto/${heroProduct.slug}`} className="hero-image-wrap" aria-label={`Descubrir ${heroProduct.name}`}><AnimatePresence mode="wait"><motion.img key={heroProduct.id} src={heroProduct.image} alt={heroProduct.name} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: .28 }} /></AnimatePresence></Link>
        <Link to={`/producto/${heroProduct.slug}`} className="hero-product-label"><span className="hero-product-dot" /><span><small>DESTACADO DE LA SEMANA</small><strong>{heroProduct.name}</strong></span><span className="hero-arrow"><ArrowUpRight size={17} /></span></Link>
        <Link to={`/producto/${heroProduct.slug}`} className="hero-price-card"><span>Desde</span><strong>{formatPrice(heroProduct.price, currency)}</strong><small>Pedido por WhatsApp · Yape manual</small></Link>
        <div className="hero-sticker"><Sparkles size={15} /><span>Descubre<br />tu siguiente<br /><b>upgrade</b></span></div>
        <div className="hero-index"><button aria-label="Producto destacado anterior" onClick={() => setHeroIndex((heroIndex + heroSlides.length - 1) % heroSlides.length)}><ChevronLeft size={13} /></button><span>0{heroIndex + 1}<i>/</i>0{heroSlides.length}</span><button aria-label="Siguiente producto destacado" onClick={() => setHeroIndex((heroIndex + 1) % heroSlides.length)}><ChevronRight size={13} /></button></div>
      </motion.div>
      <div className="hero-side-note"><span>SELECCIÓN KAVHO</span><span className="side-line" /><span>2025 — 2026</span></div>
    </section>

    <TrustStrip />

    <section className="category-section container section-spacing">
      <SectionHeading eyebrow="ENCUENTRA TU SIGUIENTE FAVORITO" title="¿Qué te gustaría mejorar hoy?" description="Explora por categoría. Tenemos la tecnología para seguirte el ritmo." link="Ver todo" to="/catalogo" />
      <div className="category-grid">{categories.map((category, index) => <motion.div key={category.slug} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: index * .06 }}>
        <Link to={`/catalogo?categoria=${encodeURIComponent(category.name)}`} className="category-card">
          <div className="category-image"><img src={category.image} alt="" loading="lazy" /><span className="category-icon">{categoryIcon[category.icon]}</span></div>
          <div className="category-copy"><div><h3>{category.name}</h3><p>{category.subtitle}</p></div><span className="category-arrow"><ArrowUpRight size={17} /></span></div>
        </Link>
      </motion.div>)}</div>
    </section>

    <section className="flash-section section-spacing">
      <div className="container flash-inner">
        <div className="flash-topline"><span className="flash-label"><Zap size={14} fill="currentColor" /> KAVHO FLASH</span><span className="flash-top-copy">Una buena oportunidad no espera. Y tú tampoco deberías.</span></div>
        <div className="flash-content">
          <div className="flash-copy"><span className="eyebrow">PRECIO ESPECIAL, POR TIEMPO LIMITADO</span><h2>Un pequeño<br /><em>upgrade</em>, un gran cambio.</h2><p>Selección de favoritos con precios que se sienten bien. Solo por hoy.</p><div className="countdown" aria-label="Tiempo restante de la oferta">{time.map((unit, i) => <div className="countdown-unit" key={i}><strong>{unit}</strong><small>{['HORAS', 'MIN', 'SEG'][i]}</small></div>)}</div><Link to="/ofertas" className="button button-dark">Ver todas las ofertas <ArrowRight size={16} /></Link></div>
          <Link to={`/producto/${saleFeature.slug}`} className="flash-product-card">
            <div className="flash-product-img"><img src={saleFeature.image} alt={saleFeature.name} loading="lazy" /><span className="flash-stamp">−{Math.round((1 - saleFeature.price / (saleFeature.oldPrice ?? saleFeature.price)) * 100)}%</span></div>
            <div className="flash-product-info"><div><span>{saleFeature.brand} · {saleFeature.category}</span><h3>{saleFeature.name}</h3></div><div className="flash-product-price"><strong>{formatPrice(saleFeature.price, currency)}</strong><del>{formatPrice(saleFeature.oldPrice ?? saleFeature.price, currency)}</del><ArrowUpRight size={17} /></div></div>
            <div className="flash-progress"><span /></div>
          </Link>
        </div>
      </div>
    </section>

    <section className="featured-section container section-spacing">
      <SectionHeading eyebrow="ELEGIDOS PARA TI" title="Un buen lugar para empezar." description="Lo mejor de lo nuevo y lo que ya se ganó un lugar en favoritos." link="Ver todo el catálogo" to="/catalogo" />
      <ProductGrid items={featured} />
    </section>

    <section className="editorial-section container section-spacing">
      <div className="editorial-card editorial-dark"><div className="editorial-text"><span className="eyebrow">TU ESPACIO, TU RITMO</span><h2>Un setup que<br /><em>te entiende.</em></h2><p>Todo para trabajar mejor y desconectar de verdad. Arma un espacio que se sienta tuyo.</p><Link to="/ofertas" className="button button-light">Explorar setups <ArrowRight size={16} /></Link></div><div className="editorial-orb"><img src={products[10].image} alt="Setup de trabajo con periféricos" loading="lazy" /><span className="editorial-tag">HOME OFFICE<br /><b>EDIT 01</b></span></div><span className="editorial-index">K / 02</span></div>
      <div className="editorial-card editorial-lilac"><div className="editorial-text"><span className="eyebrow">CALIDAD QUE RESPONDE</span><h2>Tu compra,<br /><em>bien cuidada.</em></h2><p>Asesoría cercana, productos seleccionados y garantía local en cada pedido.</p><Link to="/soporte" className="button button-primary">Conoce nuestro respaldo <ArrowRight size={16} /></Link></div><div className="editorial-seal"><ShieldCheck size={31} /><span>KAVHO<br />VERIFIED</span><small>DESDE EL PRIMER CLIC</small></div><span className="editorial-index">K / 03</span></div>
    </section>

    <section className="brands-section container section-spacing">
      <div className="brands-heading"><span className="eyebrow">TECNOLOGÍA QUE YA CONOCES</span><h2>Buenas marcas.<br /><span>Mejor elegidas.</span></h2></div>
      <div className="brand-logos" aria-label="Marcas disponibles"><span>ASUS</span><span>Apple</span><span>logitech<span className="logo-plus">G</span></span><span className="brand-sony">SONY</span><span>Samsung</span><span>JBL</span><span>Lenovo</span><span>TP-Link</span></div>
      <Link to="/catalogo" className="brands-link">Ver todas las marcas <ArrowRight size={16} /></Link>
    </section>

    <section className="newsletter-section container">
      <div className="newsletter-icon"><Sparkles size={21} /></div><div className="newsletter-copy"><span className="eyebrow">SEÑAL DIRECTA, CERO SPAM</span><h2>Buenas noticias.<br /><em>Mejor tecnología.</em></h2><p>Lanzamientos, ofertas reales y guías útiles. Solo lo que vale la pena saber.</p></div>
      {subscribed ? <div className="newsletter-success"><span>✓</span><div><strong>Tu interés quedó guardado.</strong><small>Este demo no envía correos reales.</small></div></div> : <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); if (email.includes('@')) { const signups = JSON.parse(localStorage.getItem('kavho-newsletter-signups') ?? '[]') as string[]; localStorage.setItem('kavho-newsletter-signups', JSON.stringify([...new Set([...signups, email])])); setSubscribed(true); } }}><label className="sr-only" htmlFor="newsletter-email">Tu correo electrónico</label><input id="newsletter-email" type="email" placeholder="Tu correo electrónico" required value={email} onChange={(event) => setEmail(event.target.value)} /><button className="button button-primary">Quiero enterarme <ArrowRight size={15} /></button><small>Al suscribirte aceptas recibir novedades de KAVHO.</small></form>}
    </section>

    <div className="home-bottom-trust container"><span><PackageCheck size={16} /> Selección con criterio</span><span><Truck size={16} /> Envíos a todo el Perú</span><span><ShieldCheck size={16} /> Garantía local</span><span><Sparkles size={16} /> Compra sin vueltas</span></div>
  </main>;
}
