-- =============================================================================
--  DEMO CONTENT — FOR PREVIEW ONLY
--  ---------------------------------------------------------------------------
--  This file fills the catalogue with *fictional* brands and products and
--  temporary editorial photographs (Unsplash) so that the website can be
--  previewed before the real catalogue is entered.
--
--  ⚠️  Everything below must be replaced by the store's real content from the
--      admin panel (or deleted with the "reset" block at the end of the file)
--      before going live. Brand names here are invented and do NOT represent
--      real partnerships.
-- =============================================================================

-- Categories (real structure, safe to keep) -----------------------------------
insert into public.categories (name, slug, description, sort_order) values
  ('Lunettes de vue', 'lunettes-de-vue', 'Montures optiques pour verres correcteurs, du classique intemporel aux lignes contemporaines.', 10),
  ('Lunettes de soleil', 'lunettes-de-soleil', 'Protection UV et allure affirmée : des solaires pensées pour la lumière de tous les jours.', 20)
on conflict (slug) do nothing;

-- Fictional brands --------------------------------------------------------------
insert into public.brands (name, slug, description, is_featured, sort_order) values
  ('Atelier Nord',  'atelier-nord',  'Marque de démonstration — à remplacer. Lignes architecturales et acétates mats.', true, 10),
  ('Maison Lune',   'maison-lune',   'Marque de démonstration — à remplacer. Formes rondes et métaux fins.', true, 20),
  ('Solenne',       'solenne',       'Marque de démonstration — à remplacer. Solaires généreuses aux teintes chaudes.', true, 30),
  ('Studio Kanji',  'studio-kanji',  'Marque de démonstration — à remplacer. Titane ultra-léger, inspiration japonaise.', true, 40),
  ('Vera Linea',    'vera-linea',    'Marque de démonstration — à remplacer. Classiques italiens revisités.', false, 50)
on conflict (slug) do nothing;

