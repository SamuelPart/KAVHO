import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownWideNarrow, ArrowRight, Check, ChevronDown, Filter, Grid2X2, List, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { categories, products, type Category } from '../../data/products';
import { useStore } from '../store';
import { PageIntro, ProductGrid } from '../components/ShopUI';

const sortLabels: Record<string, string> = {
  relevance: 'Relevancia', priceUp: 'Precio: menor a mayor', priceDown: 'Precio: mayor a menor', newest: 'Más recientes', rating: 'Mejor valorados'
};

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('categoria') ?? '');
  const [brandFilter, setBrandFilter] = useState('');
  const [stockOnly, setStockOnly] = useState(false);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [specFilter, setSpecFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [sort, setSort] = useState('relevance');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(12);
  const compare = useStore((state) => state.compare);
  const allBrands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), []);

  useEffect(() => { setQuery(searchParams.get('q') ?? ''); setCategoryFilter(searchParams.get('categoria') ?? ''); }, [searchParams]);
  useEffect(() => {
    setLoading(true);
    const timeout = window.setTimeout(() => setLoading(false), 280);
    return () => window.clearTimeout(timeout);
  }, [query, categoryFilter, brandFilter, stockOnly, ratingFilter, specFilter, maxPrice, sort]);
  useEffect(() => { if (categoryFilter) setSearchParams((params) => { params.set('categoria', categoryFilter); return params; }, { replace: true }); else if (searchParams.has('categoria')) setSearchParams((params) => { params.delete('categoria'); return params; }, { replace: true }); }, [categoryFilter]);

  const filtered = useMemo(() => {
    let list = products.filter((product) => {
      const searchable = `${product.name} ${product.brand} ${product.category} ${product.description} ${Object.values(product.specs).join(' ')}`.toLowerCase();
      const matchQuery = !query.trim() || searchable.includes(query.toLowerCase());
      const matchCategory = !categoryFilter || product.category === categoryFilter;
      const matchBrand = !brandFilter || product.brand === brandFilter;
      const matchStock = !stockOnly || product.stock > 0;
      const matchRating = !ratingFilter || product.rating >= ratingFilter;
      const matchPrice = product.price <= maxPrice;
      const matchSpec = !specFilter || (specFilter === 'usb-c' ? Object.values(product.specs).join(' ').toLowerCase().includes('usb-c') : Object.values(product.specs).join(' ').toLowerCase().includes(specFilter.toLowerCase()));
      return matchQuery && matchCategory && matchBrand && matchStock && matchRating && matchPrice && matchSpec;
    });
    if (sort === 'priceUp') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'priceDown') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'newest') list = [...list].sort((a, b) => Number(Boolean(b.badge?.includes('Nuevo'))) - Number(Boolean(a.badge?.includes('Nuevo'))));
    return list;
  }, [query, categoryFilter, brandFilter, stockOnly, ratingFilter, specFilter, maxPrice, sort]);

  const clearFilters = () => { setQuery(''); setCategoryFilter(''); setBrandFilter(''); setStockOnly(false); setRatingFilter(0); setSpecFilter(''); setMaxPrice(6000); setSort('relevance'); setSearchParams({}); };
  const hasFilters = Boolean(query || categoryFilter || brandFilter || stockOnly || ratingFilter || specFilter || maxPrice < 6000);

  const filterContent = <>
    <div className="filter-group"><div className="filter-group-heading"><strong>Categorías</strong><span>−</span></div><div className="filter-options">{categories.map((category) => <label className="filter-option" key={category.name}><input type="checkbox" checked={categoryFilter === category.name} onChange={() => setCategoryFilter(categoryFilter === category.name ? '' : category.name)} /><span className="custom-check"><Check size={12} /></span><span>{category.name}</span><small>{products.filter((p) => p.category === category.name).length}</small></label>)}</div></div>
    <div className="filter-group"><div className="filter-group-heading"><strong>Precio máximo</strong><span className="price-cap">S/ {maxPrice.toLocaleString('es-PE')}</span></div><input aria-label="Precio máximo" className="price-range" type="range" min="200" max="6000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} /><div className="range-caption"><span>S/ 200</span><span>S/ 6,000+</span></div></div>
    <div className="filter-group"><div className="filter-group-heading"><strong>Marca</strong><span>+</span></div><select aria-label="Filtrar por marca" className="filter-select" value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)}><option value="">Todas las marcas</option>{allBrands.map((brand) => <option key={brand}>{brand}</option>)}</select></div>
    <div className="filter-group"><div className="filter-group-heading"><strong>Disponibilidad</strong><span>−</span></div><label className="filter-option filter-stock"><input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)} /><span className="custom-check"><Check size={12} /></span><span>Solo disponibles</span></label></div>
    <div className="filter-group"><div className="filter-group-heading"><strong>Calificación</strong><span>+</span></div><div className="rating-filters">{[4.5, 4, 3].map((rating) => <button key={rating} className={ratingFilter === rating ? 'rating-filter-selected' : ''} onClick={() => setRatingFilter(ratingFilter === rating ? 0 : rating)}><span className="rating-stars">★★★★★</span><small>y más</small></button>)}</div></div>
    <div className="filter-group"><div className="filter-group-heading"><strong>Especificaciones</strong><span>+</span></div><div className="spec-chip-list">{['USB-C', 'OLED', '120 Hz', 'Wi-Fi'].map((spec) => <button key={spec} onClick={() => setSpecFilter(specFilter === spec ? '' : spec)} className={specFilter === spec ? 'spec-chip-active' : ''}>{spec}</button>)}</div></div>
  </>;

  return <main>
    <PageIntro eyebrow="KAVHO STORE / CATÁLOGO" title={categoryFilter || 'Todo para tu siguiente paso.'} description="Tecnología seleccionada con criterio. Compara, descubre y encuentra justo lo que necesitas." breadcrumb="Tienda" />
    <section className="catalog-page container">
      <div className="catalog-toolbar-top"><div className="catalog-result-count"><strong>{filtered.length}</strong> productos <span>·</span> {categoryFilter || 'Todo el catálogo'}</div><div className="catalog-query-wrap"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); if (event.target.value) setSearchParams((params) => { params.set('q', event.target.value); return params; }, { replace: true }); }} placeholder="Busca por nombre, marca o categoría" aria-label="Buscar en el catálogo" />{query && <button aria-label="Borrar búsqueda" onClick={() => { setQuery(''); setSearchParams((params) => { params.delete('q'); return params; }, { replace: true }); }}><X size={14} /></button>}</div></div>
      <div className="catalog-layout">
        <aside className={`filter-sidebar ${filtersOpen ? 'filter-sidebar-open' : ''}`}>
          <div className="filter-sidebar-title"><div><SlidersHorizontal size={16} /><strong>Filtrar por</strong></div><button onClick={clearFilters}>Limpiar</button><button className="filter-close-mobile" onClick={() => setFiltersOpen(false)} aria-label="Cerrar filtros"><X size={19} /></button></div>
          {filterContent}
        </aside>
        {filtersOpen && <button className="filter-backdrop" aria-label="Cerrar filtros" onClick={() => setFiltersOpen(false)} />}
        <div className="catalog-main">
          <div className="catalog-toolbar"><button className="mobile-filter-trigger" onClick={() => setFiltersOpen(true)}><Filter size={15} /> Filtros {hasFilters && <span>{[query, categoryFilter, brandFilter, stockOnly, ratingFilter > 0, specFilter, maxPrice < 6000].filter(Boolean).length}</span>}</button><div className="catalog-active-tags">{categoryFilter && <button onClick={() => setCategoryFilter('')}>{categoryFilter}<X size={12} /></button>}{brandFilter && <button onClick={() => setBrandFilter('')}>{brandFilter}<X size={12} /></button>}{query && <button onClick={() => setQuery('')}>“{query}”<X size={12} /></button>}</div><div className="catalog-sort"><ArrowDownWideNarrow size={15} /><label className="sr-only" htmlFor="catalog-sort">Ordenar por</label><select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)}>{Object.entries(sortLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select><ChevronDown size={13} /></div><div className="view-toggle" aria-label="Modo de visualización"><button aria-label="Vista de cuadrícula" className={view === 'grid' ? 'view-active' : ''} onClick={() => setView('grid')}><Grid2X2 size={16} /></button><button aria-label="Vista de lista" className={view === 'list' ? 'view-active' : ''} onClick={() => setView('list')}><List size={17} /></button></div></div>
          <AnimatePresence mode="wait"><motion.div key={`${categoryFilter}-${brandFilter}-${query}-${sort}-${view}-${maxPrice}`} initial={{ opacity: .55 }} animate={{ opacity: 1 }} exit={{ opacity: .5 }} transition={{ duration: .18 }}><ProductGrid items={filtered.slice(0, pageSize)} view={view} loading={loading} emptyTitle="No encontramos coincidencias" /></motion.div></AnimatePresence>
          {filtered.length > pageSize && !loading && <div className="load-more-wrap"><span>Mostrando {Math.min(pageSize, filtered.length)} de {filtered.length}</span><button className="button button-outline" onClick={() => setPageSize((value) => value + 6)}>Cargar más <ArrowRight size={15} /></button></div>}
          {compare.length > 0 && <motion.div className="compare-floating" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><span><b>{compare.length}</b> {compare.length === 1 ? 'producto' : 'productos'} seleccionados</span><Link to="/comparar">Comparar ahora <ArrowRight size={15} /></Link></motion.div>}
        </div>
      </div>
    </section>
  </main>;
}
