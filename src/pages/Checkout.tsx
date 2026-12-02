import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Banknote } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { supabase } from '@/lib/supabase';
import { selectionFromRow, summaryText } from '@/lib/studioLook';
import { formatINR, type ShippingAddress } from '@/lib/types';

const emptyAddress: ShippingAddress = {
  full_name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export default function Checkout() {
  const { cart, session, clearCart, refreshCart } = useShop();
  const navigate = useNavigate();
  const [address, setAddress] = useState<ShippingAddress>(emptyAddress);
  const [payment, setPayment] = useState<'cod' | 'upi'>('cod');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-3xl text-ink-950">Checkout</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
          Sign in to complete your order.
        </p>
        <Link to="/auth?next=/checkout" className="btn-primary mt-6">
          Sign in
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-3xl text-ink-950">Nothing to check out</h1>
        <Link to="/shop" className="btn-primary mt-6">
          Browse the boutique
        </Link>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, i) => sum + (i.product?.price ?? 0) * i.quantity, 0);
  const deliveryFee = 149;
  const total = subtotal + deliveryFee;

  const set = (key: keyof ShippingAddress) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(address.phone.replace(/[\s+-]/g, '').slice(-10))) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      setError('Please enter a valid 6-digit PIN code.');
      return;
    }
    setPlacing(true);
    try {
      const orderNumber = `SR${Date.now().toString(36).toUpperCase()}`;
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          status: 'pending',
          total,
          shipping_address: address,
          payment_method: payment,
          order_number: orderNumber,
        })
        .select('id')
        .single();
      if (orderError) throw orderError;

      const items = cart.map((i) => ({
        order_id: order.id,
        product_id: i.product_id,
        product_name: i.product?.name ?? 'Piece',
        product_collection: i.product?.collection ?? '',
        unit_price: i.product?.price ?? 0,
        quantity: i.quantity,
        size: i.size,
        customization_id: i.customization_id,
        customization_summary: i.customization ? summaryText(selectionFromRow(i.customization)) : null,
      }));
      const { error: itemsError } = await supabase.from('order_items').insert(items);
      if (itemsError) throw itemsError;

      await clearCart();
      navigate(`/order-confirmed/${orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place the order. Please try again.');
      await refreshCart();
    } finally {
      setPlacing(false);
    }
  };

  const field = (
    label: string,
    key: keyof ShippingAddress,
    opts: { type?: string; required?: boolean; span?: boolean } = {}
  ) => (
    <div className={opts.span ? 'sm:col-span-2' : ''}>
      <label className="label-caps">{label}</label>
      <input
        className="input mt-1.5"
        type={opts.type ?? 'text'}
        required={opts.required ?? true}
        value={address[key]}
        onChange={set(key)}
      />
    </div>
  );

  return (
    <div className="container-page py-12">
      <p className="label-caps">Secure checkout</p>
      <h1 className="mt-1 font-display text-4xl font-medium text-ink-950">Complete your order</h1>

      <form onSubmit={placeOrder} className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section className="card p-6">
            <h3 className="font-display text-xl font-medium text-ink-950">Delivery address</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field('Full name', 'full_name')}
              {field('Phone', 'phone', { type: 'tel' })}
              {field('Address line 1', 'line1', { span: true })}
              {field('Address line 2 (optional)', 'line2', { required: false, span: true })}
              {field('City', 'city')}
              {field('State', 'state')}
              {field('PIN code', 'pincode')}
            </div>
          </section>

          <section className="card p-6">
            <h3 className="font-display text-xl font-medium text-ink-950">Payment</h3>
            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-sm border p-4 transition-colors ${
                  payment === 'cod' ? 'border-gold-500 bg-gold-50' : 'border-ink-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === 'cod'}
                  onChange={() => setPayment('cod')}
                  className="accent-gold-600"
                />
                <Banknote size={18} className="text-gold-600" />
                <div>
                  <p className="text-sm font-medium text-ink-900">Cash on delivery</p>
                  <p className="text-xs text-ink-500">Pay when your piece arrives</p>
                </div>
              </label>
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-sm border p-4 transition-colors ${
                  payment === 'upi' ? 'border-gold-500 bg-gold-50' : 'border-ink-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === 'upi'}
                  onChange={() => setPayment('upi')}
                  className="accent-gold-600"
                />
                <CreditCard size={18} className="text-gold-600" />
                <div>
                  <p className="text-sm font-medium text-ink-900">UPI on delivery link</p>
                  <p className="text-xs text-ink-500">Our team shares a secure UPI request</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="card p-6">
            <h3 className="font-display text-xl font-medium text-ink-950">Order summary</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {cart.map((i) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span className="text-ink-600">
                    {i.product?.name} × {i.quantity}
                    {i.size ? ` · ${i.size}` : ''}
                    {i.customization_id && <span className="ml-1 text-gold-700">· Customized</span>}
                  </span>
                  <span className="font-medium">{formatINR((i.product?.price ?? 0) * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Delivery</span>
                <span>{formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-medium">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-error-600">{error}</p>}
            <button type="submit" disabled={placing} className="btn-primary mt-6 w-full">
              {placing ? 'Placing order…' : 'Place order'}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-400">
              <CheckCircle2 size={12} className="text-success-600" /> Your details are stored
              securely
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
