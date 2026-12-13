import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, CircleHelp, Clock3, Headphones, MessageCircle, PackageCheck, Search, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/ShopUI';

const SUPPORT_WHATSAPP_URL = `https://wa.me/51935466580?text=${encodeURIComponent('Hola KAVHO, necesito ayuda con mi solicitud de pedido.')}`;
const helpTopics = [
  { icon: <PackageCheck size={19} />, title: 'Mi pedido', copy: 'Solicitudes por WhatsApp y tiempos de entrega', link: '#seguimiento', tag: 'SEGUIMIENTO' },
  { icon: <ShieldCheck size={19} />, title: 'Garantía y devoluciones', copy: 'Lo que necesitas saber sobre tu compra', link: '#garantias', tag: 'RESPALDO' },
  { icon: <CreditCardIcon />, title: 'Pagos y facturación', copy: 'Yape, boletas y facturas', link: '#pagos', tag: 'PAGOS' },
  { icon: <Wrench size={19} />, title: 'Ayuda técnica', copy: 'Compatibilidad, instalación y dudas', link: '#contacto', tag: 'ASESORÍA' }
];
const faqs = [
  ['¿Cuánto demora mi pedido?', 'En Lima y Callao, los envíos estándar suelen llegar en 1–2 días hábiles y el express en 24 horas. A provincias, el tiempo estimado es de 2–5 días hábiles, según el destino. Los plazos se coordinan cuando KAVHO confirme la solicitud en WhatsApp; consulta avances en esa misma conversación.'],
  ['¿Qué cubre la garantía KAVHO?', 'Cada producto incluye la garantía indicada en su ficha técnica. El respaldo es local y nuestro equipo coordina contigo la evaluación, reparación o solución correspondiente según las condiciones del fabricante.'],
  ['¿Cómo solicito un pedido y pago con Yape?', 'Completa los datos en la web y pulsa Abrir WhatsApp. Revisa y envía el mensaje para pedir disponibilidad; la web no crea ni guarda una orden. KAVHO coordina el pago manual por Yape al 935466580 y verifica el abono real antes de confirmar. La tienda no automatiza cancelaciones a las 24 horas ni avisos por correo.'],
  ['¿Puedo solicitar boleta o factura?', 'Sí. En el formulario puedes indicar DNI para boleta o RUC para factura. Los datos se incluirán en el mensaje de WhatsApp solo cuando decidas enviarlo; la emisión del comprobante se coordina después de confirmar el pago.'],
  ['¿Qué hago si mi producto llegó con un problema?', 'Escríbenos por WhatsApp dentro de las primeras 48 horas con tu nombre y una descripción del problema. Una persona del equipo coordinará contigo los siguientes pasos.'],
  ['¿Puedo cambiar o cancelar un pedido?', 'Si KAVHO ya confirmó tu solicitud por WhatsApp, responde en esa misma conversación cuanto antes. Los cambios dependen del estado del pedido y las devoluciones de la política aplicable a cada producto.'],
  ['¿Los reacondicionados tienen garantía?', 'Sí. Los productos KAVHO Certified pasan por revisión técnica y cuentan con 6 meses de garantía local, salvo que su ficha indique una condición distinta.']
];

