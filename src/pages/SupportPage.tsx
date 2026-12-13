import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, CircleHelp, Clock3, FileQuestion, Headphones, MessageCircle, PackageCheck, Search, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { PageIntro } from '../components/ShopUI';

const helpTopics = [
  { icon: <PackageCheck size={19} />, title: 'Mi pedido', copy: 'Seguimiento, cambios y tiempos de entrega', link: '#seguimiento', tag: 'SEGUIMIENTO' },
  { icon: <ShieldCheck size={19} />, title: 'Garantía y devoluciones', copy: 'Lo que necesitas saber sobre tu compra', link: '#garantias', tag: 'RESPALDO' },
  { icon: <CreditCardIcon />, title: 'Pagos y facturación', copy: 'Métodos de pago, boletas y facturas', link: '#pagos', tag: 'PAGOS' },
  { icon: <Wrench size={19} />, title: 'Ayuda técnica', copy: 'Compatibilidad, instalación y dudas', link: '#contacto', tag: 'ASESORÍA' }
];
const faqs = [
  ['¿Cuánto demora mi pedido?', 'En Lima y Callao, los envíos estándar suelen llegar en 1–2 días hábiles y el express en 24 horas. A provincias, el tiempo estimado es de 2–5 días hábiles, según el destino. Te compartimos la actualización de tu pedido por correo.'],
  ['¿Qué cubre la garantía KAVHO?', 'Cada producto incluye la garantía indicada en su ficha técnica. El respaldo es local y nuestro equipo coordina contigo la evaluación, reparación o solución correspondiente según las condiciones del fabricante.'],
  ['¿Puedo solicitar boleta o factura?', 'Sí. En checkout puedes elegir boleta con DNI o factura con RUC. Verifica los datos antes de confirmar para que tu comprobante salga correctamente.'],
  ['¿Qué hago si mi producto llegó con un problema?', 'Escríbenos dentro de las primeras 48 horas con tu número de pedido y una descripción del problema. Te responderá una persona del equipo para darte una solución concreta.'],
  ['¿Puedo cambiar o cancelar un pedido?', 'Si tu pedido aún no fue despachado, contáctanos lo antes posible y revisaremos si podemos hacer el cambio. Las devoluciones dependen de la política aplicable a cada producto.'],
  ['¿Los reacondicionados tienen garantía?', 'Sí. Los productos KAVHO Certified pasan por revisión técnica y cuentan con 6 meses de garantía local, salvo que su ficha indique una condición distinta.']
];

