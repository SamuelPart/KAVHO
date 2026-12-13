import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BarChart3, Check, Plus, Star, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { formatPrice, useStore } from '../store';
import { PageIntro } from '../components/ShopUI';
import { addProductToCart } from '../components/StoreShell';
import { notify } from '../toast';

const keySpecs = ['Procesador', 'Pantalla', 'Memoria', 'Almacenamiento', 'Gráficos', 'Cámaras', 'Audio', 'Conectividad', 'Batería', 'Resistencia', 'Peso', 'Garantía'];

export function ComparePage() {
  const compareIds = useStore((state) => state.compare);
  const toggleCompare = useStore((state) => state.toggleCompare);
  const clearCompare = useStore((state) => state.clearCompare);
  const currency = useStore((state) => state.currency);
  const items = compareIds.map((id) => products.find((product) => product.id === id)).filter((product): product is NonNullable<typeof product> => Boolean(product));
  const comparisonKeys = [...new Set([...keySpecs.filter((key) => items.some((item) => item.specs[key])), ...items.flatMap((item) => Object.keys(item.specs)).filter((key) => !keySpecs.includes(key))])].slice(0, 12);

  return <main>
    <PageIntro eyebrow="KAVHO LAB / COMPARADOR" title="Compara con claridad." description="Pon lado a lado hasta tres opciones y elige la que mejor encaja contigo." breadcrumb="Comparador" />
    <section className="compare-page container">
      {items.length === 0 ? <div className="compare-empty"><div className="empty-state-icon"><BarChart3 size={23} /></div><span className="eyebrow">KAVHO LAB</span><h2>Una buena decisión<br />empieza por comparar.</h2><p>Agrega productos desde el catálogo para revisar su precio, rendimiento y especificaciones en una sola vista.</p><Link to="/catalogo" className="button button-primary">Explorar productos <ArrowRight size={16} /></Link><div className="compare-example-products">{products.slice(0, 3).map((product) => <button key={product.id} className="compare-suggested" onClick={() => { toggleCompare(product.id); notify(`${product.name} agregado al comparador`); }}><img src={product.image} alt="" /><span>{product.name}<small>{product.brand}</small></span><Plus size={15} /></button>)}</div></div> : <>
        <div className="compare-header-row"><div><span className="eyebrow">{items.length} DE 3 PRODUCTOS</span><h2>La diferencia está en los detalles.</h2></div><div className="compare-header-actions"><button className="button button-quiet" onClick={clearCompare}><X size={15} /> Limpiar selección</button><Link to="/catalogo" className="text-link">Agregar producto <Plus size={15} /></Link></div></div>
        <div className="compare-table-wrap"><table className="compare-table"><thead><tr><th className="compare-label-cell"><span>COMPARATIVA</span><strong>Tu shortlist</strong></th>{items.map((item) => <th key={item.id}><div className="compare-product-head"><button className="compare-remove" onClick={() => toggleCompare(item.id)} aria-label={`Quitar ${item.name} del comparador`}><X size={15} /></button><Link to={`/producto/${item.slug}`} className="compare-product-photo"><img src={item.image} alt={item.name} /></Link><span className="compare-brand">{item.brand} · {item.category}</span><Link to={`/producto/${item.slug}`} className="compare-product-name">{item.name}</Link><div className="compare-rating"><Star size={13} fill="currentColor" /> {item.rating.toFixed(1)} <span>({item.reviews})</span></div><strong className="compare-price">{formatPrice(item.price, currency)}</strong>{item.oldPrice && <del>{formatPrice(item.oldPrice, currency)}</del>}<button className="button button-primary compare-add-button" onClick={() => addProductToCart(item, item.variants[0])}>Agregar <Plus size={14} /></button></div></th>)}</tr></thead><tbody>
          <tr className="compare-section-row"><td colSpan={items.length + 1}>Precio y disponibilidad</td></tr>
          <tr><th>Disponibilidad</th>{items.map((item) => <td key={item.id}><span className="available-tag"><i />{item.stock > 0 ? 'En stock' : 'Agotado'}</span></td>)}</tr>
          <tr><th>Descuento</th>{items.map((item) => <td key={item.id}>{item.oldPrice ? <span className="compare-discount">−{Math.round((1 - item.price / item.oldPrice) * 100)}%</span> : '—'}</td>)}</tr>
          <tr className="compare-section-row"><td colSpan={items.length + 1}>Ficha técnica</td></tr>
          {comparisonKeys.map((key) => {
            const values = items.map((item) => item.specs[key] ?? '—');
            const different = new Set(values).size > 1;
            return <tr key={key} className={different ? 'compare-different-row' : ''}><th>{key}</th>{items.map((item, index) => <td key={item.id}>{values[index] === '—' ? <span className="spec-na">No especificado</span> : <>{different && <span className="difference-mark"><Check size={11} /></span>}{values[index]}</>}</td>)}</tr>;
          })}
          <tr className="compare-section-row"><td colSpan={items.length + 1}>La experiencia KAVHO</td></tr>
          {['Garantía local', 'Pago manual por Yape', 'Envíos a todo el Perú'].map((line) => <tr key={line}><th>{line}</th>{items.map((item) => <td key={item.id} className="compare-assurance"><Check size={15} /> Incluido</td>)}</tr>)}
        </tbody></table></div>
        <div className="compare-footer-note"><span>¿Aún tienes dudas?</span><p>Te ayudamos a comparar según el uso que tienes en mente.</p><Link to="/soporte">Habla con una persona del equipo <ArrowRight size={14} /></Link></div>
      </>}
    </section>
  </main>;
}
