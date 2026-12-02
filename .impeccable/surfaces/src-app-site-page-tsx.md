---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/essayage/page.tsx","src/app/(site)/boutique/page.tsx","src/app/(site)/produit/[slug]/page.tsx"]
---

# Surface: public storefront (home, catalogue, product, try-on)

Mode: Persuade (home, catalogue, product) / Experience (try-on page). Audience: mixed clientele of an independent optician browsing on phones. Job: find a frame that suits their face. Action: try frames on (try-on), then ask the store about a precise frame (WhatsApp, call, form, booking). Proof on hand: real catalogue data (prices, measurements, shapes, colours), the four confirmed services, the try-on itself. No testimonials or figures may be invented. Store name, city and photos are placeholders managed in the admin; admin keeps its own quiet treatment.

## Direction contract

THESIS: The website is the boutique's fitting mirror: frames are tried on a face, not only shown in a grid. It refuses the category default (hero photo over a row of equal product cards) and both earlier looks (cream editorial serif, green workbench).

OWN-WORLD: Silvered pale ground #EEF0F2 and white panels; deep "tain" ink #0F1216 for dark bands and footer; one accent, "bleu verre" #2B44E8, for actions, focus and selected states, with lens tint #E3E8FF; hairlines #D5DAE0. Type: Schibsted Grotesk, tight bold display, plain body, tabular figures (no mono costume). The oval mirror is the signature container (hero, try-on stage); media corners 12 px; pill-shaped actions.

STORY: The visitor sees a frame on a face at once, understands they can try frames on their own face privately (nothing uploaded), narrows by face shape, then asks the boutique about the frame they liked.

FIRST VIEWPORT: Desktop: left 6 columns, headline, one sentence, primary "Essayer sur mon visage" (to /essayage) and secondary "Voir les montures". Right 6 columns: an oval mirror on its stand with a drawn mannequin wearing a real catalogue frame rendered from its data, four frame chips under it to swap frames, caption with name, measurements and price. Mobile: headline and actions first, mirror right under.

FORM: Fitting mirror — candidate 3 of 7 on the ordered list (Monoyer acuity chart, acetate block colours, fitting mirror, temple inscription, prescription card, 1960s eyewear advertising, optical ray diagrams); raise from candidate 4 (temple inscription): the frame code (lens □ bridge temple) stays on every product. seed:a5651a24b3a7d4fc, re-roll 1 (roll degraded: no challengers, no quality-bar boards). Workshop direction excluded as already built (branch main).

Signature interaction: the try-on mirror — automatic placement from on-device eye landmarks, then drag / scale / rotate by hand; swapping frames slides the new one into place on the face. Motion grammar: one soft reflection sweep across the mirror when it appears; frames settle onto the face; nothing hides content.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
