import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Gift, MapPin, Minus, Plus, ShieldCheck, Tag, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { PageIntro, ProductCard, SectionHeading } from '../components/ShopUI';
import { notify } from '../toast';

const departments = ['Lima', 'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'];

export function CartPage() {
  const cart = useStore((state) => state.cart);
  const updateQuantity = useStore((state) => state.updateQuantity);
  const removeFromCart = useStore((state) => state.removeFromCart);
  const coupon = useStore((state) => state.coupon);
  const setCoupon = useStore((state) => state.setCoupon);
  const currency = useStore((state) => state.currency);
  const checkoutDraft = useStore((state) => state.checkoutDraft);
  const updateCheckoutDraft = useStore((state) => state.updateCheckoutDraft);
  const [couponEntry, setCouponEntry] = useState(coupon);
  const [couponMessage, setCouponMessage] = useState('');
  const [department, setDepartment] = useState(checkoutDraft.department ?? 'Lima');
  const cartLines = useMemo(() => cart.map((line) => ({ line, product: products.find((product) => product.id === line.productId) })).filter((row): row is { line: typeof cart[number]; product: (typeof products)[number] } => Boolean(row.product)), [cart]);
  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const discount = coupon.toUpperCase() === 'KAVHO10' ? subtotal * .1 : 0;
  const shipping = department === 'Lima' || department === 'Callao' ? (subtotal >= 500 ? 0 : 15) : (subtotal >= 500 ? 0 : 28);
  const total = subtotal - discount + shipping;

  const applyCoupon = () => {
    if (couponEntry.trim().toUpperCase() === 'KAVHO10') {
      setCoupon('KAVHO10'); setCouponMessage('¡Listo! Aplicamos 10% de descuento a tu compra.'); notify('Cupón KAVHO10 aplicado');
    } else {
      setCoupon(''); setCouponMessage('Ese código no está activo. Revisa que esté escrito correctamente.');
    }
  };

  return <main>
    <PageIntro eyebrow="KAVHO / TU SELECCIÓN" title="Cada buen plan empieza aquí." description="Revisa tu pedido, ajusta los detalles y nosotros nos encargamos del resto." breadcrumb="Carrito" />
    <section className="cart-page container">
      {cart.length ? <>
        <div className="cart-page-top"><Link to="/catalogo" className="back-link"><ArrowLeft size={15} /> Seguir explorando</Link><span><ShieldCheck size={15} /> Compra protegida y segura</span></div>
        <div className="cart-layout"><div className="cart-main-column">
          <div className="cart-items-card"><div className="cart-items-header"><div><h2>Tu carrito <span>({cart.reduce((n, item) => n + item.quantity, 0)})</span></h2><p>Tu selección te está esperando.</p></div><span className="cart-stock-note"><i /> Disponibilidad confirmada</span></div>
            {cartLines.map(({ line, product }) => <div className="cart-page-line" key={`${line.productId}-${line.variantSku}`}>
              <Link to={`/producto/${product.slug}`} className="cart-line-image"><img src={product.image} alt={product.name} /></Link>
              <div className="cart-line-detail"><span className="cart-brand">{product.brand} · {product.category}</span><Link to={`/producto/${product.slug}`} className="cart-line-name">{product.name}</Link><span className="cart-variant">{line.variantLabel}</span><span className="cart-sku">SKU {line.variantSku}</span><span className="cart-delivery"><Truck size={14} /> {department === 'Lima' || department === 'Callao' ? 'Entrega estimada: 1–2 días hábiles' : 'Entrega estimada: 2–5 días hábiles'}</span></div>
              <div className="cart-line-actions"><strong className="price-mono">{formatPrice(line.unitPrice * line.quantity, currency)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice * line.quantity, currency)}</del>}<div className="quantity-control"><button aria-label="Disminuir cantidad" onClick={() => updateQuantity(line.productId, line.variantSku, line.quantity - 1)}><Minus size={13} /></button><span>{line.quantity}</span><button aria-label="Aumentar cantidad" onClick={() => updateQuantity(line.productId, line.variantSku, line.quantity + 1)}><Plus size={13} /></button></div><button className="remove-cart-item" onClick={() => { removeFromCart(line.productId, line.variantSku); notify('Producto quitado del carrito'); }}><Trash2 size={13} /> Quitar</button></div>
            </div>)}
          </div>
          <div className="cart-shipping-card"><div className="shipping-icon"><MapPin size={17} /></div><div className="shipping-copy"><strong>¿A dónde lo enviamos?</strong><small>Calcula una estimación de envío para tu departamento.</small></div><label className="sr-only" htmlFor="cart-department">Departamento</label><div className="shipping-select-wrap"><select id="cart-department" value={department} onChange={(event) => { const nextDepartment = event.target.value; setDepartment(nextDepartment); updateCheckoutDraft({ department: nextDepartment }); }}>{departments.map((dep) => <option key={dep}>{dep}</option>)}</select><ChevronDown size={14} /></div></div>
          <div className="coupon-card"><div className="coupon-icon"><Tag size={17} /></div><div className="coupon-copy"><strong>¿Tienes un código?</strong><small>Hay un pequeño extra esperándote.</small></div><div className="coupon-form"><input aria-label="Código promocional" placeholder="Escribe tu código" value={couponEntry} onChange={(event) => setCouponEntry(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') applyCoupon(); }} /><button onClick={applyCoupon}>Aplicar</button></div>{couponMessage && <p className={`coupon-message ${coupon ? 'coupon-success' : 'coupon-error'}`}>{coupon ? <Check size={13} /> : null}{couponMessage}</p>}</div>
        </div>
        <aside className="order-summary-card"><span className="eyebrow">RESUMEN DEL PEDIDO</span><h2>Un paso más.</h2><div className="summary-lines"><div><span>Subtotal ({cart.reduce((n, item) => n + item.quantity, 0)} productos)</span><strong>{formatPrice(subtotal, currency)}</strong></div>{discount > 0 && <div className="summary-discount"><span>Cupón KAVHO10 <small>−10%</small></span><strong>−{formatPrice(discount, currency)}</strong></div>}<div><span>Envío a {department}</span><strong>{shipping === 0 ? <em className="free-shipping">Gratis</em> : formatPrice(shipping, currency)}</strong></div></div><div className="summary-total"><span>Total estimado</span><strong>{formatPrice(total, currency)}</strong></div><small className="tax-note">Impuestos incluidos en los precios.</small><Link to="/checkout" className="button button-primary button-full">Continuar al checkout <ArrowRight size={17} /></Link><div className="summary-payment"><span>Yape</span><span>Plin</span><span>VISA</span><span>MC</span></div><div className="summary-security"><ShieldCheck size={15} /> Tus datos están protegidos</div><div className="shipping-progress"><div><Gift size={14} />{subtotal >= 500 ? '¡Desbloqueaste envío gratis!' : `Agrega ${formatPrice(500 - subtotal, currency)} para envío gratis`}</div><div className="progress-track"><span style={{ width: `${Math.min(100, (subtotal / 500) * 100)}%` }} /></div></div></aside></div>
        <section className="cart-cross-sell"><SectionHeading eyebrow="COMBINA CON LO QUE YA ELEGISTE" title="Un par de buenos complementos." description="Pequeños extras, gran diferencia." /><div className="cart-reco-grid">{products.filter((product) => !cart.some((line) => line.productId === product.id)).slice(0, 3).map((product, index) => <ProductCard product={product} key={product.id} index={index} />)}</div></section>
      </> : <div className="cart-empty-page"><div className="cart-empty-visual"><div className="empty-bag"><ArrowRight size={24} /></div><span className="empty-spark empty-spark-one">✳</span><span className="empty-spark empty-spark-two">✦</span></div><span className="eyebrow">TODAVÍA HAY MUCHO POR DESCUBRIR</span><h2>Tu carrito está en<br /><em>modo pausa.</em></h2><p>Explora sin apuro. Cuando encuentres algo que te guste, aquí lo guardamos.</p><Link to="/catalogo" className="button button-primary">Ir al catálogo <ArrowRight size={16} /></Link><div className="empty-page-perks"><span><ShieldCheck size={15} /> Garantía local</span><span><Truck size={15} /> Envíos a todo el Perú</span><span><Gift size={15} /> Ofertas cada semana</span></div></div>}
    </section>
  </main>;
}
