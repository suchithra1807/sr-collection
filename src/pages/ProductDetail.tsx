import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Package, Scissors, ShoppingBag } from 'lucide-react';
import { fetchProduct } from '@/lib/catalog';
import { formatINR, SIZE_ORDER, type Product } from '@/lib/types';
import { useShop } from '@/context/ShopContext';
import ProductArt from '@/components/ProductArt';
import { COLLECTIONS } from '@/lib/types';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<'front' | 'back'>('front');
  const { addToCart, wishlistIds, toggleWishlist, showToast, session } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    if (!id) return;
    fetchProduct(id)
      .then((p) => setProduct(p))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container-page grid gap-10 py-16 lg:grid-cols-2">
        <div className="animate-shimmer aspect-[3/4] rounded-sm" />
        <div className="animate-shimmer h-96 rounded-sm" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-3xl">Piece not found</h1>
        <Link to="/shop" className="btn-primary mt-6">
          Back to boutique
        </Link>
      </div>
    );
  }

  const saved = wishlistIds.has(product.id);
  const isMotherDaughter = product.collection === 'MOTHER & DAUGHTER';
  const collection = COLLECTIONS.find((c) => c.key === product.collection);

  const handleAdd = async () => {
    if (!size) {
      showToast('Please choose a size first');
      return;
    }
    setBusy(true);
    const { error } = await addToCart({
      productId: product.id,
      size,
      quantity: 1,
      customizationId: null,
    });
    setBusy(false);
    if (error) {
      showToast(error);
      if (!session) navigate(`/auth?next=${encodeURIComponent(`/product/${product.id}`)}`);
    }
  };

  const openStudio = () => {
    const q = new URLSearchParams({ product: product.id });
    if (size) q.set('size', size);
    navigate(`/studio?${q.toString()}`);
  };

  return (
    <div className="container-page py-12">
      <nav className="text-xs text-ink-400">
        <Link to="/shop" className="hover:text-gold-600">
          Boutique
        </Link>
        <span className="mx-2">/</span>
        <Link
          to={`/shop?collection=${encodeURIComponent(product.collection)}`}
          className="hover:text-gold-600"
        >
          {product.collection}
        </Link>
      </nav>

      <div className="mt-6 grid gap-12 lg:grid-cols-2">
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-sm bg-cream">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <ProductArt product={product} view={view} />
            )}
          </div>
          {!product.images?.[0] && (
            <div className="mt-3 flex items-center justify-between">
              <div className="flex gap-1 rounded-sm border border-ink-200 p-0.5">
                {(['front', 'back'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-4 py-1.5 text-[11px] uppercase tracking-widest2 transition-colors ${
                      view === v ? 'bg-ink-950 text-ivory' : 'text-ink-500 hover:text-ink-950'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <span className="text-[10px] uppercase tracking-widest2 text-ink-400">
                Illustrated preview
              </span>
            </div>
          )}
        </div>

        <div>
          <p className="label-caps">{collection?.tagline}</p>
          <h1 className="mt-2 font-display text-4xl font-medium text-ink-950">{product.name}</h1>
          <p className="mt-3 text-2xl font-medium text-ink-900">{formatINR(product.price)}</p>
          <p className="mt-6 leading-relaxed text-ink-600">{product.description}</p>

          {product.collection === 'SR AVELLE' && (
            <div className="mt-6 rounded-sm border border-sage-100 bg-sage-100/50 p-4 text-sm text-sage-700">
              Includes material, standard customization and standard sizes XS–XXXL for ₹1,299.
              Delivery charges are additional at checkout.
            </div>
          )}
          {isMotherDaughter && (
            <div className="mt-6 rounded-sm border border-gold-200 bg-gold-50 p-4 text-sm text-gold-800">
              From the Mother & Daughter collection — a dedicated twinning line kept separate from
              all other SR collections.
            </div>
          )}

          <div className="mt-8">
            <p className="label-caps">Select size</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`h-10 w-12 rounded-sm border text-sm transition-colors ${
                    size === s
                      ? 'border-ink-950 bg-ink-950 text-ivory'
                      : 'border-ink-200 text-ink-700 hover:border-ink-950'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              disabled={busy}
              onClick={() => void handleAdd()}
              className="btn-primary flex-1"
            >
              <ShoppingBag size={16} /> Add to bag
            </button>
            {product.is_customizable && (
              <button
                disabled={busy}
                onClick={openStudio}
                className="btn-gold flex-1"
              >
                <Scissors size={16} /> Customize in studio
              </button>
            )}
            <button
              onClick={() => void toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`btn border px-4 ${
                saved ? 'border-wine-600 text-wine-600' : 'border-ink-200 text-ink-600'
              }`}
            >
              <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="mt-10 space-y-4 border-t border-ink-100 pt-8 text-sm text-ink-600">
            <p className="flex items-start gap-3">
              <Scissors size={17} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold-600" />
              Made-to-measure tailoring with your choice of material and design details.
            </p>
            <p className="flex items-start gap-3">
              <Package size={17} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold-600" />
              Dispatched in 10–14 working days. Delivery charges shown at checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
