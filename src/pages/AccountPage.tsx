import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronRight, Heart, MapPin, PackageCheck, Plus, ShoppingBag, Trash2, Truck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { PageIntro, ProductCard } from '../components/ShopUI';
import { notify } from '../toast';

type Address = { id: string; name: string; district: string; department: string; address: string; reference: string };

export function AccountPage() {
  const orders = useStore((state) => state.orders);
  const wishlist = useStore((state) => state.wishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const currency = useStore((state) => state.currency);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'wishlist' | 'addresses'>('overview');
  const [addresses, setAddresses] = useState<Address[]>(() => { try { return JSON.parse(localStorage.getItem('kavho-addresses') ?? '[]'); } catch { return []; } });
  const [addAddressOpen, setAddAddressOpen] = useState(false);
  const [addressForm, setAddressForm] = useState({ name: '', district: '', department: 'La Libertad', address: '', reference: '' });
  const [profileName, setProfileName] = useState(() => localStorage.getItem('kavho-name') ?? '');
  const [trackingCode, setTrackingCode] = useState('');
  const [trackMessage, setTrackMessage] = useState('');
  const savedProducts = wishlist.map((id) => products.find((product) => product.id === id)).filter((product): product is NonNullable<typeof product> => Boolean(product));
  const greetingName = profileName || orders[0]?.customer.fullName?.split(' ')[0] || 'viajero';
  const latestOrder = orders[0];

  useEffect(() => { localStorage.setItem('kavho-addresses', JSON.stringify(addresses)); }, [addresses]);
  const submitAddress = (event: React.FormEvent) => {
    event.preventDefault();
    const address: Address = { id: crypto.randomUUID(), ...addressForm };
    setAddresses((list) => [address, ...list]);
    setAddressForm({ name: '', district: '', department: 'La Libertad', address: '', reference: '' });
    setAddAddressOpen(false);
    notify('Dirección guardada en este dispositivo');
  };
  const trackOrder = (event: React.FormEvent) => {
    event.preventDefault();
    const match = orders.find((order) => order.code.toLowerCase() === trackingCode.trim().toLowerCase());
    if (match) setTrackMessage(`Encontramos el pedido ${match.code}. Estado: ${match.status}.`);
    else setTrackMessage(`No encontramos ${trackingCode.trim() || 'ese código'} en este dispositivo. Revisa el código o contáctanos.`);
  };

  const navItems = [{ id: 'overview' as const, name: 'Resumen', icon: <UserRound size={16} /> }, { id: 'orders' as const, name: 'Mis pedidos', icon: <PackageCheck size={16} />, count: orders.length }, { id: 'wishlist' as const, name: 'Favoritos', icon: <Heart size={16} />, count: wishlist.length }, { id: 'addresses' as const, name: 'Direcciones', icon: <MapPin size={16} />, count: addresses.length }];

  return <main>
    <PageIntro eyebrow="KAVHO / TU ESPACIO" title="Todo en su lugar." description="Tus pedidos, favoritos y direcciones. Sin vueltas, justo donde los dejaste." breadcrumb="Mi cuenta" />
    <section className="account-page container">
      <div className="account-welcome"><div className="account-avatar"><span>{greetingName[0]?.toUpperCase() ?? 'K'}</span><i /></div><div><span className="eyebrow">TU ESPACIO KAVHO</span><h2>Hola, {greetingName}.</h2><p>Un lugar para lo que ya elegiste y lo que viene.</p></div><button className="account-name-button" onClick={() => { const next = window.prompt('¿Cómo te gustaría que te llamemos?', profileName); if (next?.trim()) { setProfileName(next.trim()); localStorage.setItem('kavho-name', next.trim()); } }}><UserRound size={15} /> {profileName ? 'Editar nombre' : 'Personalizar'} <ChevronRight size={14} /></button></div>
      <div className="account-layout"><aside className="account-sidebar"><nav aria-label="Secciones de tu cuenta">{navItems.map((item) => <button key={item.id} className={activeTab === item.id ? 'account-tab-active' : ''} onClick={() => setActiveTab(item.id)}>{item.icon}<span>{item.name}</span>{item.count !== undefined && <small>{item.count}</small>}</button>)}</nav><div className="account-sidebar-note"><span>K / KAVHO CARE</span><p>¿Necesitas ayuda con tu cuenta o pedido?</p><Link to="/soporte">Hablemos <ArrowRight size={13} /></Link></div></aside>
        <div className="account-content">
          {activeTab === 'overview' && <div className="account-overview"><div className="account-stats"><div><span>Pedidos realizados</span><strong>{orders.length.toString().padStart(2, '0')}</strong><small>Desde que llegaste a KAVHO</small></div><div><span>Favoritos guardados</span><strong>{wishlist.length.toString().padStart(2, '0')}</strong><small>Lo mejor todavía por venir</small></div><div><span>Direcciones guardadas</span><strong>{addresses.length.toString().padStart(2, '0')}</strong><small>Para una próxima entrega</small></div></div>
            {latestOrder ? <div className="account-latest-order"><div className="account-content-heading"><div><span className="eyebrow">TU PEDIDO MÁS RECIENTE</span><h3>Todo va según lo planeado.</h3></div><button onClick={() => setActiveTab('orders')}>Ver todos <ArrowRight size={14} /></button></div><div className="latest-order-card"><div className="latest-order-icon"><PackageCheck size={18} /></div><div><span>Orden {latestOrder.code} · {latestOrder.date}</span><strong>{latestOrder.items.length} productos · {formatPrice(latestOrder.total, currency)}</strong></div><span className="order-status"><i />{latestOrder.status}</span><button aria-label="Ver detalle del pedido" onClick={() => setActiveTab('orders')}><ChevronRight size={17} /></button></div><div className="mini-tracking"><span className="mini-track-active"><i /><small>Confirmado</small></span><span><i /><small>Preparando</small></span><span><i /><small>En camino</small></span><span><i /><small>Entregado</small></span></div></div> : <div className="account-first-order"><div className="first-order-icon"><ShoppingBag size={20} /></div><span className="eyebrow">AQUÍ EMPIEZA LO BUENO</span><h3>Este espacio es tuyo.</h3><p>Cuando hagas tu primera compra, vas a encontrar aquí el seguimiento, los detalles del pedido y tu comprobante.</p><Link to="/catalogo" className="button button-primary">Explorar la tienda <ArrowRight size={15} /></Link></div>}
            <div className="account-track-card"><div><span className="eyebrow">¿YA TIENES UN NÚMERO DE PEDIDO?</span><h3>Lo encontramos por ti.</h3><p>Ingresa el código de seguimiento que recibiste por correo.</p></div><form onSubmit={trackOrder}><label className="sr-only" htmlFor="account-track">Código de pedido</label><input id="account-track" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value.toUpperCase())} placeholder="KVH-XXXX" /><button aria-label="Buscar pedido"><ArrowRight size={16} /></button></form>{trackMessage && <small className="track-message">{trackMessage}</small>}</div>
          </div>}

          {activeTab === 'orders' && <div className="account-orders"><div className="account-content-heading"><div><span className="eyebrow">HISTORIAL</span><h2>Tus pedidos.</h2></div><Link to="/catalogo" className="text-link">Explorar más <ArrowRight size={14} /></Link></div>{orders.length ? orders.map((order) => <article className="account-order-card" key={order.code}><div className="account-order-head"><div><span className="eyebrow">ORDEN {order.code}</span><strong>{order.date}</strong></div><span className="order-status"><i />{order.status}</span></div><div className="account-order-items">{order.items.map((line) => { const product = products.find((item) => item.id === line.productId); return <div key={line.variantSku}><img src={product?.image} alt="" /><span><strong>{product?.name}</strong><small>{line.variantLabel} · Cant. {line.quantity}</small></span><b>{formatPrice(line.unitPrice * line.quantity, currency)}</b></div>; })}</div><div className="account-order-footer"><span>{order.paymentMethod} · {order.customer.department ?? 'Perú'}</span><strong>Total {formatPrice(order.total, currency)}</strong></div><div className="order-progress-bar"><i /><i /><i /><i /></div><div className="order-progress-labels"><span>Confirmado</span><span>Preparando</span><span>En camino</span><span>Entregado</span></div></article>) : <div className="account-empty"><PackageCheck size={25} /><h3>Aún no hay pedidos.</h3><p>Cuando completes una compra, el resumen y seguimiento aparecerán aquí.</p><Link to="/catalogo" className="button button-primary">Empezar a explorar <ArrowRight size={15} /></Link></div>}</div>}

          {activeTab === 'wishlist' && <div className="account-wishlist"><div className="account-content-heading"><div><span className="eyebrow">TU LISTA PERSONAL</span><h2>Guardados para después.</h2></div><span className="wishlist-total">{savedProducts.length} productos</span></div>{savedProducts.length ? <div className="account-saved-grid">{savedProducts.map((product, index) => <div className="account-saved-item" key={product.id}><ProductCard product={product} index={index} /><button className="saved-remove" onClick={() => { toggleWishlist(product.id); notify('Quitado de tus favoritos'); }}><Trash2 size={13} /> Quitar de favoritos</button></div>)}</div> : <div className="account-empty"><Heart size={25} /><h3>Guarda lo que te gusta.</h3><p>Toca el corazón de cualquier producto y lo encontrarás aquí cuando vuelvas.</p><Link to="/catalogo" className="button button-primary">Descubrir tecnología <ArrowRight size={15} /></Link></div>}</div>}

          {activeTab === 'addresses' && <div className="account-addresses"><div className="account-content-heading"><div><span className="eyebrow">TU PRÓXIMO DESTINO</span><h2>Direcciones.</h2></div><button className="button button-outline" onClick={() => setAddAddressOpen(!addAddressOpen)}><Plus size={15} /> Agregar dirección</button></div>{addAddressOpen && <form className="address-form" onSubmit={submitAddress}><div className="address-form-grid"><label>Nombre para identificar<input required value={addressForm.name} onChange={(event) => setAddressForm({ ...addressForm, name: event.target.value })} placeholder="Casa, oficina..." /></label><label>Departamento<input required value={addressForm.department} onChange={(event) => setAddressForm({ ...addressForm, department: event.target.value })} /></label><label>Provincia / distrito<input required value={addressForm.district} onChange={(event) => setAddressForm({ ...addressForm, district: event.target.value })} placeholder="Trujillo, Víctor Larco..." /></label><label className="address-form-wide">Dirección<input required value={addressForm.address} onChange={(event) => setAddressForm({ ...addressForm, address: event.target.value })} placeholder="Avenida, calle y número" /></label><label className="address-form-wide">Referencia <small>(opcional)</small><input value={addressForm.reference} onChange={(event) => setAddressForm({ ...addressForm, reference: event.target.value })} placeholder="Piso, interior, referencia" /></label></div><div className="address-form-actions"><button type="button" className="button button-quiet" onClick={() => setAddAddressOpen(false)}>Cancelar</button><button className="button button-primary">Guardar dirección <Check size={14} /></button></div></form>}{addresses.length ? <div className="address-list">{addresses.map((address) => <article className="saved-address-card" key={address.id}><div className="address-card-icon"><MapPin size={17} /></div><div><span>{address.name}</span><strong>{address.address}</strong><small>{address.district}, {address.department}{address.reference && ` · ${address.reference}`}</small></div><button aria-label={`Eliminar dirección ${address.name}`} onClick={() => setAddresses((list) => list.filter((item) => item.id !== address.id))}><Trash2 size={15} /></button></article>)}</div> : !addAddressOpen && <div className="account-empty"><MapPin size={25} /><h3>Tu próxima entrega, más fácil.</h3><p>Guarda tus direcciones y ahorra tiempo cada vez que encuentres algo que te encante.</p><button className="button button-outline" onClick={() => setAddAddressOpen(true)}><Plus size={15} /> Agregar dirección</button></div>}</div>}
        </div>
      </div>
    </section>
  </main>;
}
