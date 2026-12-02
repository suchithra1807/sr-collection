import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, Layers, Rotate3d, ShoppingBag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchCustomizableProducts, fetchProduct } from '@/lib/catalog';
import { useShop } from '@/context/ShopContext';
import { StudioProvider, selectionToRow, useStudio } from '@/context/StudioContext';
import Mannequin2dPreview from '@/components/studio/Mannequin2dPreview';
import MaterialGallery from '@/components/studio/MaterialGallery';
import DesignGallery from '@/components/studio/DesignGallery';
import ProductArt from '@/components/ProductArt';
import { selectionFromRow } from '@/lib/studioLook';
import {
  COLLECTIONS,
  SIZE_ORDER,
  formatINR,
  type CollectionKey,
  type Customization,
  type Product,
} from '@/lib/types';

const Mannequin3dPreview = lazy(() => import('@/components/studio/Mannequin3dPreview'));

const COLLECTION_KEYS = COLLECTIONS.map((c) => c.key);

function PiecePicker({ products, loading }: { products: Product[]; loading: boolean }) {
  const { collection, setCollection, productId, setProductId } = useStudio();

  return (
    <section>
      <div className="mb-4">
        <h3 className="font-display text-2xl font-medium text-ink-950">Choose your piece</h3>
        <p className="mt-1 text-xs text-ink-500">
          Pick a collection, then the piece you would like to customize.
        </p>
      </div>
      <div className="mb-5 flex flex-wrap gap-1.5">
        {COLLECTIONS.map((c) => (
          <button
            key={c.key}
            onClick={() => c.key !== collection && setCollection(c.key)}
            className={`rounded-full border px-4 py-1.5 text-[11px] uppercase tracking-widest2 transition-colors ${
              collection === c.key
                ? 'border-ink-950 bg-ink-950 text-ivory'
                : 'border-ink-200 text-ink-600 hover:border-ink-950'
            }`}
          >
            {c.label} · {c.tagline}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="animate-shimmer h-32 rounded-sm" />
      ) : products.length === 0 ? (
        <p className="rounded-sm border border-ink-100 bg-white p-6 text-sm text-ink-500">
          No customizable pieces in this collection yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => setProductId(p.id)}
              className={`card overflow-hidden text-left transition-all ${
                productId === p.id ? 'ring-2 ring-gold-500' : 'hover:shadow-md'
              }`}
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-cream">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <ProductArt product={p} />
                )}
              </div>
              <div className="p-2.5">
                <p className="truncate font-display text-sm font-medium text-ink-950">{p.name}</p>
                <p className="text-[11px] text-ink-500">{formatINR(p.price)}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function StudioInner() {
  const {
    selection,
    setSize,
    reset,
    summary,
    collection,
    setCollection,
    productId,
    setProductId,
    loadSelection,
  } = useStudio();
  const { session, authReady, showToast, addToCart } = useShop();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'2d' | '3d'>('2d');
  const [busy, setBusy] = useState<'save' | 'bag' | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [pending, setPending] = useState<Product | null>(null);
  const initialised = useRef(false);

  const productParam = params.get('product');
  const designParam = params.get('design');
  const sizeParam = params.get('size');

  // Load the piece / saved design the page was opened with (once).
  useEffect(() => {
    if (initialised.current) return;
    if (designParam && !authReady) return;
    initialised.current = true;

    const applyProduct = async (id: string) => {
      const p = await fetchProduct(id).catch(() => null);
      if (p) {
        setCollection(p.collection);
        setProductId(p.id);
        setPending(p);
      }
    };

    if (designParam && session) {
      supabase
        .from('customizations')
        .select('*')
        .eq('id', designParam)
        .maybeSingle()
        .then(async ({ data }) => {
          if (!data) return;
          const row = data as unknown as Customization;
          loadSelection(selectionFromRow(row));
          if (row.product_id) await applyProduct(row.product_id);
          else if (row.collection) setCollection(row.collection);
          showToast('Design loaded');
        });
    } else if (productParam) {
      void applyProduct(productParam).then(() => {
        if (sizeParam) setSize(sizeParam);
      });
    } else {
      const c = params.get('collection') as CollectionKey | null;
      if (c && COLLECTION_KEYS.includes(c)) setCollection(c);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, session]);

  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    fetchCustomizableProducts(collection)
      .then((list) => {
        if (!active) return;
        setProducts(list);
        setLoadingProducts(false);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, [collection]);

  // Default to the first piece when nothing has been chosen.
  useEffect(() => {
    if (!loadingProducts && !productId && products.length && !productParam && !designParam) {
      setProductId(products[0].id);
    }
  }, [loadingProducts, productId, products, productParam, designParam, setProductId]);

  const selectedProduct =
    products.find((p) => p.id === productId) ?? (pending?.id === productId ? pending : null);

  const requireSession = (): boolean => {
    if (session) return true;
    showToast('Sign in to continue');
    const next = productId ? `/studio?product=${productId}` : '/studio';
    navigate(`/auth?next=${encodeURIComponent(next)}`);
    return false;
  };

  const insertCustomization = async (title: string, withProduct: boolean) => {
    const row = selectionToRow(
      selection,
      title,
      withProduct ? productId : null,
      collection
    );
    return supabase.from('customizations').insert(row).select('id').single();
  };

  const saveDesign = async () => {
    if (!requireSession()) return;
    setBusy('save');
    const title = `${selectedProduct?.name ?? collection} — ${new Date().toLocaleDateString('en-IN')}`;
    const { error } = await insertCustomization(title, true);
    setBusy(null);
    if (error) showToast('Could not save the design — please try again');
    else showToast('Design saved to your account');
  };

  const addToBag = async () => {
    if (!selectedProduct) {
      showToast('Choose a piece to customize first');
      return;
    }
    if (!selection.size) {
      showToast('Please choose a size');
      return;
    }
    if (!requireSession()) return;
    setBusy('bag');
    const { data, error } = await insertCustomization(`${selectedProduct.name} — custom`, true);
    if (error || !data) {
      setBusy(null);
      showToast('Could not save your design — please try again');
      return;
    }
    const res = await addToCart({
      productId: selectedProduct.id,
      size: selection.size,
      quantity: 1,
      customizationId: (data as { id: string }).id,
    });
    setBusy(null);
    if (res.error) showToast(res.error);
    else navigate('/cart');
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label-caps">Customization Studio</p>
          <h1 className="mt-1 font-display text-4xl font-medium text-ink-950">Design your piece</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500">
            Choose a piece, a fabric and your design details. The mannequin stays fixed while the
            garment changes live in both the 2D and 3D previews.
          </p>
        </div>
        <button onClick={reset} className="btn-ghost self-start md:self-auto">
          Clear all
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(320px,440px)_1fr]">
        {/* Preview column */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="card p-4">
            <div className="mb-4 flex gap-1 rounded-sm border border-ink-200 p-0.5">
              {(
                [
                  ['2d', Layers, '2D view'],
                  ['3d', Rotate3d, '3D view'],
                ] as const
              ).map(([key, Icon, label]) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-widest2 transition-colors ${
                    mode === key ? 'bg-ink-950 text-ivory' : 'text-ink-500 hover:text-ink-950'
                  }`}
                >
                  <Icon size={13} /> {label}
                </button>
              ))}
            </div>
            <div className="h-[560px]">
              {mode === '2d' ? (
                <Mannequin2dPreview />
              ) : (
                <Suspense fallback={<div className="animate-shimmer h-full rounded-sm" />}>
                  <Mannequin3dPreview />
                </Suspense>
              )}
            </div>

            <div className="mt-4 border-t border-ink-100 pt-4">
              <p className="label-caps">Size (standard XS–XXXL)</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SIZE_ORDER.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(selection.size === s ? null : s)}
                    className={`h-9 w-11 rounded-sm border text-xs transition-colors ${
                      selection.size === s
                        ? 'border-ink-950 bg-ink-950 text-ivory'
                        : 'border-ink-200 text-ink-600 hover:border-ink-950'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-ink-100 pt-4">
              <p className="label-caps">Your selections</p>
              <ul className="mt-2 space-y-1.5">
                {summary.map((line) => (
                  <li key={line.label} className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="text-ink-400">{line.label}</span>
                    <span
                      className={`text-right ${
                        line.status === 'selected' ? 'font-medium text-ink-800' : 'italic text-ink-400'
                      }`}
                    >
                      {line.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-ink-100 pt-4">
              <div className="flex items-baseline justify-between">
                <p className="text-xs text-ink-500">{selectedProduct?.name ?? 'No piece selected'}</p>
                <p className="font-display text-2xl text-ink-950">
                  {selectedProduct ? formatINR(selectedProduct.price) : '—'}
                </p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => void saveDesign()}
                  disabled={busy !== null}
                  className="btn-outline px-3"
                >
                  <Bookmark size={15} /> {busy === 'save' ? 'Saving…' : 'Save'}
                </button>
                <button
                  onClick={() => void addToBag()}
                  disabled={busy !== null}
                  className="btn-gold px-3"
                >
                  <ShoppingBag size={15} /> {busy === 'bag' ? 'Adding…' : 'Add to bag'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Selection column */}
        <div className="space-y-12">
          <PiecePicker products={products} loading={loadingProducts} />
          <div className="border-t border-ink-100 pt-10">
            <MaterialGallery />
          </div>
          <div className="border-t border-ink-100 pt-10">
            <DesignGallery collection={collection} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Studio() {
  const [params] = useSearchParams();
  const c = params.get('collection') as CollectionKey | null;
  const initial = c && COLLECTION_KEYS.includes(c) ? c : 'SR FIORA';
  return (
    <StudioProvider initialCollection={initial}>
      <StudioInner />
    </StudioProvider>
  );
}
