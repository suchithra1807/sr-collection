/*
# Seed catalogue + studio/checkout columns

1. Changes
- `customizations.collection` — remembers which collection a saved design was composed for.
- `order_items.customization_summary` — plain-text snapshot of the customization at order time,
  so an order stays readable even if the customer later deletes the saved design.
- Seeds the SR Collection catalogue (idempotent: skips any product whose name already exists).

2. Notes
- Prices are whole rupees. SR AVELLE pieces are Rs 1,299 (material + standard customization included).
- Product images are left empty; the storefront draws an illustrated preview until photographs are added
  (update `products.images` with image URLs and they will be used automatically).
*/

ALTER TABLE customizations ADD COLUMN IF NOT EXISTS collection text;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS customization_summary text;

INSERT INTO products (collection, name, description, price, colors, tags, is_customizable, sort_order)
SELECT v.collection, v.name, v.description, v.price, v.colors, v.tags, v.is_customizable, v.sort_order
FROM (VALUES
  ('SR FIORA', 'Rosalind Floral Frock', 'A twirl-ready frock in hand-blocked rose cotton silk with a fitted bodice and a gently flared skirt.', 1899, ARRAY['Rose']::text[], ARRAY['frock','floral','party','fabric:mat-rose-floral','look:neck=sweetheart','look:hand=cap','look:sleeve=puff','look:bottom=flared']::text[], true, 1),
  ('SR FIORA', 'Aurelia Tiered Frock', 'Gathered tiers in rich emerald brocade with gold zari motifs — made for festive evenings.', 2299, ARRAY['Emerald']::text[], ARRAY['frock','festive','tiered','fabric:mat-emerald-brocade','look:neck=round','look:hand=short','look:sleeve=puff','look:bottom=tiered']::text[], true, 2),
  ('SR FIORA', 'Seraphina Velvet Frock', 'Plush wine velvet with a square neckline and full sleeves. Warm, regal and impossible to miss.', 2499, ARRAY['Wine']::text[], ARRAY['frock','velvet','winter','fabric:mat-wine-velvet','look:neck=square','look:hand=full','look:sleeve=bishop','look:bottom=aline']::text[], true, 3),
  ('SR FIORA', 'Celestine Georgette Frock', 'Fluid midnight georgette with a boat neck and a high-low hem that moves beautifully.', 1799, ARRAY['Midnight']::text[], ARRAY['frock','georgette','evening','fabric:mat-midnight-georgette','look:neck=boat','look:hand=elbow','look:sleeve=plain','look:bottom=highlow']::text[], true, 4),
  ('SR FIORA', 'Primrose Polka Frock', 'Playful coral polka dots on soft cotton with flutter sleeves.', 1599, ARRAY['Coral']::text[], ARRAY['frock','polka','casual','fabric:mat-coral-polka','look:neck=round','look:hand=cap','look:sleeve=flutter','look:bottom=aline']::text[], true, 5),
  ('SR FIORA', 'Lumi Chanderi Frock', 'Featherlight ivory chanderi with a delicate sheen and a graceful flare.', 2199, ARRAY['Ivory']::text[], ARRAY['frock','chanderi','festive','fabric:mat-ivory-chanderi','look:neck=v','look:hand=three-quarter','look:sleeve=plain','look:bottom=flared']::text[], true, 6),
  ('SR AVELLE', 'Sage Gingham Co-ord', 'Fresh sage gingham cotton. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Sage']::text[], ARRAY['co-ord','gingham','everyday','fabric:mat-sage-gingham','look:neck=square','look:hand=short','look:sleeve=puff','look:bottom=aline']::text[], true, 10),
  ('SR AVELLE', 'Indigo Ikat Co-ord', 'Hand-woven look ikat in indigo and cream. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Indigo']::text[], ARRAY['co-ord','ikat','festive','fabric:mat-indigo-ikat','look:neck=boat','look:hand=elbow','look:sleeve=plain','look:bottom=flared']::text[], true, 11),
  ('SR AVELLE', 'Blush Stripe Co-ord', 'Breathable blush linen stripe. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Blush']::text[], ARRAY['co-ord','stripe','summer','fabric:mat-blush-stripe','look:neck=v','look:hand=cap','look:sleeve=flutter','look:bottom=aline']::text[], true, 12),
  ('SR AVELLE', 'Mustard Bandhani Co-ord', 'Traditional bandhani dots in warm mustard. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Mustard']::text[], ARRAY['co-ord','bandhani','festive','fabric:mat-mustard-bandhani','look:neck=round','look:hand=three-quarter','look:sleeve=bell','look:bottom=tiered']::text[], true, 13),
  ('SR AVELLE', 'Teal Paisley Co-ord', 'Smooth rayon with a warm paisley print. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Teal']::text[], ARRAY['co-ord','paisley','party','fabric:mat-teal-paisley','look:neck=sweetheart','look:hand=short','look:sleeve=puff','look:bottom=highlow']::text[], true, 14),
  ('SR AVELLE', 'Charcoal Crepe Co-ord', 'Structured matte crepe in charcoal. A co-ord set with a matching top and skirt. Includes your chosen material, standard customization and standard sizes XS–XXXL.', 1299, ARRAY['Charcoal']::text[], ARRAY['co-ord','crepe','work','fabric:mat-charcoal-crepe','look:neck=mandarin','look:hand=full','look:sleeve=plain','look:bottom=straight']::text[], true, 15),
  ('SR ZIVELLE', 'Kiran Bandhani Kurti', 'A crisp short kurti in mustard bandhani with side slits.', 999, ARRAY['Mustard']::text[], ARRAY['kurti','bandhani','festive','fabric:mat-mustard-bandhani','look:neck=mandarin','look:hand=three-quarter','look:sleeve=plain','look:bottom=slit']::text[], true, 20),
  ('SR ZIVELLE', 'Meher Floral Kurti', 'Rose-printed cotton silk kurti with a V neck and an easy A-line fall.', 1099, ARRAY['Rose']::text[], ARRAY['kurti','floral','day','fabric:mat-rose-floral','look:neck=v','look:hand=elbow','look:sleeve=plain','look:bottom=aline']::text[], true, 21),
  ('SR ZIVELLE', 'Noor Ikat Kurti', 'Contemporary indigo ikat with bell sleeves.', 1199, ARRAY['Indigo']::text[], ARRAY['kurti','ikat','day','fabric:mat-indigo-ikat','look:neck=boat','look:hand=three-quarter','look:sleeve=bell','look:bottom=straight']::text[], true, 22),
  ('SR ZIVELLE', 'Tara Stripe Kurti', 'Light blush stripe linen kurti, perfect for work and weekends.', 899, ARRAY['Blush']::text[], ARRAY['kurti','stripe','work','fabric:mat-blush-stripe','look:neck=round','look:hand=short','look:sleeve=plain','look:bottom=slit']::text[], true, 23),
  ('SR ZIVELLE', 'Zoya Brocade Kurti', 'Emerald brocade kurti with gold zari for evenings out.', 1399, ARRAY['Emerald']::text[], ARRAY['kurti','brocade','evening','fabric:mat-emerald-brocade','look:neck=square','look:hand=full','look:sleeve=bishop','look:bottom=aline']::text[], true, 24),
  ('SR ZIVELLE', 'Anaya Paisley Kurti', 'Teal paisley rayon with a mandarin collar.', 1049, ARRAY['Teal']::text[], ARRAY['kurti','paisley','day','fabric:mat-teal-paisley','look:neck=mandarin','look:hand=elbow','look:sleeve=plain','look:bottom=straight']::text[], true, 25),
  ('MOTHER & DAUGHTER', 'Rose Garden Twinning Set', 'Priced as a twinning set for mother and daughter. Matching rose-floral frocks for both of you.', 3799, ARRAY['Rose']::text[], ARRAY['twinning','floral','celebration','fabric:mat-rose-floral','look:neck=sweetheart','look:hand=cap','look:sleeve=puff','look:bottom=flared']::text[], true, 30),
  ('MOTHER & DAUGHTER', 'Emerald Festive Twinning Set', 'Priced as a twinning set for mother and daughter. Banarasi brocade in emerald with zari detail.', 4499, ARRAY['Emerald']::text[], ARRAY['twinning','brocade','festive','fabric:mat-emerald-brocade','look:neck=round','look:hand=short','look:sleeve=puff','look:bottom=tiered']::text[], true, 31),
  ('MOTHER & DAUGHTER', 'Ivory Chanderi Twinning Set', 'Priced as a twinning set for mother and daughter. Soft ivory chanderi, ideal for pujas and weddings.', 3999, ARRAY['Ivory']::text[], ARRAY['twinning','chanderi','wedding','fabric:mat-ivory-chanderi','look:neck=v','look:hand=three-quarter','look:sleeve=plain','look:bottom=flared']::text[], true, 32),
  ('MOTHER & DAUGHTER', 'Coral Polka Twinning Set', 'Priced as a twinning set for mother and daughter. Playful coral polka cotton for everyday twinning.', 3299, ARRAY['Coral']::text[], ARRAY['twinning','polka','casual','fabric:mat-coral-polka','look:neck=round','look:hand=cap','look:sleeve=flutter','look:bottom=aline']::text[], true, 33)
) AS v(collection, name, description, price, colors, tags, is_customizable, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.name = v.name);
