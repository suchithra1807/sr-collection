import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts } from '@/lib/catalog';
import { COLLECTIONS, type CollectionKey, type Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const initialCollection = params.get('collection') as CollectionKey | null;
  const query = params.get('q') ?? '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sort, setSort] = useState('featured');
  const [sizeFilter, setSizeFilter] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchProducts()
      .then((data) => setProducts(data))
      .catch(() => setError('We could not load the collection right now. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (initialCollection) list = list.filter((p) => p.collection === initialCollection);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sizeFilter) list = list.filter((p) => p.sizes.includes(sizeFilter));
    if (maxPrice != null) list = list.filter((p) => p.price <= maxPrice);
    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'name':
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [products, initialCollection, query, sizeFilter, maxPrice, sort]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const activeCollection = COLLECTIONS.find((c) => c.key === initialCollection);
  const hasFilters = sizeFilter || maxPrice != null;

  return (
    <div className="container-page py-12">
      <div className="flex flex-col gap-2">
        <p className="label-caps">{activeCollection ? activeCollection.tagline : 'The Boutique'}</p>
        <h1 className="font-display text-4xl font-medium text-ink-950">
          {query
            ? `Results for “${query}”`
            : activeCollection
              ? activeCollection.label
              : 'All pieces'}
        </h1>
        {activeCollection && (
          <p className="max-w-xl text-sm leading-relaxed text-ink-500">{activeCollection.blurb}</p>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button
          className="btn-outline sm:hidden"
          onClick={() => setFiltersOpen((o) => !o)}
        >
          <SlidersHorizontal size={15} /> Filters
        </button>
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <button
            onClick={() => setParam('collection', null)}
            className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest2 transition-colors ${
              !initialCollection
                ? 'border-ink-950 bg-ink-950 text-ivory'
                : 'border-ink-200 text-ink-600 hover:border-ink-950'
            }`}
          >
            All
          </button>
          {COLLECTIONS.map((c) => (
            <button
              key={c.key}
              onClick={() => setParam('collection', c.key)}
              className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest2 transition-colors ${
                initialCollection === c.key
                  ? 'border-ink-950 bg-ink-950 text-ivory'
                  : 'border-ink-200 text-ink-600 hover:border-ink-950'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input max-w-44 py-2 text-xs uppercase tracking-widest2"
          aria-label="Sort products"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className={`mt-6 grid gap-8 ${filtersOpen ? 'grid-cols-1' : ''} lg:grid-cols-[240px_1fr]`}>
        {/* Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="card sticky top-32 space-y-6 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium uppercase tracking-widest2 text-ink-800">
                Filters
              </h3>
              {hasFilters && (
                <button
                  onClick={() => {
                    setSizeFilter(null);
                    setMaxPrice(null);
                  }}
                  className="flex items-center gap-1 text-xs text-wine-600"
                >
                  <X size={12} /> Clear
                </button>
              )}
            </div>
            <div>
              <p className="label-caps">Size</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ALL_SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSizeFilter(sizeFilter === s ? null : s)}
                    className={`h-8 w-10 rounded-sm border text-xs transition-colors ${
                      sizeFilter === s
                        ? 'border-ink-950 bg-ink-950 text-ivory'
                        : 'border-ink-200 text-ink-600 hover:border-ink-950'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="label-caps">Max price</p>
              <input
                type="range"
                min={500}
                max={5000}
                step={100}
                value={maxPrice ?? 5000}
                onChange={(e) => setMaxPrice(Number(e.target.value) === 5000 ? null : Number(e.target.value))}
                className="mt-3 w-full accent-gold-600"
              />
              <p className="mt-1 text-xs text-ink-500">
                {maxPrice != null ? `Up to ₹${maxPrice.toLocaleString('en-IN')}` : 'Any price'}
              </p>
            </div>
          </div>
        </aside>

        {/* Grid */}
        <div>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-shimmer aspect-[3/4] rounded-sm" />
              ))}
            </div>
          ) : error ? (
            <p className="py-20 text-center text-sm text-error-600">{error}</p>
          ) : filtered.length === 0 ? (
            <div className="card mx-auto max-w-md p-12 text-center">
              <h3 className="font-display text-2xl text-ink-950">Nothing here yet</h3>
              <p className="mt-2 text-sm text-ink-500">
                No pieces match your selection. Try clearing a filter or exploring another
                collection.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
