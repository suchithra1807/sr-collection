import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, LogOut, Package, Scissors, Trash2 } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { supabase } from '@/lib/supabase';
import { formatINR, type CollectionKey, type Customization, type Order, type Product } from '@/lib/types';
import GarmentSvg from '@/components/garment/GarmentSvg';
import { getMaterial } from '@/config/materialConfig';
import {
  fabricFromMaterial,
  garmentTypeFor,
  resolveLook,
  selectionFromRow,
  summaryText,
} from '@/lib/studioLook';

export default function Account() {
  const { user, session, signOut, authReady, wishlist } = useShop();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') ?? 'orders';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    supabase
      .from('orders')
      .select('*, items:order_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data ?? []) as unknown as Order[]);
        setLoading(false);
      });
  }, [session]);

  if (!authReady) {
    return <div className="container-page py-24 text-center text-sm text-ink-400">Loading…</div>;
  }

  if (!session) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-3xl text-ink-950">My account</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
          Sign in to view orders, saved designs and your wishlist.
        </p>
        <Link to="/auth?next=/account" className="btn-primary mt-6">
          Sign in
        </Link>
      </div>
    );
  }

  const tabs = [
    { key: 'orders', label: 'Orders', icon: Package },
    { key: 'designs', label: 'Saved designs', icon: Scissors },
    { key: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="container-page py-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-caps">My account</p>
          <h1 className="mt-1 font-display text-4xl font-medium text-ink-950">
            Hello{user?.email ? `, ${user.email.split('@')[0]}` : ''}
          </h1>
        </div>
        <button onClick={() => void signOut()} className="btn-ghost">
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <div className="mt-8 flex gap-1 border-b border-ink-100">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setParams({ tab: t.key }, { replace: true })}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs uppercase tracking-widest2 transition-colors ${
              tab === t.key
                ? 'border-gold-600 text-ink-950'
                : 'border-transparent text-ink-400 hover:text-ink-800'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'orders' &&
          (loading ? (
            <div className="animate-shimmer h-40 rounded-sm" />
          ) : orders.length === 0 ? (
            <EmptyBlock
              title="No orders yet"
              text="Your orders will appear here once you make your first purchase."
              cta="Browse the boutique"
            />
          ) : (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="card p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="font-medium text-ink-950">{o.order_number}</p>
                      <p className="text-xs text-ink-400">
                        {new Date(o.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-ink-950">{formatINR(o.total)}</p>
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[10px] uppercase tracking-widest2 text-gold-800">
                        {o.status}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-1.5 border-t border-ink-100 pt-3 text-sm text-ink-600">
                    {(o.items ?? []).map((it) => (
                      <li key={it.id} className="flex justify-between gap-3">
                        <span>
                          {it.product_name} × {it.quantity}
                          {it.size ? ` · ${it.size}` : ''}
                          {it.customization_summary && (
                            <span className="mt-0.5 block text-[11px] text-ink-400">
                              {it.customization_summary}
                            </span>
                          )}
                        </span>
                        <span>{formatINR(it.unit_price * it.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ))}

        {tab === 'designs' && <SavedDesigns />}
        {tab === 'wishlist' && (
          <div>
            <p className="text-sm text-ink-500">
              {wishlist.length} saved {wishlist.length === 1 ? 'piece' : 'pieces'}
            </p>
            <Link to="/wishlist" className="btn-outline mt-4">
              Open wishlist
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyBlock({ title, text, cta }: { title: string; text: string; cta: string }) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <h3 className="font-display text-2xl text-ink-950">{title}</h3>
      <p className="mt-2 text-sm text-ink-500">{text}</p>
      <Link to="/shop" className="btn-primary mt-6">
        {cta}
      </Link>
    </div>
  );
}

function SavedDesigns() {
  const [designs, setDesigns] = useState<(Customization & { product?: Product | null })[]>([]);
  const [loading, setLoading] = useState(true);
  const { session, showToast } = useShop();

  useEffect(() => {
    if (!session) return;
    supabase
      .from('customizations')
      .select('*, product:products(id, name, collection, tags, price, images)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setDesigns((data ?? []) as unknown as typeof designs);
        setLoading(false);
      });
  }, [session]);

  const remove = async (id: string) => {
    const { error } = await supabase.from('customizations').delete().eq('id', id);
    if (error) showToast('Could not delete the design');
    else {
      setDesigns((d) => d.filter((x) => x.id !== id));
      showToast('Design deleted');
    }
  };

  if (loading) return <div className="animate-shimmer h-40 rounded-sm" />;
  if (designs.length === 0)
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <h3 className="font-display text-2xl text-ink-950">No saved designs</h3>
        <p className="mt-2 text-sm text-ink-500">Compose a look in the studio and save it here.</p>
        <Link to="/studio" className="btn-primary mt-6">
          Open the studio
        </Link>
      </div>
    );

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {designs.map((d) => {
        const sel = selectionFromRow(d);
        const collection = (d.product?.collection ?? d.collection ?? 'SR FIORA') as CollectionKey;
        return (
          <li key={d.id} className="card overflow-hidden">
            <div className="aspect-[4/3] bg-gradient-to-b from-cream to-sand/60">
              <GarmentSvg
                type={garmentTypeFor(collection)}
                look={resolveLook(sel)}
                fabric={fabricFromMaterial(getMaterial(sel.materialId))}
                twin={collection === 'MOTHER & DAUGHTER'}
                viewBox={collection === 'MOTHER & DAUGHTER' ? '20 15 320 510' : '35 15 230 510'}
                className="h-full w-full p-2"
                title={d.title}
              />
            </div>
            <div className="p-5">
              <p className="font-medium text-ink-950">{d.title}</p>
              <p className="mt-1 text-xs text-ink-400">
                {new Date(d.created_at).toLocaleDateString('en-IN')}
                {d.size ? ` · Size ${d.size}` : ''}
              </p>
              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-ink-500">
                {summaryText({ ...sel, size: null }) || 'No options chosen yet'}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <Link to={`/studio?design=${d.id}`} className="btn-ghost px-0 text-gold-700">
                  Continue editing
                </Link>
                <button
                  onClick={() => void remove(d.id)}
                  className="flex items-center gap-1 text-xs text-ink-400 transition-colors hover:text-wine-600"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
