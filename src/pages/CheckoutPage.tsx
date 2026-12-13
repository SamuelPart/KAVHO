import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Circle, Clock3, Copy, LockKeyhole, MapPin, MessageCircle, PackageCheck, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { formatPrice, useStore, type CheckoutDraft } from '../store';
import { notify } from '../toast';

const departments = ['Lima', 'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'];
const YAPE_NUMBER = '935466580';
const WHATSAPP_NUMBER = '51935466580';

export function CheckoutPage() {
  const cart = useStore((state) => state.cart);
  const coupon = useStore((state) => state.coupon);
  const checkoutDepartment = useStore((state) => state.checkoutDepartment);
  const setCheckoutDepartment = useStore((state) => state.setCheckoutDepartment);
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<CheckoutDraft>({ documentType: 'DNI', department: checkoutDepartment, delivery: 'standard', payment: 'yape' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const discount = coupon.toUpperCase() === 'KAVHO10' ? subtotal * .1 : 0;
  const region = values.department === 'Lima' || values.department === 'Callao';
  const options = useMemo(() => [
    ...(region ? [{ id: 'express', title: 'Express 24 h', caption: 'Mañana, antes de las 8:00 p. m.', fee: 24, icon: 'fast' }] : []),
    { id: 'standard', title: 'Estándar nacional', caption: region ? '1–2 días hábiles' : '2–5 días hábiles', fee: subtotal >= 500 ? 0 : region ? 15 : 28, icon: 'standard' },
    { id: 'pickup', title: 'Retiro en punto KAVHO', caption: 'Listo en 1 día hábil · sin costo', fee: 0, icon: 'pickup' }
  ], [region, subtotal]);
  const selectedDelivery = options.find((option) => option.id === values.delivery) ?? options[region ? 1 : 0];
  const shippingFee = selectedDelivery?.fee ?? 0;
  const total = subtotal - discount + shippingFee;
  const lineItems = cart.map((line) => ({ line, product: products.find((product) => product.id === line.productId) })).filter((row) => row.product);

  const patchValues = (patch: Partial<CheckoutDraft>) => {
    setValues((previous) => ({ ...previous, ...patch }));
  };

  const validateCustomer = () => {
    const next: Record<string, string> = {};
    if (!values.fullName?.trim() || values.fullName.trim().length < 3) next.fullName = 'Escribe tu nombre completo.';
    if (!values.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) next.email = 'Revisa el formato de tu correo.';
    if (!values.phone?.replace(/\D/g, '').match(/^9\d{8}$/)) next.phone = 'Ingresa un celular peruano de 9 dígitos.';
    const expectedDocumentLength = values.documentType === 'RUC' ? 11 : 8;
    if (values.documentNumber?.replace(/\D/g, '').length !== expectedDocumentLength) next.documentNumber = `${values.documentType ?? 'DNI'} debe tener ${expectedDocumentLength} dígitos.`;
    if (values.delivery !== 'pickup' && (!values.address?.trim() || values.address.trim().length < 5)) next.address = 'Indica una dirección válida.';
    if (!values.department) next.department = 'Selecciona un departamento.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const nextStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateCustomer()) return;
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const continueToReview = () => {
    if (!values.delivery) {
      setErrors({ delivery: 'Elige una opción de entrega.' });
      return;
    }
    if (values.delivery !== 'pickup' && (!values.address?.trim() || values.address.trim().length < 5)) {
      setErrors({ address: 'Indica una dirección para este envío.' });
      setStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrors({});
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappMessage = [
    'Hola KAVHO, quiero consultar y coordinar este pedido:',
    '',
    `Nombre: ${values.fullName?.trim() ?? ''}`,
    `Celular: +51 ${values.phone ?? ''}`,
    `Correo: ${values.email ?? ''}`,
    `${values.documentType ?? 'DNI'}: ${values.documentNumber ?? ''}`,
    `Entrega: ${values.delivery === 'pickup' ? 'Retiro en punto KAVHO' : 'Envío a domicilio'}`,
    ...(values.delivery === 'pickup' ? [] : [`Dirección: ${values.address?.trim() ?? ''}`]),
    ...(values.reference?.trim() ? [`Referencia: ${values.reference.trim()}`] : []),
    `Ubicación: ${values.department ?? ''}${values.province?.trim() ? `, ${values.province.trim()}` : ''}`,
    `Pago preferido: Yape al ${YAPE_NUMBER} (coordinar antes de pagar)`,
    '',
    'Productos:',
    ...lineItems.map(({ line, product }) => `- ${product?.name ?? 'Producto'} · ${line.variantLabel} × ${line.quantity}: ${formatPrice(line.unitPrice * line.quantity, 'PEN')}`),
    '',
    `Subtotal: ${formatPrice(subtotal, 'PEN')}`,
    ...(discount > 0 ? [`Descuento KAVHO10: −${formatPrice(discount, 'PEN')}`] : []),
    `Entrega (${selectedDelivery?.title ?? 'por coordinar'}): ${shippingFee ? formatPrice(shippingFee, 'PEN') : 'Gratis'}`,
    `Total estimado: ${formatPrice(total, 'PEN')}`,
    '',
    'Por favor, confirmen disponibilidad, entrega y total final antes de coordinar el pago.'
  ].join('\n');
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  if (!cart.length) return <main className="checkout-empty container"><span className="eyebrow">PEDIDO / TODO LISTO PARA EMPEZAR</span><h1>Tu próximo paso<br />está en el carrito.</h1><p>Primero elige algo que te haga la vida más fácil. Después podrás preparar la solicitud para WhatsApp.</p><Link to="/catalogo" className="button button-primary">Explorar la tienda <ArrowRight size={16} /></Link></main>;

  return <main className="checkout-page container">
    <div className="checkout-top"><Link to="/carrito" className="back-link"><ArrowLeft size={15} /> Volver al carrito</Link><Link to="/" className="checkout-logo"><span>K</span> KAVHO <small>PEDIDO POR WHATSAPP</small></Link><div className="checkout-encrypted"><LockKeyhole size={14} /> Datos no guardados</div></div>
    <div className="checkout-heading"><span className="eyebrow">KAVHO / SOLICITUD DE PEDIDO</span><h1>Cuéntanos qué necesitas.</h1><p>Completa los datos, revisa el detalle y envía tu solicitud a KAVHO por WhatsApp.</p></div>
    <div className="checkout-progress">{[{ id: 1, name: 'Tus datos' }, { id: 2, name: 'Entrega' }, { id: 3, name: 'WhatsApp' }].map((item, index) => <div className={`checkout-progress-step ${step === item.id ? 'step-current' : step > item.id ? 'step-complete' : ''}`} key={item.id}><span>{step > item.id ? <Check size={14} /> : `0${item.id}`}</span><div><small>PASO 0{item.id}</small><strong>{item.name}</strong></div>{index < 2 && <i />}</div>)}</div>
    <div className="checkout-grid"><div className="checkout-form-column">
      {step === 1 && <motion.form className="checkout-step-card" onSubmit={nextStep} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><span>01</span></span><div><span className="eyebrow">PASO 1 DE 3</span><h2>Datos para preparar tu pedido.</h2><p>Solo se incluirán en el mensaje si decides abrir y enviar WhatsApp.</p></div></div>
        <div className="checkout-form-grid">
          <div className="form-field form-field-full"><label htmlFor="checkout-name">Nombre completo</label><input id="checkout-name" autoComplete="name" value={values.fullName ?? ''} onChange={(event) => patchValues({ fullName: event.target.value })} placeholder="Como aparece en tu documento" />{errors.fullName && <small className="field-error">{errors.fullName}</small>}</div>
          <div className="form-field"><label htmlFor="checkout-email">Correo electrónico</label><input id="checkout-email" type="email" autoComplete="email" value={values.email ?? ''} onChange={(event) => patchValues({ email: event.target.value })} placeholder="tucorreo@ejemplo.com" />{errors.email && <small className="field-error">{errors.email}</small>}</div>
          <div className="form-field"><label htmlFor="checkout-phone">Celular</label><div className="input-prefix"><span>+51</span><input id="checkout-phone" type="tel" autoComplete="tel" value={values.phone ?? ''} onChange={(event) => patchValues({ phone: event.target.value.replace(/\D/g, '').slice(0, 9) })} placeholder="987 654 321" /></div>{errors.phone && <small className="field-error">{errors.phone}</small>}</div>
          <div className="form-field form-field-full"><label>Necesito comprobante para</label><div className="document-type-toggle"><button type="button" className={values.documentType === 'DNI' ? 'doc-selected' : ''} onClick={() => patchValues({ documentType: 'DNI', documentNumber: '' })}><span>{values.documentType === 'DNI' ? <Check size={13} /> : <Circle size={13} />}</span> Boleta · DNI</button><button type="button" className={values.documentType === 'RUC' ? 'doc-selected' : ''} onClick={() => patchValues({ documentType: 'RUC', documentNumber: '' })}><span>{values.documentType === 'RUC' ? <Check size={13} /> : <Circle size={13} />}</span> Factura · RUC</button></div></div>
          <div className="form-field form-field-full"><label htmlFor="checkout-document">{values.documentType ?? 'DNI'} {values.documentType === 'RUC' ? 'de la empresa' : 'del comprador'}</label><input id="checkout-document" inputMode="numeric" maxLength={values.documentType === 'RUC' ? 11 : 8} value={values.documentNumber ?? ''} onChange={(event) => patchValues({ documentNumber: event.target.value.replace(/\D/g, '') })} placeholder={values.documentType === 'RUC' ? '11 dígitos' : '8 dígitos'} />{errors.documentNumber && <small className="field-error">{errors.documentNumber}</small>}</div>
          <div className="form-field"><label htmlFor="checkout-department">Departamento</label><div className="select-field"><select id="checkout-department" value={values.department ?? 'Lima'} onChange={(event) => { const department = event.target.value; patchValues({ department, delivery: 'standard' }); setCheckoutDepartment(department); }}><option value="">Selecciona tu departamento</option>{departments.map((department) => <option key={department}>{department}</option>)}</select><ChevronDown size={15} /></div>{errors.department && <small className="field-error">{errors.department}</small>}</div>
          <div className="form-field"><label htmlFor="checkout-province">Provincia</label><input id="checkout-province" value={values.province ?? ''} onChange={(event) => patchValues({ province: event.target.value })} placeholder="Ej. Trujillo" /></div>
          <div className="form-field form-field-full"><label>¿Cómo prefieres recibirlo?</label><div className="delivery-preference"><button type="button" className={values.delivery === 'pickup' ? '' : 'delivery-preference-active'} onClick={() => patchValues({ delivery: 'standard' })}><Truck size={15} /><span>Envío a domicilio<small>Lo llevamos a la dirección que indiques.</small></span></button><button type="button" className={values.delivery === 'pickup' ? 'delivery-preference-active' : ''} onClick={() => patchValues({ delivery: 'pickup', address: '' })}><MapPin size={15} /><span>Retiro en punto<small>La ubicación se coordina por WhatsApp.</small></span></button></div></div>
          {values.delivery === 'pickup' ? <div className="form-field form-field-full pickup-address-note"><MapPin size={15} /><span><strong>Retiro en punto KAVHO</strong><small>Coordinaremos la ubicación al responder tu solicitud por WhatsApp.</small></span></div> : <><div className="form-field form-field-full"><label htmlFor="checkout-address">Dirección de entrega</label><input id="checkout-address" autoComplete="street-address" value={values.address ?? ''} onChange={(event) => patchValues({ address: event.target.value })} placeholder="Av. / Jr. / Calle, número, distrito" />{errors.address && <small className="field-error">{errors.address}</small>}</div><div className="form-field form-field-full"><label htmlFor="checkout-reference">Referencia <small>opcional</small></label><input id="checkout-reference" value={values.reference ?? ''} onChange={(event) => patchValues({ reference: event.target.value })} placeholder="Piso, departamento, punto de referencia" /></div></>}
        </div>
        <div className="checkout-form-footer"><span><ShieldCheck size={15} /> Los datos no se guardan en la web.</span><button type="submit" className="button button-primary">Continuar a la entrega <ArrowRight size={16} /></button></div>
      </motion.form>}

      {step === 2 && <motion.div className="checkout-step-card" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><Truck size={17} /></span><div><span className="eyebrow">PASO 2 DE 3</span><h2>Elige cómo llega.</h2><p>Opciones para {values.department}{values.province ? `, ${values.province}` : ''}. Fechas estimadas en días hábiles.</p></div></div>
        <div className="shipping-options">{options.map((option) => <label key={option.id} className={`shipping-option ${values.delivery === option.id ? 'shipping-option-selected' : ''}`}><input type="radio" name="delivery" checked={values.delivery === option.id} onChange={() => { patchValues({ delivery: option.id }); setErrors({}); }} /><span className="radio-custom" /> <span className="shipping-option-icon">{option.icon === 'fast' ? <ZapIcon /> : option.icon === 'pickup' ? <MapPin size={17} /> : <Truck size={17} />}</span><span className="shipping-option-copy"><strong>{option.title}</strong><small>{option.caption}</small></span><span className="shipping-option-price">{option.fee === 0 ? <em>Gratis</em> : formatPrice(option.fee, 'PEN')}</span></label>)}</div>
        {errors.delivery && <small className="field-error">{errors.delivery}</small>}
        <div className="pickup-note"><MapPin size={16} /><div><strong>Retiro en punto KAVHO</strong><span>La ubicación se coordina por WhatsApp después de recibir tu solicitud.</span></div></div>
        <div className="checkout-form-footer"><button type="button" className="button button-quiet" onClick={() => setStep(1)}><ArrowLeft size={15} /> Volver</button><button type="button" className="button button-primary" onClick={continueToReview}>Revisar solicitud <ArrowRight size={16} /></button></div>
      </motion.div>}

      {step === 3 && <motion.div className="checkout-step-card" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><MessageCircle size={17} /></span><div><span className="eyebrow">PASO 3 DE 3</span><h2>Revisa y envía por WhatsApp.</h2><p>La web solo prepara el detalle. El pedido se solicita cuando tú envías el mensaje.</p></div></div>
        <div className="manual-yape-panel">
          <div className="manual-yape-header"><span className="manual-yape-icon">Y</span><div><span className="eyebrow">PAGO MANUAL / YAPE</span><h3>Coordina tu pago por Yape</h3><p>No hay pasarela de pago en la web. Coordina la disponibilidad, entrega y pago con KAVHO por WhatsApp antes de enviar dinero.</p></div></div>
          <div className="manual-yape-details"><div className="manual-yape-recipient"><span>WhatsApp / Yape</span><strong>+51 {YAPE_NUMBER.slice(0, 3)} {YAPE_NUMBER.slice(3, 6)} {YAPE_NUMBER.slice(6)}</strong><button type="button" className="copy-yape-button" onClick={async () => { try { await navigator.clipboard.writeText(YAPE_NUMBER); notify('Número copiado'); } catch { notify(YAPE_NUMBER); } }}><Copy size={14} /> Copiar número</button></div><div className="manual-yape-amount"><span>Total estimado</span><strong>{formatPrice(total, 'PEN')}</strong></div></div>
          <ol className="manual-yape-steps"><li>Revisa los productos, datos de entrega y total estimado.</li><li>Pulsa el botón; WhatsApp abrirá un mensaje para que lo revises y envíes.</li><li>Espera la respuesta de KAVHO para coordinar disponibilidad y pago por Yape.</li></ol>
          <div className="manual-yape-note"><ShieldCheck size={16} /><span>El mensaje incluirá tus datos y el detalle del pedido. Abrir WhatsApp no lo envía ni crea una orden: revísalo y pulsa Enviar manualmente.</span></div>
          <div className="manual-yape-deadline"><Clock3 size={15} /><span>La web no crea ni expira órdenes. El plazo de 24 horas y los avisos por correo requieren gestión manual fuera de este flujo.</span></div>
        </div>
        <div className="checkout-form-footer payment-footer"><button type="button" className="button button-quiet" onClick={() => setStep(2)}><ArrowLeft size={15} /> Volver</button><a className="button button-primary pay-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> Abrir WhatsApp <ArrowRight size={16} /></a></div>
        <div className="payment-final-note"><ShieldCheck size={15} /> Revisa el texto y pulsa Enviar en WhatsApp; la web no confirma ni registra el pedido.</div>
      </motion.div>}
      <div className="checkout-help"><span>¿Necesitas una mano?</span><Link to="/soporte">Hablemos con soporte <ArrowRight size={14} /></Link></div>
    </div>
    <aside className="checkout-summary"><div className="checkout-summary-heading"><div><span className="eyebrow">DETALLE</span><h2>Tu solicitud.</h2></div><span className="checkout-summary-count">{cart.reduce((sum, line) => sum + line.quantity, 0)}</span></div><div className="checkout-summary-items">{lineItems.map(({ line, product }) => product && <div key={`${line.productId}-${line.variantSku}`} className="checkout-summary-item"><div className="checkout-summary-thumb"><img src={product.image} alt="" /><span>{line.quantity}</span></div><div><strong>{product.name}</strong><small>{line.variantLabel}</small></div><b>{formatPrice(line.unitPrice * line.quantity, 'PEN')}</b></div>)}</div><div className="checkout-summary-lines"><div><span>Subtotal</span><strong>{formatPrice(subtotal, 'PEN')}</strong></div>{discount > 0 && <div className="summary-discount"><span>Cupón KAVHO10</span><strong>−{formatPrice(discount, 'PEN')}</strong></div>}<div><span>Entrega {selectedDelivery && <small>· {selectedDelivery.title}</small>}</span><strong>{shippingFee ? formatPrice(shippingFee, 'PEN') : <em className="free-shipping">Gratis</em>}</strong></div></div><div className="checkout-total"><span>Total estimado · PEN</span><strong>{formatPrice(total, 'PEN')}</strong></div><div className="checkout-destination"><MapPin size={15} /><span>{values.fullName ? `Para ${values.fullName}` : 'Completa tus datos'}<small>{values.department ? `${values.department}${values.province ? `, ${values.province}` : ''}` : 'Perú'} · {selectedDelivery?.title ?? 'Entrega por elegir'}</small></span></div><div className="checkout-trust"><div><MessageCircle size={15} /><span>Solicitud por WhatsApp</span></div><div><Smartphone size={15} /><span>Pago Yape coordinado</span></div><div><ShieldCheck size={15} /><span>Verificación manual</span></div></div><div className="checkout-sandbox-note">La web no crea ni guarda la orden. WhatsApp recibirá el detalle cuando tú envíes el mensaje.</div></aside></div>
    <div className="checkout-footer"><span>© KAVHO Perú</span><span>Privacidad · Términos · Ayuda</span><span><MessageCircle size={12} /> Pedido por WhatsApp</span></div>
  </main>;
}

function ZapIcon() { return <span className="express-zap">⚡</span>; }
