# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Visitors / prospective clients** of an independent optical store (French-speaking, mobile-first browsing). Mixed clientele: people looking for a designer or rare frame, and everyday customers (families, working adults, children) who need glasses and good advice. Their job on the site: browse frames, check price and availability, then contact the store (WhatsApp, phone, form) or come in.
- **Store owner / staff** using the admin to keep the catalogue, homepage, store info and contact requests up to date without touching code.

## Product Purpose
A showcase and contact website for one optical store. No online payment: the site exists to make visitors want to come in or get in touch about a specific frame. Success = qualified contacts (WhatsApp clicks, calls, form requests tied to a product) and visits to the store.

## Positioning
An independent optician that combines what chains rarely do together (confirmed by the owner):
- eye examination / measurements done on site by an optician;
- an in-house workshop: fitting, mounting, adjustment and repair;
- a selection of rare / designer brands not found elsewhere in town;
- personal style advice — choosing the frame for the face and the person.
Offer is **mixed**: a premium designer selection is put forward, alongside accessible everyday frames.

## Operating Context
- Conversion through WhatsApp (pre-filled message with product name, reference, URL), phone call, contact form, Google Maps visit.
- Content is entirely managed in the admin (products, images, categories, brands, collections, homepage sections, store settings, colours).
- French is the default language; Arabic / RTL is prepared for later.

## Capabilities and Constraints
- Stack: Next.js 16 (App Router, Cache Components), Tailwind v4, Supabase (DB, Auth, Storage), Framer Motion. Deployed on Vercel.
- No checkout. No generative AI.
- **Virtual try-on (added at the owner's request, Dec 2026):** visitors can put frames on their own face (live camera or photo). Frames are placed automatically with on-device face/eye landmark detection running only in the browser, then adjusted by hand. Photos and video never leave the device and are never stored or sent; no face recognition or identification. A drawn mannequin lets visitors try without a photo. Face-shape suggestions are indicative advice, to be confirmed with the optician.
- **Store name, city, address, phone, logo: not decided yet** — the design must work with any name entered later in the admin (currently the placeholder "Votre opticien").

## Brand Commitments
None binding yet (no logo, no name, no palette imposed by the owner). The original brief listed a warm neutral palette (#F8F7F4 / #EFECE6 / #171717 / #77736D / #A78C69 / #E7E3DC) and editorial serif + sans typography; colours remain configurable in the admin.

## Evidence on Hand
- No real product photos, store photos, team photos, testimonials, press or statistics yet. Demo catalogue (`supabase/seed.sql`) is fictional and uses temporary Unsplash photos.
- Must not fabricate: store name, address, brands carried, reviews, years of experience, customer counts or any statistic.

## Product Principles
0. Trying comes before buying: the visitor should see a frame on a face (theirs or the mannequin's) before being asked to decide.
1. The frame is the hero: product imagery and its details come before decoration.
2. Every page leads to a human: an optician to ask, a frame to reserve, a time to come in.
3. Expertise is shown through precise, factual detail (measurements, materials, services), never through invented claims.
4. Premium without exclusion: designer pieces and everyday frames live in the same calm, confident space.
5. The owner can keep it alive alone: everything visible is editable in the admin.

## Accessibility & Inclusion
WCAG 2.1 AA target: readable contrast on photos, keyboard access, reduced motion respected, touch targets on mobile.
