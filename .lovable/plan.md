

## Plan: Redesign UI using OCEAN Flow reference style

The reference project uses an ocean-themed design with cyan/teal primary colors, soft gradients, floating animations, rounded cards with subtle borders, and a cleaner modern aesthetic. The current project uses a dark deep-blue/metallic-gold palette. This plan adapts the reference's visual language while keeping all existing functionality.

### What changes

**1. Color palette and CSS tokens (`src/index.css`)**
- Replace deep-blue/graphite/metallic-gold palette with ocean-inspired cyan-blue palette from reference
- Primary: `200 80% 50%` (ocean blue) instead of `220 60% 25%` (deep blue)
- Accent: `195 90% 45%` (teal) instead of `35 45% 55%` (metallic gold)
- Add CSS custom properties: `--gradient-ocean`, `--gradient-hero`, `--gradient-card`, `--gradient-dark`, `--shadow-ocean`
- Add utility classes: `.gradient-ocean`, `.gradient-hero`, `.gradient-dark`, `.shadow-ocean`, `.text-gradient-ocean`
- Add `animate-float` keyframes
- Update dark mode tokens to match reference
- Remove old metallic gradient utilities

**2. Button variants (`src/components/ui/button.tsx`)**
- Add `hero`, `heroOutline` variants from reference (ocean shadow, backdrop blur)
- Add `xl` size (`h-14 rounded-xl px-10 text-lg`)

**3. Header / PublicLayout (`src/components/layouts/PublicLayout.tsx`)**
- Add Waves icon as logo mark (rounded ocean-gradient square + icon) next to "OCEAN" text
- Change border style to `border-border/50` for softer look
- Update footer to match reference style (3-column: logo+name, copyright, social links)

**4. Landing page (`src/pages/Index.tsx`)**
- **Hero**: Replace photo-based hero with gradient-hero background + floating abstract shapes (blurred circles). Centered layout with badge pill, large heading with `text-gradient-ocean`, stats row (3 columns). Use `hero` and `heroOutline` button variants. Remove hero image dependency.
- **Benefits section**: Update cards to use `rounded-xl`, `border-border/50`, `hover:border-primary/30`, `hover:shadow-md` styling from reference
- **Services preview**: Same card style update with ocean colors
- **CTA section**: Replace with dark gradient card (`gradient-dark`) with decorative glows, Waves icon, and `hero` button -- matching FinalCTA from reference

**5. Tailwind config (`tailwind.config.ts`)**
- Remove `metallic`, `metallic-light`, `deep-blue`, `deep-blue-light` color tokens
- Add `float` keyframe animation
- Add `pulse-slow` animation

### Files modified
- `src/index.css`
- `tailwind.config.ts`
- `src/components/ui/button.tsx`
- `src/components/layouts/PublicLayout.tsx`
- `src/pages/Index.tsx`

### What stays the same
- All routes, auth, Supabase integration, operator/admin pages
- Russian copy and ₸ currency
- All other components and pages retain functional behavior (they inherit new colors automatically via CSS vars)