-- Collections ----------------------------------------------------------------------
insert into public.collections (name, slug, eyebrow, description, image_url, is_featured, sort_order) values
  ('Nouvelle collection', 'nouvelle-collection', 'Saison 2026', 'Les dernières montures arrivées en boutique.', 'https://images.unsplash.com/photo-1625591339971-4c9a87a66871?auto=format&fit=crop&w=1600&q=80', true, 10),
  ('Collection solaire', 'collection-solaire', 'Été', 'Des solaires pour accompagner la lumière, de la ville au bord de mer.', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1600&q=80', true, 20),
  ('Collection élégance', 'collection-elegance', 'Intemporel', 'Des lignes fines et des matériaux précieux pour un regard raffiné.', 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1600&q=80', true, 30),
  ('Collection femme', 'collection-femme', 'Femme', 'Une sélection de montures pensées pour elle.', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80', true, 40),
  ('Collection homme', 'collection-homme', 'Homme', 'Des montures structurées au caractère affirmé.', 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=1600&q=80', true, 50)
on conflict (slug) do nothing;

-- Products -----------------------------------------------------------------------------
with b as (select id, slug from public.brands),
     c as (select id, slug from public.categories)
insert into public.products (name, slug, reference, brand_id, category_id, description, price, discount_price, gender,
  frame_shape, frame_material, frame_color, lens_type, frame_width, lens_width, bridge_width, temple_length,
  stock_status, is_published, is_featured, is_new, is_bestseller)
select v.name, v.slug, v.reference, (select id from b where b.slug = v.brand), (select id from c where c.slug = v.category),
  v.description, v.price, v.discount_price, v.gender::public.product_gender, v.shape, v.material, v.color, v.lens,
  v.fw, v.lw, v.bw, v.tl, v.stock::public.stock_status, true, v.featured, v.is_new, v.best
from (values
  ('Orsay',     'orsay',     'AN-1021', 'atelier-nord', 'lunettes-de-vue',    'Monture rectangulaire en acétate mat, charnières flex et branches affinées pour un port quotidien sans pression.', 189.00, null::numeric, 'homme',   'Rectangulaire', 'Acétate', 'Noir',    'Verres correcteurs', 140, 53, 18, 145, 'in_stock',     true,  true,  true),
  ('Lune 02',   'lune-02',   'ML-2002', 'maison-lune',  'lunettes-de-vue',    'Panto en métal fin doré, plaquettes réglables et cerclage délicat : une signature légère et lumineuse.', 215.00, null, 'femme',   'Ronde',         'Métal',   'Doré',    'Verres correcteurs', 132, 48, 21, 140, 'in_stock',     true,  true,  false),
  ('Riviera',   'riviera',   'SO-3110', 'solenne',      'lunettes-de-soleil', 'Solaire oversize en acétate écaille, verres teintés dégradés catégorie 3 avec protection UV400.', 239.00, 199.00, 'femme',   'Papillon',      'Acétate', 'Écaille', 'Verres solaires dégradés', 145, 56, 17, 145, 'in_stock', true,  false, true),
  ('Kyoto Ti',  'kyoto-ti',  'SK-0410', 'studio-kanji', 'lunettes-de-vue',    'Titane pur de 1,2 mm, ultra-léger et hypoallergénique, avec embouts en acétate gravés.', 349.00, null, 'unisexe', 'Ronde',         'Titane',  'Argent',  'Verres correcteurs', 136, 47, 22, 145, 'low_stock',    true,  true,  false),
  ('Capri',     'capri',     'VL-5520', 'vera-linea',   'lunettes-de-soleil', 'Pilote revisité en métal doré, double pont et verres verts polarisés.', 259.00, null, 'homme',   'Pilote',        'Métal',   'Doré',    'Verres polarisés', 142, 58, 14, 145, 'in_stock',         true,  false, true),
  ('Bastille',  'bastille',  'AN-1188', 'atelier-nord', 'lunettes-de-vue',    'Carrée affirmée en acétate épais, finition polie à la main et rivets argentés discrets.', 205.00, null, 'homme',   'Carrée',        'Acétate', 'Écaille', 'Verres correcteurs', 142, 52, 20, 145, 'in_stock',     false, true,  false),
  ('Selene',    'selene',    'ML-2140', 'maison-lune',  'lunettes-de-soleil', 'Œil de chat en acétate noir profond, verres gris catégorie 3.', 229.00, null, 'femme',   'Œil de chat',   'Acétate', 'Noir',    'Verres solaires',    140, 54, 18, 140, 'in_stock',     true,  true,  true),
  ('Marée',     'maree',     'SO-3204', 'solenne',      'lunettes-de-soleil', 'Ronde rétro en acétate cristal miel, verres bruns dégradés.', 199.00, null, 'unisexe', 'Ronde',         'Acétate', 'Miel',    'Verres solaires dégradés', 138, 50, 21, 145, 'out_of_stock', false, false, false),
  ('Ginza',     'ginza',     'SK-0533', 'studio-kanji', 'lunettes-de-vue',    'Rectangulaire fine en titane noir mat, charnières à vis invisibles.', 329.00, 289.00, 'homme',   'Rectangulaire', 'Titane',  'Noir',    'Verres correcteurs', 138, 52, 18, 145, 'in_stock',     false, false, true),
  ('Portofino', 'portofino', 'VL-5602', 'vera-linea',   'lunettes-de-vue',    'Panto en acétate havane clair, inspiration années 60, proportions équilibrées.', 179.00, null, 'femme',   'Panto',         'Acétate', 'Havane',  'Verres correcteurs', 134, 49, 20, 140, 'in_stock',     true,  true,  false),
  ('Petit Nord','petit-nord','AN-0907', 'atelier-nord', 'lunettes-de-vue',    'Monture enfant robuste en acétate souple, branches flexibles et embouts confort.', 119.00, null, 'enfant',  'Rectangulaire', 'Acétate', 'Bleu',    'Verres correcteurs', 118, 44, 16, 125, 'in_stock',     false, true,  false),
  ('Horizon',   'horizon',   'SO-3350', 'solenne',      'lunettes-de-soleil', 'Masque solaire léger en nylon, verres miroir argent pour les journées lumineuses.', 179.00, null, 'unisexe', 'Masque',        'Nylon',   'Blanc',   'Verres miroir',      146, 66, 12, 135, 'on_order',    false, false, false)
) as v(name, slug, reference, brand, category, description, price, discount_price, gender, shape, material, color, lens, fw, lw, bw, tl, stock, featured, is_new, best)
on conflict (slug) do nothing;

-- Images (temporary editorial photographs — replace with real product shots) ----
with imgs(slug, url, pos) as (values
  ('orsay',      'photo-1574258495973-f010dfbb5371', 0), ('orsay',      'photo-1577803645773-f96470509666', 1), ('orsay', 'photo-1614715838608-dd527c46231d', 2),
  ('lune-02',    'photo-1614715838608-dd527c46231d', 0), ('lune-02',    'photo-1625591339971-4c9a87a66871', 1),
  ('riviera',    'photo-1584036553516-bf83210aa16c', 0), ('riviera',    'photo-1625591339971-4c9a87a66871', 1),
  ('kyoto-ti',   'photo-1625591339971-4c9a87a66871', 0), ('kyoto-ti',   'photo-1574258495973-f010dfbb5371', 1),
  ('capri',      'photo-1511499767150-a48a237f0083', 0), ('capri',      'photo-1508296695146-257a814070b4', 1),
  ('bastille',   'photo-1577803645773-f96470509666', 0), ('bastille',   'photo-1614715838608-dd527c46231d', 1),
  ('selene',     'photo-1508296695146-257a814070b4', 0), ('selene',     'photo-1483985988355-763728e1935b', 1),
  ('maree',      'photo-1614715838608-dd527c46231d', 0),    ('maree',      'photo-1584036553516-bf83210aa16c', 1),
  ('ginza',      'photo-1574258495973-f010dfbb5371', 0), ('ginza',      'photo-1614715838608-dd527c46231d', 1),
  ('portofino',  'photo-1625591339971-4c9a87a66871', 0), ('portofino',  'photo-1577803645773-f96470509666', 1),
  ('petit-nord', 'photo-1577803645773-f96470509666', 0), ('petit-nord', 'photo-1574258495973-f010dfbb5371', 1),
  ('horizon',    'photo-1511499767150-a48a237f0083', 0), ('horizon',    'photo-1584036553516-bf83210aa16c', 1)
)
insert into public.product_images (product_id, url, alt, sort_order, is_primary)
select p.id, 'https://images.unsplash.com/' || i.url || '?auto=format&fit=crop&w=1600&q=80', p.name || ' — vue ' || (i.pos + 1), i.pos, i.pos = 0
from imgs i join public.products p on p.slug = i.slug
where not exists (select 1 from public.product_images pi where pi.product_id = p.id);

-- Colour variants -------------------------------------------------------------------
with v(slug, color_name, color_hex, pos, stock) as (values
  ('orsay', 'Noir mat', '#1C1C1C', 0, 'in_stock'), ('orsay', 'Écaille', '#6B4226', 1, 'in_stock'), ('orsay', 'Cristal', '#D9D4CB', 2, 'low_stock'),
  ('lune-02', 'Doré', '#C2A36B', 0, 'in_stock'), ('lune-02', 'Argent', '#B8B8B8', 1, 'in_stock'),
  ('riviera', 'Écaille', '#6B4226', 0, 'in_stock'), ('riviera', 'Noir', '#151515', 1, 'out_of_stock'),
  ('kyoto-ti', 'Argent', '#B8B8B8', 0, 'low_stock'), ('kyoto-ti', 'Or rose', '#C99A86', 1, 'in_stock'),
  ('selene', 'Noir', '#151515', 0, 'in_stock'), ('selene', 'Bordeaux', '#5A1F2B', 1, 'in_stock'),
  ('portofino', 'Havane', '#8A5A35', 0, 'in_stock'), ('portofino', 'Vert bouteille', '#2F4A3A', 1, 'in_stock')
)
insert into public.product_variants (product_id, color_name, color_hex, sort_order, stock_status)
select p.id, v.color_name, v.color_hex, v.pos, v.stock::public.stock_status
from v join public.products p on p.slug = v.slug
where not exists (select 1 from public.product_variants pv where pv.product_id = p.id and pv.color_name = v.color_name);

-- Collection membership -------------------------------------------------------------
with m(collection, product, pos) as (values
  ('nouvelle-collection', 'orsay', 0), ('nouvelle-collection', 'riviera', 1), ('nouvelle-collection', 'capri', 2), ('nouvelle-collection', 'selene', 3), ('nouvelle-collection', 'ginza', 4),
  ('collection-solaire', 'riviera', 0), ('collection-solaire', 'capri', 1), ('collection-solaire', 'selene', 2), ('collection-solaire', 'maree', 3), ('collection-solaire', 'horizon', 4),
  ('collection-elegance', 'lune-02', 0), ('collection-elegance', 'kyoto-ti', 1), ('collection-elegance', 'portofino', 2), ('collection-elegance', 'ginza', 3),
  ('collection-femme', 'lune-02', 0), ('collection-femme', 'riviera', 1), ('collection-femme', 'selene', 2), ('collection-femme', 'portofino', 3),
  ('collection-homme', 'orsay', 0), ('collection-homme', 'bastille', 1), ('collection-homme', 'capri', 2), ('collection-homme', 'ginza', 3)
)
insert into public.collection_products (collection_id, product_id, sort_order)
select c.id, p.id, m.pos from m
join public.collections c on c.slug = m.collection
join public.products p on p.slug = m.product
on conflict do nothing;

-- Temporary editorial imagery for the homepage ------------------------------------
update public.homepage_sections
set content = content
  || jsonb_build_object('image_url', 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=2400&q=80')
  || jsonb_build_object('secondary_image_url', 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1200&q=80')
where key = 'hero';

update public.homepage_sections
set content = content || jsonb_build_object('image_url', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=80')
where key = 'editorial';

update public.homepage_sections
set content = content || jsonb_build_object('image_url', 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=2400&q=80')
where key = 'promo';

update public.homepage_sections
set content = content || jsonb_build_object('images', jsonb_build_array(
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1584036553516-bf83210aa16c?auto=format&fit=crop&w=900&q=80', 'alt', 'Solaires sur fond pastel', 'href', ''),
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1614715838608-dd527c46231d?auto=format&fit=crop&w=900&q=80', 'alt', 'Lunettes de vue en détail', 'href', ''),
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1625591339971-4c9a87a66871?auto=format&fit=crop&w=900&q=80', 'alt', 'Monture transparente', 'href', ''),
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1625591339971-4c9a87a66871?auto=format&fit=crop&w=900&q=80', 'alt', 'Monture ronde', 'href', ''),
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1614715838608-dd527c46231d?auto=format&fit=crop&w=900&q=80', 'alt', 'Solaire posée', 'href', ''),
  jsonb_build_object('url', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80', 'alt', 'Solaire noire', 'href', '')
))
where key = 'social';

update public.homepage_sections
set content = content || jsonb_build_object('items', (
  select jsonb_agg(jsonb_build_object('collection_id', id) order by sort_order) from public.collections where is_featured
))
where key = 'featured_collections';

-- Show the "demo catalogue" notice while this content is live, and keep the
-- social gallery hidden until real posts are added in the admin.
update public.site_settings set demo_notice = true where id = 1;
update public.homepage_sections set is_active = false where key = 'social';

-- =============================================================================
--  RESET (run manually to remove the demo catalogue before going live)
-- =============================================================================
-- delete from public.collection_products;
-- delete from public.products where reference in ('AN-1021','ML-2002','SO-3110','SK-0410','VL-5520','AN-1188','ML-2140','SO-3204','SK-0533','VL-5602','AN-0907','SO-3350');
-- delete from public.brands where slug in ('atelier-nord','maison-lune','solenne','studio-kanji','vera-linea');
-- delete from public.collections where slug in ('nouvelle-collection','collection-solaire','collection-elegance','collection-femme','collection-homme');