export function SupportPage() {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: '', email: '', topic: 'Mi pedido', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const filteredFaqs = faqs.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(query.toLowerCase()));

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

      <section className="support-track-section" id="seguimiento"><div className="support-track-copy"><span className="eyebrow"><Truck size={14} /> ¿YA COORDINASTE TU PEDIDO?</span><h2>Tu solicitud,<br />en una conversación.</h2><p>Los detalles enviados por WhatsApp no se guardan en esta web. Para cambios o seguimiento, continúa en el mismo chat.</p><div className="track-timeline-mini"><span><i /> Completa datos</span><span><i /> Revisa mensaje</span><span><i /> Envíalo</span><span><i /> Coordina Yape</span></div></div><div className="support-track-box"><div className="track-box-icon"><MessageCircle size={20} /></div><span className="eyebrow">ATENCIÓN POR WHATSAPP</span><h3>¿Necesitas ayuda con tu solicitud?</h3><p>Escríbenos con tu nombre y continúa la conversación donde enviaste el detalle.</p><a className="button button-primary" href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Abrir WhatsApp <ArrowRight size={16} /></a><small>La web no genera códigos ni rastrea pedidos.</small></div></section>

      <section className="guarantee-section" id="garantias"><div className="guarantee-intro"><span className="eyebrow">RESPALDO KAVHO</span><h2>Comprar tranquilo<br />también importa.</h2><p>Cuidamos la experiencia antes, durante y después de tu compra.</p><Link to="/nosotros" className="text-link">Así trabajamos <ArrowRight size={14} /></Link></div><div className="guarantee-card"><span>01</span><ShieldCheck size={22} /><h3>Garantía local</h3><p>Respaldo y coordinación desde Perú. Te orientamos paso a paso.</p><a href="#contacto">Conocer más <ArrowRight size={13} /></a></div><div className="guarantee-card"><span>02</span><Truck size={22} /><h3>Entrega cuidada</h3><p>Seguimiento claro y protección de tu pedido hasta la puerta.</p><a href="#seguimiento">Consultar por WhatsApp <ArrowRight size={13} /></a></div><div className="guarantee-card"><span>03</span><Headphones size={22} /><h3>Personas reales</h3><p>Asesoría con criterio, antes y después de elegir.</p><a href="#contacto">Escribir al equipo <ArrowRight size={13} /></a></div></section>

      <section className="faq-section" id="pagos"><div className="faq-section-heading"><span className="eyebrow">RESPUESTAS CLARAS</span><h2>Preguntas frecuentes.</h2><p>Sin letra chica. Solo lo que necesitas saber.</p></div><div className="support-faq-list">{filteredFaqs.map(([question, answer], index) => <div className={`support-faq-item ${openFaq === index ? 'support-faq-open' : ''}`} key={question}><button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span><small>0{index + 1}</small>{question}</span><ChevronDown size={17} /></button><AnimatePresence>{openFaq === index && <motion.div className="support-faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}{!filteredFaqs.length && <div className="no-faq-results">No encontramos artículos para “{query}”. Prueba otra palabra o escríbenos abajo.</div>}</div></section>

      <section className="contact-section" id="contacto"><div className="contact-copy"><span className="eyebrow">HABLEMOS</span><h2>Una persona real.<br /><em>Una respuesta clara.</em></h2><p>Escríbenos directamente para recibir ayuda. El formulario de abajo solo guarda tu consulta en este dispositivo.</p><div className="contact-channel"><span><MessageCircle size={16} /></span><div><small>ESCRÍBENOS</small><a href="mailto:hola@kavho.pe">hola@kavho.pe</a></div></div><div className="contact-channel"><span><Clock3 size={16} /></span><div><small>HORARIO DE ATENCIÓN</small><strong>Lun–Sáb · 9:00 a. m. – 6:00 p. m.</strong></div></div></div>{contactSent ? <div className="contact-success"><span><Check size={21} /></span><span className="eyebrow">GUARDADO EN ESTE DISPOSITIVO</span><h3>Tu mensaje no se ha enviado.</h3><p>La tienda guardó la consulta localmente, pero no la envió por correo. Escríbenos directamente a hola@kavho.pe para recibir ayuda.</p><button className="button button-outline" onClick={() => { setContactSent(false); setContact({ name: '', email: '', topic: 'Mi pedido', message: '' }); }}>Enviar otro mensaje</button></div> : <form className="contact-form" onSubmit={sendContact}><span className="eyebrow">CUÉNTANOS UN POCO</span><label htmlFor="contact-name">Tu nombre</label><input id="contact-name" required value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} placeholder="¿Cómo te llamas?" /><label htmlFor="contact-email">Tu correo</label><input id="contact-email" type="email" required value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} placeholder="tucorreo@ejemplo.com" /><label htmlFor="contact-topic">¿En qué te ayudamos?</label><select id="contact-topic" value={contact.topic} onChange={(event) => setContact({ ...contact, topic: event.target.value })}><option>Mi pedido</option><option>Garantía o devolución</option><option>Asesoría de producto</option><option>Pagos y facturación</option><option>Otro tema</option></select><label htmlFor="contact-message">Tu mensaje</label><textarea id="contact-message" required minLength={12} rows={4} value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} placeholder="Cuéntanos qué está pasando..." /><button className="button button-primary">Enviar mensaje <ArrowRight size={15} /></button><small>Tu información solo se usará para atender esta consulta.</small></form>}</section>
      <div className="support-bottom-note"><CircleHelp size={17} /><span>¿No encuentras lo que buscas? <a href="mailto:hola@kavho.pe">Estamos a un correo de distancia.</a></span></div>
    </section>
  </main>;
}

function CreditCardIcon() { return <span className="topic-credit-card">▤</span>; }
