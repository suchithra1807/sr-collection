import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Search, ShoppingBag, User, Menu, X } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { COLLECTIONS } from '@/lib/types';

export default function Header() {
  const { user, cartCount, wishlist } = useShop();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-[12px] uppercase tracking-widest2 transition-colors ${
      isActive ? 'text-gold-600' : 'text-ink-700 hover:text-gold-600'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-ivory/95 backdrop-blur">
      {/* Announcement */}
      <div className="bg-ink-950 py-2 text-center">
        <p className="text-[10px] uppercase tracking-widest2 text-gold-300">
          Complimentary standard customization on every SR AVELLE co-ord set
        </p>
      </div>

      <div className="container-page flex items-center justify-between gap-4 py-4">
        <button
          className="p-1 text-ink-800 lg:hidden"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="flex flex-col items-center lg:items-start">
          <span className="font-display text-2xl font-semibold tracking-[0.18em] text-ink-950">
            SR COLLECTION
          </span>
          <span className="hidden text-[9px] uppercase tracking-widest2 text-gold-600 sm:block">
            Made-to-measure · Since 2024
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/shop" className={navLinkClass} end>
            All
          </NavLink>
          {COLLECTIONS.map((c) => (
            <NavLink
              key={c.key}
              to={`/shop?collection=${encodeURIComponent(c.key)}`}
              className={navLinkClass}
            >
              {c.label}
            </NavLink>
          ))}
          <NavLink to="/studio" className={navLinkClass}>
            Studio
          </NavLink>
        </nav>

        <div className="flex items-center gap-1">
          <button
            className="p-2 text-ink-800 transition-colors hover:text-gold-600"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search"
          >
            <Search size={20} strokeWidth={1.5} />
          </button>
          <Link
            to="/wishlist"
            className="relative p-2 text-ink-800 transition-colors hover:text-gold-600"
            aria-label="Wishlist"
          >
            <Heart size={20} strokeWidth={1.5} />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-wine-600 text-[9px] font-medium text-ivory">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            to="/cart"
            className="relative p-2 text-ink-800 transition-colors hover:text-gold-600"
            aria-label="Shopping bag"
          >
            <ShoppingBag size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink-950 text-[9px] font-medium text-ivory">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            to={user ? '/account' : '/auth'}
            className="p-2 text-ink-800 transition-colors hover:text-gold-600"
            aria-label="Account"
          >
            <User size={20} strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-ink-100 bg-ivory">
          <form onSubmit={submitSearch} className="container-page flex gap-3 py-3">
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search frocks, co-ord sets, kurtis…"
              className="input"
            />
            <button type="submit" className="btn-primary shrink-0">
              Search
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav className="border-t border-ink-100 bg-ivory lg:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <Link to="/shop" onClick={() => setMenuOpen(false)} className="py-2.5 text-sm uppercase tracking-widest2 text-ink-800">
              All pieces
            </Link>
            {COLLECTIONS.map((c) => (
              <Link
                key={c.key}
                to={`/shop?collection=${encodeURIComponent(c.key)}`}
                onClick={() => setMenuOpen(false)}
                className="py-2.5 text-sm uppercase tracking-widest2 text-ink-800"
              >
                {c.label}
              </Link>
            ))}
            <Link to="/studio" onClick={() => setMenuOpen(false)} className="py-2.5 text-sm uppercase tracking-widest2 text-ink-800">
              Customization Studio
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
