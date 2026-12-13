import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BadgePercent, Check, Clock3, PackageCheck, Plus, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products, saleProducts } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { PageIntro, ProductGrid, SectionHeading } from '../components/ShopUI';
import { openCartDrawer } from '../components/StoreShell';
import { notify } from '../toast';

const bundles = [
  { title: 'Setup Home Office', subtitle: 'Todo fluye mejor cuando tu espacio también.', ids: ['kv-lap-01', 'kv-per-01', 'kv-aud-02'], label: 'TRABAJA A TU RITMO', saving: 329, tone: 'bundle-lilac', image: 'photo-1498050108023-c5249f4df085' },
  { title: 'Ready, Set, Game.', subtitle: 'Más detalle. Más velocidad. Más partida.', ids: ['kv-lap-03', 'kv-per-02', 'kv-per-03'], label: 'MODO COMPETITIVO', saving: 449, tone: 'bundle-dark', image: 'photo-1593642632823-8f785ba67e45' },
  { title: 'Casa conectada', subtitle: 'Una rutina más simple empieza con un toque.', ids: ['kv-smh-01', 'kv-smh-02', 'kv-smh-03'], label: 'SMART LIVING', saving: 119, tone: 'bundle-peach', image: 'photo-1558089687-f282ffcbc126' }
];

export function OffersPage() {
  const currency = useStore((state) => state.currency);
  const setCoupon = useStore((state) => state.setCoupon);
  const [time, setTime] = useState(3 * 3600 + 12 * 60 + 42);
  useEffect(() => { const interval = window.setInterval(() => setTime((value) => value ? value - 1 : 3 * 3600 + 12 * 60 + 42), 1000); return () => window.clearInterval(interval); }, []);
  const countdown = [Math.floor(time / 3600), Math.floor(time % 3600 / 60), time % 60].map((n) => String(n).padStart(2, '0'));
  const addBundle = (ids: string[]) => {
    const store = useStore.getState();
    ids.forEach((id) => { const product = products.find((item) => item.id === id); if (product) store.addToCart(product, product.variants[0]); });
    store.setCoupon('KAVHO10');
    notify('Tu bundle está listo. KAVHO10 ya está aplicado.');
    openCartDrawer();
  };
  const refurbed = products.find((product) => product.slug === 'macbook-air-m3-reacondicionado')!;

  return <main>
    <PageIntro eyebrow="KAVHO / BUENAS OPORTUNIDADES" title="Buenas compras. Mejor momento." description="Ofertas honestas en tecnología que vale la pena tener. Sin sorpresas en el checkout." breadcrumb="Ofertas" />
    <section className="offers-page container">
      <div className="offer-code-banner"><div className="offer-code-icon"><BadgePercent size={25} /></div><div><span className="eyebrow">UN EXTRA PARA TI</span><h2>10% menos en tu próxima compra.</h2><p>Usa el código <b>KAVHO10</b> en el carrito. Válido en toda la tienda.</p></div><button className="code-copy-button" onClick={async () => { try { await navigator.clipboard.writeText('KAVHO10'); notify('Código KAVHO10 copiado'); } catch { notify('Usa el código KAVHO10 en tu carrito'); } }}><span>KAVHO10</span><small>Copiar código</small></button><div className="offer-code-decoration">10<span>%</span></div></div>
      <div className="offer-countdown-bar"><span><Zap size={15} fill="currentColor" /> FLASH DEALS</span><p>El buen momento es ahora. Ofertas por tiempo limitado.</p><div className="offer-countdown">{countdown.map((unit, i) => <span key={i}><b>{unit}</b><small>{['H', 'M', 'S'][i]}</small></span>)}</div><Clock3 size={16} className="offer-clock" /></div>
      <div className="offers-section-heading"><SectionHeading eyebrow="PRECIO ESPECIAL, POR TIEMPO LIMITADO" title="Lo que todos quieren, ahora mejor." description="Precios seleccionados para llevarte más por menos." link="Ver más productos" to="/catalogo" /></div>
      <ProductGrid items={saleProducts.slice(0, 8)} />

      <section className="bundle-section"><SectionHeading eyebrow="ARMADOS PARA ENCAJAR" title="Mejor juntos." description="Packs curados para tus planes, tu espacio y tu manera de hacer las cosas." /><div className="bundle-grid">{bundles.map((bundle, index) => {
        const bundleItems = bundle.ids.map((id) => products.find((item) => item.id === id)).filter(Boolean);
        const baseTotal = bundleItems.reduce((sum, item) => sum + (item?.price ?? 0), 0);
        const bundleSaving = Math.round(baseTotal * .1);
        return <motion.article className={`bundle-card ${bundle.tone}`} key={bundle.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }}>
          <div className="bundle-card-image"><img src={`https://images.unsplash.com/${bundle.image}?auto=format&fit=crop&w=1000&q=85`} alt="" loading="lazy" /><span className="bundle-label"><Sparkles size={12} /> {bundle.label}</span><span className="bundle-count">{bundle.ids.length} piezas</span></div>
          <div className="bundle-card-body"><span className="eyebrow">KAVHO BUNDLE / 0{index + 1}</span><h3>{bundle.title}</h3><p>{bundle.subtitle}</p><div className="bundle-items">{bundleItems.map((item) => <span key={item?.id}>{item?.name}</span>)}</div><div className="bundle-price-line"><div><del>{formatPrice(baseTotal, currency)}</del><strong>Desde {formatPrice(baseTotal - bundleSaving, currency)}</strong></div><span>Ahorras {formatPrice(bundleSaving, currency)}</span></div><button className="button button-primary bundle-add-button" onClick={() => addBundle(bundle.ids)}>Armar mi bundle <ArrowRight size={15} /></button></div>
        </motion.article>;
      })}</div></section>

      <section className="refurbished-section"><div className="refurbished-copy"><span className="eyebrow"><PackageCheck size={14} /> KAVHO CERTIFIED / REACONDICIONADO</span><h2>Una segunda vida.<br /><em>La misma confianza.</em></h2><p>Equipos revisados punto por punto por nuestro equipo. Funcionan perfecto, cuestan menos y cuentan con 6 meses de garantía KAVHO.</p><ul><li><Check size={14} /> Revisión técnica completa</li><li><Check size={14} /> Batería y accesorios verificados</li><li><Check size={14} /> 6 meses de garantía local</li></ul><Link to={`/producto/${refurbed.slug}`} className="button button-dark">Ver equipo reacondicionado <ArrowRight size={15} /></Link></div><div className="refurbished-product"><span className="refurbished-grade">MUY BUEN ESTADO · GRADE A</span><img src={refurbed.image} alt="MacBook Air reacondicionado certificado" loading="lazy" /><div><span>{refurbed.brand} · revisado por KAVHO</span><strong>{refurbed.name} <small>Reacondicionado</small></strong><div className="refurbished-prices"><b>{formatPrice(refurbed.price, currency)}</b>{refurbed.oldPrice && <del>{formatPrice(refurbed.oldPrice, currency)}</del>}<span>−{formatPrice((refurbed.oldPrice ?? refurbed.price) - refurbed.price, currency)}</span></div></div><Link to={`/producto/${refurbed.slug}`} className="refurbished-add" aria-label="Ver equipo reacondicionado"><ArrowRight size={17} /></Link></div></section>

      <div className="offer-confidence"><span><Check size={16} /> Precio final, sin sorpresas</span><span><Check size={16} /> Garantía local</span><span><Check size={16} /> Envíos a todo el Perú</span></div>
    </section>
  </main>;
}
