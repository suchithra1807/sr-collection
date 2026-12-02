# SR Collection

Boutique storefront (React + Vite + Tailwind + Supabase) with a customization studio.

## Run
1. `cp .env.example .env` and add your Supabase URL + anon key (without it the site runs in read-only preview mode).
2. Apply `supabase/migrations/*` in order (the second one seeds 22 products).
3. `npm install && npm run dev`

## Studio libraries
Built-in vector materials/designs live in `src/config/materialConfig.ts` and `designConfig.ts`.
To use real photos: put files in `public/assets/...` and set `imagePath`/`thumbnail`/`overlay2d`
(see comments in those files and `mannequinConfig.ts` for your own mannequin photo / 3D GLB).
