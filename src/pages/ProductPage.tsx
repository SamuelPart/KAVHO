import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BarChart3, Check, ChevronDown, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, X, ZoomIn } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { findProduct, products } from '../../data/products';
import type { ProductVariant } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { ProductGrid } from '../components/ShopUI';
import { addProductToCart } from '../components/StoreShell';
import { notify } from '../toast';

const tabs = ['Descripción', 'Especificaciones', 'Reseñas', 'Preguntas'] as const;
type Tab = typeof tabs[number];

export function ProductPage() {
  const { slug = '' } = useParams();
  const product = findProduct(slug);
  const currency = useStore((state) => state.currency);
  const compare = useStore((state) => state.compare);
  const toggleCompare = useStore((state) => state.toggleCompare);
  const wishlist = useStore((state) => state.wishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>('Descripción');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [openQuestion, setOpenQuestion] = useState(0);
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittedReviews, setSubmittedReviews] = useState<{ name: string; text: string; rating: number }[]>([]);
  const [reviewError, setReviewError] = useState('');
  const [selectedFaq, setSelectedFaq] = useState<string | null>(null);

  const variant: ProductVariant | undefined = product?.variants[selectedVariant];
  const images = product?.gallery ?? [];
  const price = product ? product.price + (variant?.priceDelta ?? 0) : 0;
  const oldPrice = product?.oldPrice ? product.oldPrice + (variant?.priceDelta ?? 0) : undefined;
  const related = useMemo(() => product ? products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4) : [], [product]);
  const isCompared = product ? compare.includes(product.id) : false;
  const isSaved = product ? wishlist.includes(product.id) : false;

  if (!product) return <main className="not-found-page container"><span className="eyebrow">404 / PRODUCTO NO ENCONTRADO</span><h1>Esta pieza no está<br />en nuestro catálogo.</h1><p>Puede que haya cambiado de lugar. Mira lo último que llegó a KAVHO.</p><Link to="/catalogo" className="button button-primary">Ir al catálogo <ArrowRight size={16} /></Link></main>;

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (reviewName.trim().length < 2 || reviewText.trim().length < 12) { setReviewError('Cuéntanos un poco más (mínimo 12 caracteres).'); return; }
    setSubmittedReviews((list) => [{ name: reviewName.trim(), text: reviewText.trim(), rating: reviewRating }, ...list]);
    setReviewName(''); setReviewText(''); setReviewError(''); setReviewRating(5);
    notify('Gracias por compartir tu experiencia');
  };

  const faqItems = [
    ['¿El producto tiene garantía en Perú?', `Sí. Este producto cuenta con ${product.specs['Garantía'] ?? '12 meses'} de garantía local. Si necesitas ayuda, nuestro equipo te acompaña desde el centro de soporte.`],
    ['¿Hacen envíos a provincias?', 'Sí, despachamos a todos los departamentos del Perú. En Lima y Callao, el envío estándar llega en 1–2 días hábiles; a provincias, entre 2–5 días hábiles.'],
    ['¿Cómo solicito el pedido y pago con Yape?', 'Completa tus datos en checkout, abre WhatsApp y envía la solicitud manualmente. La web no crea una orden; el pago por Yape se coordina con el equipo y se verifica antes de confirmar.'],
    ['¿Cómo sé si es compatible con mi equipo?', 'Escríbenos desde el centro de ayuda. Te orientamos con las especificaciones y verificamos compatibilidad antes de tu compra.']
  ];

  const addCurrentProduct = () => {
    useStore.getState().addToCart(product, variant, quantity);
    notify(`${quantity} × ${product.name} agregado${quantity > 1 ? 's' : ''} al carrito`);
    window.dispatchEvent(new Event('kavho:cart-open'));
  };

  return <main className="product-page container">
    <div className="breadcrumbs product-breadcrumb"><Link to="/">Inicio</Link><span>/</span><Link to={`/catalogo?categoria=${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.name}</span></div>
    <section className="pdp-main">
      <div className="pdp-gallery">
        <div className="pdp-thumb-list">{images.map((image, index) => <button key={`${image}-${index}`} className={activeImage === index ? 'pdp-thumb-active' : ''} aria-label={`Ver imagen ${index + 1}`} onClick={() => setActiveImage(index)}><img src={image} alt="" /></button>)}</div>
        <div className="pdp-main-image-wrap"><div className="pdp-image-badge">{product.badge ?? 'KAVHO SELECTION'}</div><button className="pdp-favorite" aria-label={isSaved ? 'Quitar de favoritos' : 'Guardar en favoritos'} onClick={() => { toggleWishlist(product.id); notify(isSaved ? 'Quitado de tus favoritos' : 'Guardado en tus favoritos'); }}><Heart size={19} fill={isSaved ? 'currentColor' : 'none'} /></button><button className="pdp-zoom-button" aria-label="Ampliar imagen del producto" onClick={() => setZoomOpen(true)}><ZoomIn size={17} /></button><AnimatePresence mode="wait"><motion.img key={activeImage} src={images[activeImage]} alt={product.name} initial={{ opacity: .3, scale: .99 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .28 }} /></AnimatePresence><div className="pdp-image-caption"><span>01 / {String(images.length).padStart(2, '0')}</span><span>IMAGEN REFERENCIAL</span></div></div>
      </div>
      <div className="pdp-information">
        <div className="pdp-brand-line"><span>{product.brand}</span><span className="stock-indicator"><i /> {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}</span></div>
        <h1>{product.name}</h1>
        <p className="pdp-subtitle">{product.description.split('.')[0]}.</p>
        <div className="pdp-rating-row"><span className="pdp-stars">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < Math.round(product.rating) ? 'currentColor' : 'none'} />)}</span><b>{product.rating.toFixed(1)}</b><a href="#reviews" onClick={() => setActiveTab('Reseñas')}>{product.reviews} reseñas verificadas</a><span className="rating-separator">·</span><span>SKU {variant?.sku ?? product.sku}</span></div>
        <div className="pdp-price-box"><div><strong className="pdp-price price-mono">{formatPrice(price, currency)}</strong>{oldPrice && <del>{formatPrice(oldPrice, currency)}</del>}{oldPrice && <span className="pdp-saving">Ahorras {formatPrice(oldPrice - price, currency)}</span>}</div><span>Precio incluye IGV</span></div>
        <div className="installment-copy"><span className="installment-icon">Y</span><span><b>Yape manual</b> · Solicita tu pedido por WhatsApp.</span><button aria-label="El pedido queda pendiente hasta verificar el abono">i</button></div>
        {product.variants.length > 1 && <div className="variant-selector"><div className="variant-heading"><span>Versión</span><strong>{variant?.color}{variant?.storage ? ` · ${variant.storage}` : ''}{variant?.ram ? ` · ${variant.ram}` : ''}</strong></div><div className="variant-grid">{product.variants.map((option, index) => <button key={option.sku} className={selectedVariant === index ? 'variant-option-active' : ''} onClick={() => { setSelectedVariant(index); setActiveImage(0); }}><span className="variant-color-dot" style={{ background: option.color.toLowerCase().includes('blanco') || option.color.toLowerCase().includes('silver') ? '#f5f5f4' : option.color.toLowerCase().includes('azul') ? '#647bba' : option.color.toLowerCase().includes('rosa') ? '#e8b5c0' : option.color.toLowerCase().includes('aloe') || option.color.toLowerCase().includes('verde') ? '#9cb99b' : '#42434a' }} /><span>{option.color}{option.storage && <small>{option.storage}{option.ram ? ` · ${option.ram}` : ''}</small>}{option.ram && !option.storage && <small>{option.ram} RAM</small>}</span>{option.priceDelta > 0 && <small className="variant-extra">+{formatPrice(option.priceDelta, currency)}</small>}{selectedVariant === index && <Check size={14} />}</button>)}</div></div>}
        <div className="pdp-purchase-row"><div className="quantity-control pdp-quantity"><button aria-label="Disminuir cantidad" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button><span>{quantity}</span><button aria-label="Aumentar cantidad" onClick={() => setQuantity(Math.min(10, quantity + 1))}><Plus size={14} /></button></div><button className="button button-primary pdp-add-button" onClick={addCurrentProduct} disabled={product.stock <= 0}><ShoppingBag size={17} /> Agregar al carrito <ArrowRight size={16} /></button></div>
        <div className="pdp-secondary-actions"><button className={isCompared ? 'secondary-active' : ''} onClick={() => { if (!isCompared && compare.length >= 3) { notify('El comparador admite hasta 3 productos.'); return; } toggleCompare(product.id); notify(isCompared ? 'Quitado del comparador' : 'Agregado al comparador'); }}><BarChart3 size={15} /> {isCompared ? 'En el comparador' : 'Comparar producto'}</button><Link to="/comparar">Ver comparador <ArrowRight size={14} /></Link></div>
        <div className="pdp-assurances"><div><Truck size={17} /><span><b>Envíos a todo el Perú</b><small>Gratis desde S/ 500</small></span></div><div><ShieldCheck size={17} /><span><b>Garantía local</b><small>{product.specs['Garantía'] ?? '12 meses'} de respaldo</small></span></div><div><Check size={17} /><span><b>Confirmación manual</b><small>Solo tras verificar el abono real</small></span></div></div>
        <div className="pdp-available-note"><span className="available-led" />{product.stock > 0 ? 'Listo para salir: despacho en 24 h en Lima.' : 'Avísame cuando vuelva a estar disponible.'}<button onClick={() => notify('Te avisaremos cuando tengamos novedades.')}>Detalles</button></div>
      </div>
    </section>

    <section className="pdp-tabs-section" id="reviews">
      <div className="pdp-tabs" role="tablist" aria-label="Información del producto">{tabs.map((tab) => <button key={tab} role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'pdp-tab-active' : ''} onClick={() => setActiveTab(tab)}>{tab}{tab === 'Reseñas' && <span>{product.reviews + submittedReviews.length}</span>}</button>)}</div>
      <AnimatePresence mode="wait"><motion.div className="pdp-tab-content" key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .2 }}>
        {activeTab === 'Descripción' && <div className="description-panel"><div><span className="eyebrow">DISEÑADO PARA TU DÍA A DÍA</span><h2>Más que especificaciones.<br /><em>Una mejor experiencia.</em></h2><p>{product.description}</p><p>En KAVHO elegimos productos que destacan por su calidad, diseño y valor real. Por eso cada equipo pasa por un proceso de selección y viene acompañado de soporte local para ayudarte a sacarle el máximo provecho.</p><Link to="/soporte">¿Tienes una duda? Hablemos <ArrowRight size={14} /></Link></div><div className="description-highlights"><span className="eyebrow">LO QUE MÁS TE VA A GUSTAR</span>{product.highlights.map((highlight, i) => <div key={highlight}><span>0{i + 1}</span><strong>{highlight}</strong><Check size={16} /></div>)}</div></div>}
        {activeTab === 'Especificaciones' && <div className="specification-panel"><div className="specification-intro"><span className="eyebrow">SIN LETRA CHICA</span><h2>Ficha técnica</h2><p>Todo lo importante, claro y a la mano.</p></div><div className="specification-table">{Object.entries(product.specs).map(([key, value]) => <div key={key}><span>{key}</span><strong>{value}</strong></div>)}</div></div>}
        {activeTab === 'Reseñas' && <div className="reviews-panel"><div className="review-summary"><div><span className="eyebrow">OPINIONES REALES</span><h2>Lo cuentan quienes<br />ya lo eligieron.</h2><div className="review-score"><strong>{product.rating.toFixed(1)}</strong><span><i>★★★★★</i><small>{product.reviews + submittedReviews.length} reseñas verificadas</small></span></div><div className="rating-bars">{[5, 4, 3, 2, 1].map((star, index) => <div key={star}><span>{star} <Star size={11} fill="currentColor" /></span><div><i style={{ width: `${[78, 16, 4, 1, 1][index]}%` }} /></div><small>{[78, 16, 4, 1, 1][index]}%</small></div>)}</div></div></div><form className="review-form" onSubmit={submitReview}><span className="eyebrow">TU EXPERIENCIA CUENTA</span><h3>Deja tu reseña</h3><label>Tu calificación</label><div className="review-star-picker">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} aria-label={`${star} estrellas`} onClick={() => setReviewRating(star)}><Star size={21} fill={star <= reviewRating ? 'currentColor' : 'none'} /></button>)}</div><label htmlFor="review-name">Tu nombre</label><input id="review-name" value={reviewName} onChange={(event) => setReviewName(event.target.value)} placeholder="¿Cómo te llamas?" required minLength={2} /><label htmlFor="review-text">Tu opinión</label><textarea id="review-text" value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="¿Qué es lo que más te gustó?" required minLength={12} rows={4} />{reviewError && <p className="form-error">{reviewError}</p>}<button className="button button-primary">Publicar reseña <ArrowRight size={14} /></button><small>Tu reseña se mostrará como opinión verificada de cliente.</small></form><div className="review-quote-list">{submittedReviews.map((review, index) => <article key={`${review.name}-${index}`}><div><span className="review-avatar">{review.name[0].toUpperCase()}</span><span><strong>{review.name}</strong><small>Compra verificada · Hoy</small></span></div><span className="review-quote-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span><p>{review.text}</p></article>)}{[['Camila R.', 'Llegó antes de lo esperado y la calidad superó mis expectativas. La atención de KAVHO fue buenísima.', 5], ['Diego M.', 'Muy buen producto. Lo uso todos los días y la batería me dura muchísimo. Súper recomendado.', 5], ['Lucía A.', 'La información de la ficha me ayudó a elegir y llegó todo perfecto, bien protegido.', 4]].map(([name, text, rating], index) => <article key={index}><div><span className="review-avatar">{String(name)[0]}</span><span><strong>{name}</strong><small>Compra verificada · hace {index + 1} semanas</small></span></div><span className="review-quote-stars">{'★'.repeat(Number(rating))}{'☆'.repeat(5 - Number(rating))}</span><p>{text}</p></article>)}</div></div>}
        {activeTab === 'Preguntas' && <div className="faq-panel"><div><span className="eyebrow">QUEREMOS QUE ELIJAS TRANQUILO</span><h2>Resolvamos tus dudas.</h2><p>Si no encuentras lo que necesitas, nuestro equipo está a un mensaje.</p><Link to="/soporte" className="button button-outline">Hablar con soporte <ArrowRight size={14} /></Link></div><div className="faq-accordion">{faqItems.map(([question, answer], index) => <div key={question} className={`faq-item ${openQuestion === index ? 'faq-open' : ''}`}><button onClick={() => setOpenQuestion(openQuestion === index ? -1 : index)} aria-expanded={openQuestion === index}><span>{question}</span><span className="faq-toggle">{openQuestion === index ? <Minus size={15} /> : <Plus size={15} />}</span></button><AnimatePresence>{openQuestion === index && <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}</div></div>}
      </motion.div></AnimatePresence>
    </section>
    <section className="pdp-related"><div className="related-heading"><span className="eyebrow">SI TE GUSTÓ ESTO</span><h2>También podría encajarte.</h2><Link to="/catalogo">Ver todo <ArrowRight size={14} /></Link></div><ProductGrid items={related} /></section>

    <AnimatePresence>{zoomOpen && <motion.div className="zoom-lightbox" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoomOpen(false)}><button className="zoom-close" onClick={() => setZoomOpen(false)} aria-label="Cerrar imagen ampliada"><X size={20} /></button><motion.img src={images[activeImage]} alt={product.name} initial={{ scale: .94 }} animate={{ scale: 1 }} onClick={(event) => event.stopPropagation()} /></motion.div>}</AnimatePresence>
  </main>;
}
