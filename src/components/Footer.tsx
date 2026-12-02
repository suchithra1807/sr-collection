import { Link } from 'react-router-dom';
import { COLLECTIONS } from '@/lib/types';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-100 bg-ink-950 text-ink-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-semibold tracking-[0.18em] text-ivory">
            SR COLLECTION
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-300">
            Premium made-to-measure ethnic & contemporary wear, tailored to your
            measurements, materials and designs.
          </p>
        </div>
        <div>
          <p className="label-caps text-gold-400">Collections</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {COLLECTIONS.map((c) => (
              <li key={c.key}>
                <Link
                  to={`/shop?collection=${encodeURIComponent(c.key)}`}
                  className="transition-colors hover:text-gold-300"
                >
                  {c.label} — {c.tagline}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-caps text-gold-400">Boutique</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/studio" className="transition-colors hover:text-gold-300">
                Customization Studio
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="transition-colors hover:text-gold-300">
                Wishlist
              </Link>
            </li>
            <li>
              <Link to="/account" className="transition-colors hover:text-gold-300">
                My Account
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="label-caps text-gold-400">Client Care</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-300">
            <li>Mon – Sat, 10am – 7pm IST</li>
            <li>care@srcollection.in</li>
            <li>Delivery charges calculated at checkout</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-800 py-5 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} SR Collection. All rights reserved.
      </div>
    </footer>
  );
}