export function SupportPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [code, setCode] = useState(searchParams.get('codigo') ?? '');
  const [trackingResult, setTrackingResult] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: '', email: '', topic: 'Mi pedido', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const orders = useStore((state) => state.orders);
  const filteredFaqs = faqs.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(query.toLowerCase()));

  const track = (event: FormEvent) => {
    event.preventDefault();
    const order = orders.find((item) => item.code.toLowerCase() === code.trim().toLowerCase());
    setTrackingResult(order ? `${order.code} · ${order.status} · ${order.date}` : `No encontramos “${code || 'ese código'}” en este dispositivo. Revisa el correo de confirmación o escríbenos y lo vemos contigo.`);
  };
  const sendContact = (event: FormEvent) => {
    event.preventDefault();
    try {
      const saved = JSON.parse(localStorage.getItem('kavho-support-messages') ?? '[]') as unknown[];
      localStorage.setItem('kavho-support-messages', JSON.stringify([...saved, { ...contact, sentAt: new Date().toISOString() }]));
    } catch { localStorage.setItem('kavho-support-messages', JSON.stringify([{ ...contact, sentAt: new Date().toISOString() }])); }
    setContactSent(true);
  };

  return <main>
    <PageIntro eyebrow="KAVHO / ESTAMOS CONTIGO" title="Aquí estamos para ayudarte." description="Una duda, una recomendación o algo que no salió como esperabas. Lo resolvemos contigo." breadcrumb="Centro de ayuda" />
    <section className="support-page container">
      <div className="support-search-hero"><div><span className="eyebrow">CENTRO DE AYUDA KAVHO</span><h2>¿Qué te gustaría<br /><em>resolver hoy?</em></h2><p>Encuentra una respuesta rápida o habla con una persona del equipo.</p></div><label className="support-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Busca una pregunta o tema..." aria-label="Buscar artículos de ayuda" /><span>⌕</span></label><span className="support-hero-index">HELP / 01</span></div>
      <div className="help-topic-grid">{helpTopics.map((topic, index) => <motion.a href={topic.link} className="help-topic-card" key={topic.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .06 }}><span className="help-topic-icon">{topic.icon}</span><span className="help-topic-tag">{topic.tag}</span><h3>{topic.title}</h3><p>{topic.copy}</p><span className="help-topic-link">Explorar <ArrowRight size={14} /></span></motion.a>)}</div>

      <section className="support-track-section" id="seguimiento"><div className="support-track-copy"><span className="eyebrow"><Truck size={14} /> ¿YA HICISTE TU PEDIDO?</span><h2>Lo seguimos<br />hasta tu puerta.</h2><p>Ingresa el código que empieza con KVH para ver el estado de tu compra.</p><div className="track-timeline-mini"><span><i /> Confirmado</span><span><i /> Preparando</span><span><i /> En camino</span><span><i /> Entregado</span></div></div><div className="support-track-box"><div className="track-box-icon"><PackageCheck size={20} /></div><span className="eyebrow">RASTREO DE PEDIDO</span><h3>¿Dónde está mi pedido?</h3><form onSubmit={track}><label className="sr-only" htmlFor="tracking-code">Código de seguimiento</label><input id="tracking-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Ej. KVH-A4F9" /><button aria-label="Buscar pedido"><ArrowRight size={16} /></button></form>{trackingResult && <div className="tracking-result"><span><Check size={13} /></span>{trackingResult}</div>}<small>¿No encuentras el código? Revisa tu correo de confirmación.</small></div></section>

      <section className="guarantee-section" id="garantias"><div className="guarantee-intro"><span className="eyebrow">RESPALDO KAVHO</span><h2>Comprar tranquilo<br />también importa.</h2><p>Cuidamos la experiencia antes, durante y después de tu compra.</p><Link to="/nosotros" className="text-link">Así trabajamos <ArrowRight size={14} /></Link></div><div className="guarantee-card"><span>01</span><ShieldCheck size={22} /><h3>Garantía local</h3><p>Respaldo y coordinación desde Perú. Te orientamos paso a paso.</p><a href="#contacto">Conocer más <ArrowRight size={13} /></a></div><div className="guarantee-card"><span>02</span><Truck size={22} /><h3>Entrega cuidada</h3><p>Seguimiento claro y protección de tu pedido hasta la puerta.</p><a href="#seguimiento">Rastrear pedido <ArrowRight size={13} /></a></div><div className="guarantee-card"><span>03</span><Headphones size={22} /><h3>Personas reales</h3><p>Asesoría con criterio, antes y después de elegir.</p><a href="#contacto">Escribir al equipo <ArrowRight size={13} /></a></div></section>

      <section className="faq-section" id="pagos"><div className="faq-section-heading"><span className="eyebrow">RESPUESTAS CLARAS</span><h2>Preguntas frecuentes.</h2><p>Sin letra chica. Solo lo que necesitas saber.</p></div><div className="support-faq-list">{filteredFaqs.map(([question, answer], index) => <div className={`support-faq-item ${openFaq === index ? 'support-faq-open' : ''}`} key={question}><button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span><small>0{index + 1}</small>{question}</span><ChevronDown size={17} /></button><AnimatePresence>{openFaq === index && <motion.div className="support-faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}{!filteredFaqs.length && <div className="no-faq-results">No encontramos artículos para “{query}”. Prueba otra palabra o escríbenos abajo.</div>}</div></section>

      <section className="contact-section" id="contacto"><div className="contact-copy"><span className="eyebrow">HABLEMOS</span><h2>Una persona real.<br /><em>Una respuesta clara.</em></h2><p>Cuéntanos qué necesitas y te responderemos en menos de un día hábil.</p><div className="contact-channel"><span><MessageCircle size={16} /></span><div><small>ESCRÍBENOS</small><a href="mailto:hola@kavho.pe">hola@kavho.pe</a></div></div><div className="contact-channel"><span><Clock3 size={16} /></span><div><small>HORARIO DE ATENCIÓN</small><strong>Lun–Sáb · 9:00 a. m. – 6:00 p. m.</strong></div></div></div>{contactSent ? <div className="contact-success"><span><Check size={21} /></span><span className="eyebrow">MENSAJE RECIBIDO</span><h3>Ya estamos en eso.</h3><p>Tu consulta para {contact.email} quedó guardada en este dispositivo. Esta demostración no envía correos reales, pero el flujo de contacto está listo para conectarse.</p><button className="button button-outline" onClick={() => { setContactSent(false); setContact({ name: '', email: '', topic: 'Mi pedido', message: '' }); }}>Enviar otro mensaje</button></div> : <form className="contact-form" onSubmit={sendContact}><span className="eyebrow">CUÉNTANOS UN POCO</span><label htmlFor="contact-name">Tu nombre</label><input id="contact-name" required value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} placeholder="¿Cómo te llamas?" /><label htmlFor="contact-email">Tu correo</label><input id="contact-email" type="email" required value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} placeholder="tucorreo@ejemplo.com" /><label htmlFor="contact-topic">¿En qué te ayudamos?</label><select id="contact-topic" value={contact.topic} onChange={(event) => setContact({ ...contact, topic: event.target.value })}><option>Mi pedido</option><option>Garantía o devolución</option><option>Asesoría de producto</option><option>Pagos y facturación</option><option>Otro tema</option></select><label htmlFor="contact-message">Tu mensaje</label><textarea id="contact-message" required minLength={12} rows={4} value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} placeholder="Cuéntanos qué está pasando..." /><button className="button button-primary">Enviar mensaje <ArrowRight size={15} /></button><small>Tu información solo se usará para atender esta consulta.</small></form>}</section>
      <div className="support-bottom-note"><CircleHelp size={17} /><span>¿No encuentras lo que buscas? <a href="mailto:hola@kavho.pe">Estamos a un correo de distancia.</a></span></div>
    </section>
  </main>;
}

function CreditCardIcon() { return <span className="topic-credit-card">▤</span>; }
