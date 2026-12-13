import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, Check, CheckCircle2, ChevronDown, Circle, Clock3, CreditCard, LockKeyhole, MapPin, PackageCheck, ShieldCheck, Smartphone, Truck, WalletCards } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useNavigate } from 'react-router-dom';
import { products } from '../../data/products';
import { formatPrice, useStore, type CheckoutDraft, type OrderRecord } from '../store';
import { notify } from '../toast';

const departments = ['Lima', 'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'];
const luhnValid = (input: string) => {
  const digits = input.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit; double = !double;
  }
  return sum % 10 === 0;
};
const formatCardNumber = (value: string) => value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();

type PaymentMethod = 'card' | 'yape' | 'plin' | 'transfer';
const paymentNames: Record<PaymentMethod, string> = { card: 'Tarjeta de crédito/débito', yape: 'Yape', plin: 'Plin', transfer: 'Transferencia bancaria' };

export function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useStore((state) => state.cart);
  const currency = useStore((state) => state.currency);
  const coupon = useStore((state) => state.coupon);
  const checkoutDraft = useStore((state) => state.checkoutDraft);
  const updateCheckoutDraft = useStore((state) => state.updateCheckoutDraft);
  const completeOrder = useStore((state) => state.completeOrder);
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>((checkoutDraft.payment as PaymentMethod) ?? 'card');
  const [values, setValues] = useState<CheckoutDraft>({ documentType: 'DNI', department: 'Lima', delivery: 'standard', ...checkoutDraft });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [cardFlipped, setCardFlipped] = useState(false);
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const [qrSeconds, setQrSeconds] = useState(5 * 60);
  const [processing, setProcessing] = useState(false);

  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const discount = coupon.toUpperCase() === 'KAVHO10' ? subtotal * .1 : 0;
  const region = values.department === 'Lima' || values.department === 'Callao';
  const options = useMemo(() => [
    ...(region ? [{ id: 'express', title: 'Express 24 h', caption: 'Mañana, antes de las 8:00 p. m.', fee: 24, icon: 'fast' }] : []),
    { id: 'standard', title: 'Estándar nacional', caption: region ? '1–2 días hábiles' : '2–5 días hábiles', fee: subtotal >= 500 ? 0 : region ? 15 : 28, icon: 'standard' },
    { id: 'pickup', title: 'Retiro en punto KAVHO', caption: 'Listo en 1 día hábil · sin costo', fee: 0, icon: 'pickup' }
  ], [region, subtotal]);
  const selectedDelivery = options.find((option) => option.id === values.delivery) ?? options[region ? 1 : 0];
  const total = subtotal - discount + (selectedDelivery?.fee ?? 0);
  const lineItems = cart.map((line) => ({ line, product: products.find((product) => product.id === line.productId) })).filter((row) => row.product);

  useEffect(() => {
    if (step === 3 && (paymentMethod === 'yape' || paymentMethod === 'plin')) {
      setQrSeconds(5 * 60);
      const interval = window.setInterval(() => setQrSeconds((value) => Math.max(0, value - 1)), 1000);
      return () => window.clearInterval(interval);
    }
  }, [step, paymentMethod]);

  const patchValues = (patch: Partial<CheckoutDraft>) => {
    setValues((prev) => ({ ...prev, ...patch }));
    updateCheckoutDraft(patch);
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

  const nextStep = (event: FormEvent) => {
    event.preventDefault();
    if (step === 1 && !validateCustomer()) return;
    if (step === 2 && !values.delivery) { setErrors({ delivery: 'Elige una opción de envío.' }); return; }
    setErrors({});
    setStep((current) => Math.min(3, current + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validatePayment = () => {
    const next: Record<string, string> = {};
    if (paymentMethod === 'card') {
      if (!luhnValid(card.number)) next.cardNumber = 'Revisa el número de tarjeta.';
      if (card.name.trim().length < 3) next.cardName = 'Escribe el nombre tal como aparece en la tarjeta.';
      const [month, year] = card.expiry.split('/');
      if (!month || !year || Number(month) < 1 || Number(month) > 12 || year.length !== 2) next.cardExpiry = 'Usa el formato MM/AA.';
      else {
        const expiryDate = new Date(2000 + Number(year), Number(month));
        if (expiryDate <= new Date()) next.cardExpiry = 'Esta tarjeta está vencida.';
      }
      if (!/^\d{3,4}$/.test(card.cvv)) next.cardCvv = 'CVV de 3 o 4 dígitos.';
    }
    if ((paymentMethod === 'yape' || paymentMethod === 'plin') && qrSeconds <= 0) next.qr = 'El código venció. Genera uno nuevo para continuar.';
    if (paymentMethod === 'transfer' && !transferConfirmed) next.transfer = 'Confirma que realizaste la transferencia para continuar.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const pay = async () => {
    if (!validatePayment() || processing) return;
    setProcessing(true);
    await new Promise((resolve) => window.setTimeout(resolve, 850));
    const code = `KVH-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const record: OrderRecord = {
      code,
      date: new Intl.DateTimeFormat('es-PE', { dateStyle: 'long' }).format(new Date()),
      total,
      subtotal,
      discount,
      shippingFee: selectedDelivery?.fee ?? 0,
      status: 'Pedido confirmado',
      items: cart.map((line) => ({ ...line })),
      customer: { ...values, payment: paymentNames[paymentMethod] },
      paymentMethod: paymentNames[paymentMethod]
    };
    completeOrder(record);
    notify('Pago simulado correctamente · pedido confirmado');
    navigate('/checkout/confirmacion');
  };

  const refreshQr = () => { setQrSeconds(5 * 60); setErrors({}); };
  const formatClock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  if (!cart.length) return <main className="checkout-empty container"><span className="eyebrow">CHECKOUT / TODO LISTO PARA EMPEZAR</span><h1>Tu próximo paso<br />está en el carrito.</h1><p>Primero elige algo que te haga la vida más fácil. Después nos encargamos del resto.</p><Link to="/catalogo" className="button button-primary">Explorar la tienda <ArrowRight size={16} /></Link></main>;

  return <main className="checkout-page container">
    <div className="checkout-top"><Link to="/carrito" className="back-link"><ArrowLeft size={15} /> Volver al carrito</Link><Link to="/" className="checkout-logo"><span>K</span> KAVHO <small>CHECKOUT SEGURO</small></Link><div className="checkout-encrypted"><LockKeyhole size={14} /> Conexión cifrada</div></div>
    <div className="checkout-heading"><span className="eyebrow">KAVHO / PAGO SEGURO</span><h1>Ya casi es tuyo.</h1><p>Unos datos más y la próxima buena idea llega a tu puerta.</p></div>
    <div className="checkout-progress">{[{ id: 1, name: 'Tus datos' }, { id: 2, name: 'Envío' }, { id: 3, name: 'Pago' }].map((item, index) => <div className={`checkout-progress-step ${step === item.id ? 'step-current' : step > item.id ? 'step-complete' : ''}`} key={item.id}><span>{step > item.id ? <Check size={14} /> : `0${item.id}`}</span><div><small>PASO 0{item.id}</small><strong>{item.name}</strong></div>{index < 2 && <i />}</div>)}</div>
    <div className="checkout-grid"><div className="checkout-form-column">
      {step === 1 && <motion.form className="checkout-step-card" onSubmit={nextStep} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><span>01</span></span><div><span className="eyebrow">PASO 1 DE 3</span><h2>¿A quién se lo enviamos?</h2><p>Tus datos nos ayudan a preparar el pedido y mantenerte al tanto.</p></div></div>
        <div className="checkout-form-grid"><div className="form-field form-field-full"><label htmlFor="checkout-name">Nombre completo</label><input id="checkout-name" autoComplete="name" value={values.fullName ?? ''} onChange={(event) => patchValues({ fullName: event.target.value })} placeholder="Como aparece en tu documento" />{errors.fullName && <small className="field-error">{errors.fullName}</small>}</div><div className="form-field"><label htmlFor="checkout-email">Correo electrónico</label><input id="checkout-email" type="email" autoComplete="email" value={values.email ?? ''} onChange={(event) => patchValues({ email: event.target.value })} placeholder="tucorreo@ejemplo.com" />{errors.email && <small className="field-error">{errors.email}</small>}</div><div className="form-field"><label htmlFor="checkout-phone">Celular</label><div className="input-prefix"><span>+51</span><input id="checkout-phone" type="tel" autoComplete="tel" value={values.phone ?? ''} onChange={(event) => patchValues({ phone: event.target.value.replace(/\D/g, '').slice(0, 9) })} placeholder="987 654 321" /></div>{errors.phone && <small className="field-error">{errors.phone}</small>}</div>
          <div className="form-field form-field-full"><label>Necesito comprobante para</label><div className="document-type-toggle"><button type="button" className={values.documentType === 'DNI' ? 'doc-selected' : ''} onClick={() => patchValues({ documentType: 'DNI', documentNumber: '' })}><span>{values.documentType === 'DNI' ? <Check size={13} /> : <Circle size={13} />}</span> Boleta · DNI</button><button type="button" className={values.documentType === 'RUC' ? 'doc-selected' : ''} onClick={() => patchValues({ documentType: 'RUC', documentNumber: '' })}><span>{values.documentType === 'RUC' ? <Check size={13} /> : <Circle size={13} />}</span> Factura · RUC</button></div></div>
          <div className="form-field form-field-full"><label htmlFor="checkout-document">{values.documentType ?? 'DNI'} {values.documentType === 'RUC' ? 'de la empresa' : 'del comprador'}</label><input id="checkout-document" inputMode="numeric" maxLength={values.documentType === 'RUC' ? 11 : 8} value={values.documentNumber ?? ''} onChange={(event) => patchValues({ documentNumber: event.target.value.replace(/\D/g, '') })} placeholder={values.documentType === 'RUC' ? '11 dígitos' : '8 dígitos'} />{errors.documentNumber && <small className="field-error">{errors.documentNumber}</small>}</div>
          <div className="form-field"><label htmlFor="checkout-department">Departamento</label><div className="select-field"><select id="checkout-department" value={values.department ?? 'Lima'} onChange={(event) => { patchValues({ department: event.target.value, delivery: 'standard' }); }}><option value="">Selecciona tu departamento</option>{departments.map((dep) => <option key={dep}>{dep}</option>)}</select><ChevronDown size={15} /></div>{errors.department && <small className="field-error">{errors.department}</small>}</div><div className="form-field"><label htmlFor="checkout-province">Provincia</label><input id="checkout-province" value={values.province ?? ''} onChange={(event) => patchValues({ province: event.target.value })} placeholder="Ej. Trujillo" /></div>
          <div className="form-field form-field-full"><label>¿Cómo prefieres recibirlo?</label><div className="delivery-preference"><button type="button" className={values.delivery === 'pickup' ? '' : 'delivery-preference-active'} onClick={() => patchValues({ delivery: 'standard' })}><Truck size={15} /><span>Envío a domicilio<small>Lo llevamos a la dirección que indiques.</small></span></button><button type="button" className={values.delivery === 'pickup' ? 'delivery-preference-active' : ''} onClick={() => patchValues({ delivery: 'pickup', address: '' })}><MapPin size={15} /><span>Retiro en punto<small>Recógelo en nuestro punto KAVHO.</small></span></button></div></div>
          {values.delivery === 'pickup' ? <div className="form-field form-field-full pickup-address-note"><MapPin size={15} /><span><strong>Retiro en punto KAVHO</strong><small>Te enviaremos la ubicación exacta después de confirmar el pedido.</small></span></div> : <><div className="form-field form-field-full"><label htmlFor="checkout-address">Dirección de entrega</label><input id="checkout-address" autoComplete="street-address" value={values.address ?? ''} onChange={(event) => patchValues({ address: event.target.value })} placeholder="Av. / Jr. / Calle, número, distrito" />{errors.address && <small className="field-error">{errors.address}</small>}</div><div className="form-field form-field-full"><label htmlFor="checkout-reference">Referencia <small>opcional</small></label><input id="checkout-reference" placeholder="Piso, departamento, punto de referencia" /></div></>}
        </div>
        <div className="checkout-form-footer"><span><ShieldCheck size={15} /> Tu información está protegida.</span><button className="button button-primary">Continuar al envío <ArrowRight size={16} /></button></div>
      </motion.form>}

      {step === 2 && <motion.div className="checkout-step-card" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><Truck size={17} /></span><div><span className="eyebrow">PASO 2 DE 3</span><h2>Elige cómo llega.</h2><p>Opciones para {values.department}{values.province ? `, ${values.province}` : ''}. Fechas estimadas en días hábiles.</p></div></div>
        <div className="shipping-options">{options.map((option) => <label key={option.id} className={`shipping-option ${values.delivery === option.id ? 'shipping-option-selected' : ''}`}><input type="radio" name="delivery" checked={values.delivery === option.id} onChange={() => { patchValues({ delivery: option.id }); setErrors({}); }} /><span className="radio-custom" /> <span className="shipping-option-icon">{option.icon === 'fast' ? <ZapIcon /> : option.icon === 'pickup' ? <MapPin size={17} /> : <Truck size={17} />}</span><span className="shipping-option-copy"><strong>{option.title}</strong><small>{option.caption}</small></span><span className="shipping-option-price">{option.fee === 0 ? <em>Gratis</em> : formatPrice(option.fee, currency)}</span></label>)}</div>
        {errors.delivery && <small className="field-error">{errors.delivery}</small>}
        <div className="pickup-note"><MapPin size={16} /><div><strong>Retiro en punto KAVHO</strong><span>Te enviaremos la dirección exacta y confirmación por correo una vez listo tu pedido.</span></div></div>
        <div className="checkout-form-footer"><button className="button button-quiet" onClick={() => setStep(1)}><ArrowLeft size={15} /> Volver</button><button className="button button-primary" onClick={() => { if (values.delivery !== 'pickup' && (!values.address?.trim() || values.address.trim().length < 5)) { setErrors({ address: 'Indica una dirección para este envío.' }); setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); return; } setErrors({}); setStep(3); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Continuar al pago <ArrowRight size={16} /></button></div>
      </motion.div>}

      {step === 3 && <motion.div className="checkout-step-card" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <div className="checkout-card-heading"><span className="checkout-step-icon"><LockKeyhole size={16} /></span><div><span className="eyebrow">PASO 3 DE 3</span><h2>Un pago, muchas posibilidades.</h2><p>Elige tu método. Esta demo simula el pago de forma segura; no realiza cargos reales.</p></div></div>
        <div className="payment-methods">{([['card', 'Tarjeta', <CreditCard size={17} />], ['yape', 'Yape', <span className="payment-brand-yape">Y</span>], ['plin', 'Plin', <span className="payment-brand-plin">P</span>], ['transfer', 'Transferencia', <Building2 size={17} />]] as const).map(([id, label, icon]) => <button key={id} className={paymentMethod === id ? 'payment-method-active' : ''} onClick={() => { setPaymentMethod(id); patchValues({ payment: id }); setErrors({}); }}><span>{icon}</span>{label}{paymentMethod === id && <i><Check size={11} /></i>}</button>)}</div>
        {paymentMethod === 'card' && <div className="card-payment-panel">
          <div className={`payment-card-preview ${cardFlipped ? 'payment-card-flipped' : ''}`}><div className="card-face card-front"><div className="bank-card-logo">KAVHO<span>PAY</span></div><span className="card-chip" /><strong className="card-number-preview">{card.number ? formatCardNumber(card.number).padEnd(19, '•') : '•••• •••• •••• ••••'}</strong><div className="card-preview-bottom"><span>{card.name || 'NOMBRE DEL TITULAR'}<small>TITULAR</small></span><span>{card.expiry || 'MM/AA'}<small>VENCE</small></span><span className="card-brand-preview">VISA</span></div></div><div className="card-face card-back"><div className="card-magstripe" /><div className="card-cvv-bar"><span>CVV</span><strong>{card.cvv || '•••'}</strong></div><small>Pago protegido por KAVHO · Nunca almacenamos datos de tarjeta.</small></div></div>
          <div className="card-form-fields"><div className="form-field form-field-full"><label htmlFor="card-number">Número de tarjeta</label><div className="card-number-field"><input id="card-number" inputMode="numeric" autoComplete="cc-number" value={formatCardNumber(card.number)} onChange={(event) => setCard({ ...card, number: event.target.value.replace(/\D/g, '').slice(0, 19) })} placeholder="0000 0000 0000 0000" /> <span>VISA</span></div>{errors.cardNumber && <small className="field-error">{errors.cardNumber}</small>}</div><div className="form-field form-field-full"><label htmlFor="card-name">Nombre del titular</label><input id="card-name" autoComplete="cc-name" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value.toUpperCase() })} placeholder="Como aparece en la tarjeta" />{errors.cardName && <small className="field-error">{errors.cardName}</small>}</div><div className="form-field"><label htmlFor="card-expiry">Vencimiento</label><input id="card-expiry" inputMode="numeric" autoComplete="cc-exp" maxLength={5} value={card.expiry} onChange={(event) => { const digits = event.target.value.replace(/\D/g, '').slice(0, 4); setCard({ ...card, expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits }); }} placeholder="MM/AA" />{errors.cardExpiry && <small className="field-error">{errors.cardExpiry}</small>}</div><div className="form-field"><label htmlFor="card-cvv">CVV</label><input id="card-cvv" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={card.cvv} onFocus={() => setCardFlipped(true)} onBlur={() => setCardFlipped(false)} onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="•••" />{errors.cardCvv && <small className="field-error">{errors.cardCvv}</small>}</div></div>
          <div className="payment-security-note"><LockKeyhole size={14} /> Datos de prueba únicamente. No ingreses información de una tarjeta real.</div>
        </div>}
        {(paymentMethod === 'yape' || paymentMethod === 'plin') && <div className="qr-payment-panel"><div className="qr-panel-copy"><span className={`qr-brand-icon ${paymentMethod}`}>{paymentMethod === 'yape' ? 'Y' : 'P'}</span><span className="eyebrow">PAGA CON {paymentMethod.toUpperCase()}</span><h3>Escanea y listo.</h3><p>Abre {paymentMethod === 'yape' ? 'Yape' : 'Plin'}, escanea este código desde la app y confirma el pago.</p><div className="qr-amount"><span>Monto exacto</span><strong>{formatPrice(total, 'PEN')}</strong></div><div className="qr-expiry"><Clock3 size={14} /> Código válido por <b>{formatClock(qrSeconds)}</b></div></div><div className="qr-code-card"><QRCodeSVG value={`KAVHO|${paymentMethod.toUpperCase()}|${total.toFixed(2)}|${values.phone ?? ''}|${values.documentNumber ?? ''}`} size={150} level="M" includeMargin bgColor="#ffffff" fgColor="#101421" /><span>{paymentMethod.toUpperCase()} · KAVHO PAY</span></div>{errors.qr && <div className="field-error qr-error">{errors.qr} <button onClick={refreshQr}>Generar nuevo código</button></div>}</div>}
        {paymentMethod === 'transfer' && <div className="transfer-panel"><div className="transfer-intro"><span className="transfer-icon"><Building2 size={19} /></span><div><h3>Transfiere a una de estas cuentas.</h3><p>El pedido queda reservado por 30 minutos. Confirma la transferencia para simular el pago.</p></div></div><div className="bank-account-list"><div className="bank-account"><span className="bank-badge bank-bcp">BCP</span><div><strong>Banco de Crédito del Perú</strong><small>Cuenta corriente · Soles</small></div><div><b>191-8453261-0-42</b><small>CCI: 002-191-008453261042-17</small></div></div><div className="bank-account"><span className="bank-badge bank-interbank">ibk</span><div><strong>Interbank</strong><small>Cuenta simple · Soles</small></div><div><b>200-3008453261</b><small>CCI: 003-200-003008453261-45</small></div></div></div><label className="transfer-confirm"><input type="checkbox" checked={transferConfirmed} onChange={(event) => setTransferConfirmed(event.target.checked)} /><span className="custom-check"><Check size={12} /></span><span>Confirmo que realicé la transferencia por <strong>{formatPrice(total, 'PEN')}</strong>.</span></label>{errors.transfer && <small className="field-error">{errors.transfer}</small>}<small className="transfer-disclaimer">Simulación de checkout: ninguna transferencia real se realiza.</small></div>}
        <div className="checkout-form-footer payment-footer"><button className="button button-quiet" onClick={() => setStep(2)}><ArrowLeft size={15} /> Volver</button><button className="button button-primary pay-button" onClick={pay} disabled={processing}>{processing ? <><span className="button-spinner" /> Procesando…</> : <>Confirmar pedido <ArrowRight size={16} /></>}</button></div>
        <div className="payment-final-note"><ShieldCheck size={15} /> Pago protegido por KAVHO. Demo sin cargos reales.</div>
      </motion.div>}
      <div className="checkout-help"><span>¿Necesitas una mano?</span><Link to="/soporte">Hablemos con soporte <ArrowRight size={14} /></Link></div>
    </div>
    <aside className="checkout-summary"><div className="checkout-summary-heading"><div><span className="eyebrow">TU PEDIDO</span><h2>Todo en orden.</h2></div><span className="checkout-summary-count">{cart.reduce((sum, line) => sum + line.quantity, 0)}</span></div><div className="checkout-summary-items">{lineItems.map(({ line, product }) => product && <div key={`${line.productId}-${line.variantSku}`} className="checkout-summary-item"><div className="checkout-summary-thumb"><img src={product.image} alt="" /><span>{line.quantity}</span></div><div><strong>{product.name}</strong><small>{line.variantLabel}</small></div><b>{formatPrice(line.unitPrice * line.quantity, currency)}</b></div>)}</div><div className="checkout-summary-lines"><div><span>Subtotal</span><strong>{formatPrice(subtotal, currency)}</strong></div>{discount > 0 && <div className="summary-discount"><span>Cupón KAVHO10</span><strong>−{formatPrice(discount, currency)}</strong></div>}<div><span>Envío {selectedDelivery && <small>· {selectedDelivery.title}</small>}</span><strong>{selectedDelivery?.fee ? formatPrice(selectedDelivery.fee, currency) : <em className="free-shipping">Gratis</em>}</strong></div></div><div className="checkout-total"><span>Total {currency === 'PEN' ? 'PEN' : 'USD'}</span><strong>{formatPrice(total, currency)}</strong></div><div className="checkout-destination"><MapPin size={15} /><span>{values.fullName ? `Para ${values.fullName}` : 'Aún falta completar tus datos'}<small>{values.department ? `${values.department}${values.province ? `, ${values.province}` : ''}` : 'Perú'} · {selectedDelivery?.title ?? 'Envío por elegir'}</small></span></div><div className="checkout-trust"><div><ShieldCheck size={15} /><span>Transacción protegida</span></div><div><PackageCheck size={15} /><span>Garantía KAVHO</span></div><div><Truck size={15} /><span>Seguimiento incluido</span></div></div><div className="checkout-sandbox-note">Este flujo es una demostración funcional. No captura pagos reales.</div></aside></div>
    <div className="checkout-footer"><span>© KAVHO Perú</span><span>Privacidad · Términos · Ayuda</span><span><LockKeyhole size={12} /> Pago seguro</span></div>
  </main>;
}

function ZapIcon() { return <span className="express-zap">⚡</span>; }

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));

export function ConfirmationPage() {
  const order = useStore((state) => state.lastOrder);
  const currency = useStore((state) => state.currency);
  const navigate = useNavigate();
  const downloadReceipt = () => {
    if (!order) return;
    const itemRows = order.items.map((line) => {
      const product = products.find((item) => item.id === line.productId);
      return `<tr><td>${escapeHtml(product?.name ?? 'Producto')}</td><td>${escapeHtml(line.variantLabel)}</td><td>${line.quantity}</td><td>S/ ${(line.unitPrice * line.quantity).toLocaleString('es-PE')}</td></tr>`;
    }).join('');
    const shippingRows = `<tr><td colspan="3">Envío · ${escapeHtml(order.customer.delivery ?? 'Estándar nacional')}</td><td>${order.shippingFee ? `S/ ${order.shippingFee.toLocaleString('es-PE')}` : 'Gratis'}</td></tr>`;
    const discountRows = order.discount ? `<tr><td colspan="3">Descuento KAVHO10</td><td>−S/ ${order.discount.toLocaleString('es-PE', { maximumFractionDigits: 0 })}</td></tr>` : '';
    const subtotalRows = `<tr><td colspan="3">Subtotal</td><td>S/ ${(order.subtotal ?? order.total).toLocaleString('es-PE')}</td></tr>${discountRows}${shippingRows}`;
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Comprobante ${escapeHtml(order.code)} · KAVHO</title><style>body{font:15px Arial,sans-serif;color:#142033;max-width:760px;margin:48px auto;padding:0 24px}h1{font-size:34px;margin:12px 0}small{color:#687386}table{width:100%;border-collapse:collapse;margin:28px 0}td,th{padding:12px;border-bottom:1px solid #ddd;text-align:left}.total{text-align:right;font-size:22px;font-weight:bold;border-top:2px solid #142033;padding-top:18px}.brand{font-weight:800;letter-spacing:.2em;color:#4f46e5}.stamp{padding:10px 14px;background:#eef2ff;color:#4f46e5;border-radius:8px;display:inline-block}</style></head><body><div class="brand">KAVHO</div><p class="stamp">PEDIDO CONFIRMADO · ${escapeHtml(order.code)}</p><h1>Gracias, ${escapeHtml(order.customer.fullName ?? 'por elegir KAVHO')}.</h1><small>${escapeHtml(order.date)} · Pago: ${escapeHtml(order.paymentMethod)}</small><p>Enviaremos actualizaciones a ${escapeHtml(order.customer.email ?? 'tu correo')}.</p><table><thead><tr><th>Producto</th><th>Versión</th><th>Cant.</th><th>Precio</th></tr></thead><tbody>${itemRows}${subtotalRows}</tbody></table><div class="total">Total: S/ ${order.total.toLocaleString('es-PE')}</div><p>Este comprobante corresponde a una simulación de compra. No es un documento tributario.</p><button onclick="window.print()">Imprimir comprobante</button></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `comprobante-${order.code}.html`; anchor.click(); URL.revokeObjectURL(url);
  };
  if (!order) return <main className="confirmation-empty container"><span className="eyebrow">KAVHO / CONFIRMACIÓN</span><h1>Tu pedido está<br />aquí cuando quieras.</h1><p>Aún no hay una orden reciente en este navegador.</p><Link className="button button-primary" to="/catalogo">Volver a la tienda <ArrowRight size={16} /></Link></main>;
  return <main className="confirmation-page container">
    <motion.section className="confirmation-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>
      <div className="confirmation-success-mark"><CheckCircle2 size={34} /><span>✓</span></div><span className="eyebrow">PEDIDO CONFIRMADO</span><h1>¡Gracias por elegir<br /><em>KAVHO, {order.customer.fullName?.split(' ')[0] ?? 'amigo'}!</em></h1><p>Tu próxima buena idea ya está en camino. Te enviamos los detalles y el seguimiento a <strong>{order.customer.email ?? 'tu correo'}</strong>.</p><div className="order-code-box"><span>NÚMERO DE ORDEN</span><strong>{order.code}</strong><small>{order.date}</small><button onClick={async () => { try { await navigator.clipboard.writeText(order.code); notify('Número de pedido copiado'); } catch { notify(order.code); } }}>Copiar número</button></div><div className="confirmation-actions"><button className="button button-primary" onClick={downloadReceipt}>Descargar comprobante <ArrowRight size={16} /></button><button className="button button-outline" onClick={() => window.print()}>Imprimir resumen</button></div>
    </motion.section>
    <div className="confirmation-details"><div className="confirmation-timeline"><span className="eyebrow">¿QUÉ SIGUE?</span><h2>Te acompañamos<br />en cada paso.</h2><div className="timeline-list"><div className="timeline-item timeline-complete"><span><Check size={13} /></span><div><strong>Pedido confirmado</strong><small>Ahora mismo · Pago procesado en modo demo</small></div></div><div className="timeline-item"><span>02</span><div><strong>Preparando tu pedido</strong><small>Verificamos cada detalle antes de enviarlo</small></div></div><div className="timeline-item"><span>03</span><div><strong>En camino</strong><small>Te enviaremos el seguimiento a tu correo</small></div></div><div className="timeline-item"><span>04</span><div><strong>Disfrútalo</strong><small>Cuenta con nosotros después de la entrega</small></div></div></div><Link to={`/soporte?codigo=${encodeURIComponent(order.code)}`} className="text-link">¿Necesitas ayuda con tu orden? <ArrowRight size={14} /></Link></div><div className="confirmation-order-summary"><div><span className="eyebrow">RESUMEN</span><strong>{order.code}</strong></div>{order.items.map((line) => { const product = products.find((item) => item.id === line.productId); return <div className="confirmed-line" key={`${line.productId}-${line.variantSku}`}><img src={product?.image} alt="" /><div><strong>{product?.name ?? 'Producto'}</strong><small>{line.variantLabel} · Cant. {line.quantity}</small></div><b>{formatPrice(line.unitPrice * line.quantity, currency)}</b></div>; })}<div className="confirmation-cost-breakdown"><div><span>Subtotal</span><b>{formatPrice(order.subtotal ?? order.total, currency)}</b></div>{order.discount ? <div><span>Descuento KAVHO10</span><b>−{formatPrice(order.discount, currency)}</b></div> : null}<div><span>Envío</span><b>{order.shippingFee ? formatPrice(order.shippingFee, currency) : 'Gratis'}</b></div></div><div className="confirmation-total"><span>Total pagado</span><strong>{formatPrice(order.total, currency)}</strong></div><small className="confirmation-payment-method"><CreditCard size={14} /> {order.paymentMethod} · {order.customer.documentType} {order.customer.documentNumber}</small></div></div>
    <div className="confirmation-bottom"><Link to="/catalogo" className="button button-quiet"><ArrowLeft size={15} /> Seguir explorando</Link><div><ShieldCheck size={15} /> Gracias por confiar en KAVHO. Estamos aquí para ti.</div></div>
    <div className="confirmation-demo-note">Esta experiencia demuestra el flujo de compra; no se procesó un cargo real ni se emitió un comprobante tributario.</div>
  </main>;
}
