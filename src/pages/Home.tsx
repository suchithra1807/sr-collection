import { Link } from 'react-router-dom';
import { ArrowRight, Ruler, Sparkles, Truck } from 'lucide-react';
import { COLLECTIONS } from '@/lib/types';

const collectionArt: Record<string, string> = {
  'SR FIORA': '#9c3b42',
  'SR AVELLE': '#6f8570',
  'SR ZIVELLE': '#a56e2f',
  'MOTHER & DAUGHTER': '#593a20',
};

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 text-ivory">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #c08b3c 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-52 -left-32 h-[30rem] w-[30rem] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #9c3b42 0%, transparent 70%)' }}
        />
        <div className="container-page relative flex flex-col items-center py-24 text-center md:py-36">
          <p className="animate-fade-up text-[11px] uppercase tracking-widest2 text-gold-400">
            Boutique made-to-measure wear
          </p>
          <h1 className="mt-6 max-w-3xl animate-fade-up font-display text-5xl font-medium leading-[1.1] md:text-7xl">
            Crafted around you,
            <span className="block italic text-gold-300">stitched for your story.</span>
          </h1>
          <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-ink-200">
            Choose your fabric, your neckline, your finish — and watch it come together on your
            personal mannequin in the SR Collection studio.
          </p>
          <div className="mt-10 flex animate-fade-up flex-col gap-3 sm:flex-row">
            <Link to="/shop" className="btn-gold">
              Explore collections
            </Link>
            <Link
              to="/studio"
              className="btn border border-ivory/40 text-ivory hover:bg-ivory hover:text-ink-950"
            >
              Open the studio
            </Link>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="container-page py-20">
        <div className="text-center">
          <p className="label-caps">The Collections</p>
          <h2 className="mt-2 font-display text-4xl font-medium text-ink-950">
            Four worlds, one atelier
          </h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.key}
              to={`/shop?collection=${encodeURIComponent(c.key)}`}
              className="group relative overflow-hidden rounded-sm"
            >
              <div
                className="flex aspect-[3/4] flex-col justify-end p-6 transition-transform duration-500 group-hover:scale-[1.02]"
                style={{
                  background: `linear-gradient(160deg, ${c.accent} 0%, #1c1a16 130%)`,
                }}
              >
                <p className="text-[10px] uppercase tracking-widest2 text-ivory/70">
                  {c.tagline}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-ivory">{c.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/80">{c.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest2 text-gold-300">
                  Discover <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Studio teaser */}
      <section className="bg-ink-950 py-20 text-ivory">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="label-caps text-gold-400">The Customization Studio</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-tight md:text-5xl">
              Your mannequin.
              <br />
              Your fabric. Your design.
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-ink-200">
              Our studio keeps a fixed mannequin reference while you compose your outfit —
              material, neck, sleeves, back, bottom and stitching details — with a 3D preview
              that follows every choice.
            </p>
            <Link to="/studio" className="btn-gold mt-8">
              Start customizing
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Sparkles, title: 'Materials', text: 'Curated fabric library with colour, pattern and availability.' },
              { icon: Ruler, title: 'Designs', text: 'Neck, sleeve, back, bottom & stitching options.' },
              { icon: Truck, title: 'To your door', text: 'Made-to-measure, delivered across India.' },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-sm border border-ink-800 bg-ink-900 p-5"
              >
                <f.icon size={22} strokeWidth={1.4} className="text-gold-400" />
                <h3 className="mt-3 font-display text-lg">{f.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-300">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AVELLE price note */}
      <section className="container-page py-20">
        <div className="card mx-auto max-w-3xl p-10 text-center">
          <p className="label-caps">SR AVELLE · Co-ord Sets</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-ink-950">
            One price. Everything included.
          </h2>
          <p className="mt-4 font-display text-5xl text-gold-600">₹1,299</p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-500">
            Every SR AVELLE co-ord set includes your chosen material, standard customization and
            standard sizes XS to XXXL. Delivery charges are additional and shown at checkout.
          </p>
          <Link to="/shop?collection=SR%20AVELLE" className="btn-primary mt-8">
            Shop SR AVELLE
          </Link>
        </div>
      </section>
    </div>
  );
}
