-- Restore the original Drymunch starter beverage catalog with selectable sizes.
-- The catalog is stored in Supabase; no demo customers, orders, or payments are created.

insert into public.products
  (sku, name, description, image_url, category, price, stock, reorder_level, status)
values
  ('PRD-B001','Mango Juice','A vibrant, naturally sweet juice made with ripe Philippine Carabao mangoes. Smooth, refreshing, and full of tropical aroma, with no artificial coloring.','https://images.unsplash.com/photo-1546173159-315724a31696?w=600&h=600&fit=crop&auto=format','Premium',45,0,30,'active'),
  ('PRD-B002','Banana Juice','A creamy and naturally energizing drink blended from ripe Señorita bananas. Its mellow sweetness and smooth texture make it a satisfying tropical refreshment.','https://images.unsplash.com/photo-1685967836529-b0e8d6938227?w=600&h=600&fit=crop&auto=format','Regular',40,0,40,'active'),
  ('PRD-B003','Pineapple Juice','A bright and tangy juice pressed from sweet Bukidnon pineapples. Naturally rich in vitamin C, it delivers a crisp tropical finish in every refreshing sip.','https://images.unsplash.com/photo-1607644536940-6c300b5784c5?w=600&h=600&fit=crop&auto=format','Regular',45,0,25,'active'),
  ('PRD-B004','Jackfruit Juice','An aromatic tropical juice featuring the honeyed sweetness of ripe jackfruit. Smooth and distinctive, it captures the unmistakable flavor of fresh langka.','https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=600&h=600&fit=crop&auto=format','Premium',55,0,20,'active'),
  ('PRD-B005','Tropical Mixed Juice','A refreshing house blend of mango, pineapple, jackfruit, banana, and papaya juices. Balanced, colorful, and ideal for anyone who wants every tropical flavor in one bottle.','https://images.unsplash.com/photo-1603569283847-aa295f0d016a?w=600&h=600&fit=crop&auto=format','Bundle',65,0,20,'active'),
  ('PRD-B006','Lemon Iced Tea','A crisp black tea infusion brightened with lemon and lightly sweetened for an easy, refreshing drink. Best served chilled over ice.','https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop&auto=format','Regular',35,0,45,'active'),
  ('PRD-B007','Bottled Water','Clean, purified drinking water in a convenient sealed bottle. A dependable everyday refreshment for home, work, travel, and events.','https://images.unsplash.com/photo-1616118132534-381148898bb4?w=600&h=600&fit=crop&auto=format','Regular',15,0,60,'active'),
  ('PRD-B008','Powdered Fruit Drink','A convenient tropical fruit drink mix that dissolves quickly in cold water. Each pack makes a flavorful pitcher that is ideal for sharing.','https://images.unsplash.com/photo-1732901379250-03be48f04241?w=600&h=600&fit=crop&auto=format','Bundle',15,0,35,'active')
on conflict (sku) do nothing;

insert into public.product_variants (product_id, label, weight_grams, price, stock, is_active)
select p.id, v.label, v.weight_grams, v.price, v.stock, true
from (values
  ('PRD-B001','250 mL bottle',null::integer,45::numeric,80),
  ('PRD-B001','500 mL bottle',null::integer,75::numeric,100),
  ('PRD-B001','1 L bottle',null::integer,135::numeric,40),
  ('PRD-B002','250 mL bottle',null::integer,40::numeric,70),
  ('PRD-B002','500 mL bottle',null::integer,70::numeric,90),
  ('PRD-B002','1 L bottle',null::integer,125::numeric,35),
  ('PRD-B003','250 mL bottle',null::integer,45::numeric,65),
  ('PRD-B003','500 mL bottle',null::integer,80::numeric,85),
  ('PRD-B003','1 L bottle',null::integer,145::numeric,30),
  ('PRD-B004','250 mL bottle',null::integer,55::numeric,15),
  ('PRD-B004','500 mL bottle',null::integer,95::numeric,20),
  ('PRD-B004','1 L bottle',null::integer,175::numeric,10),
  ('PRD-B005','250 mL bottle',null::integer,65::numeric,40),
  ('PRD-B005','500 mL bottle',null::integer,120::numeric,60),
  ('PRD-B005','1 L bottle',null::integer,220::numeric,25),
  ('PRD-B006','250 mL bottle',null::integer,35::numeric,100),
  ('PRD-B006','500 mL bottle',null::integer,55::numeric,120),
  ('PRD-B006','1 L bottle',null::integer,95::numeric,55),
  ('PRD-B007','350 mL bottle',null::integer,15::numeric,150),
  ('PRD-B007','500 mL bottle',null::integer,20::numeric,180),
  ('PRD-B007','1 L bottle',null::integer,30::numeric,100),
  ('PRD-B008','20 g sachet',20,15::numeric,150),
  ('PRD-B008','100 g pack',100,45::numeric,100),
  ('PRD-B008','250 g pack',250,100::numeric,60),
  ('PRD-B008','500 g pack',500,180::numeric,30),
  ('PRD-B008','1 kg pack',1000,330::numeric,15)
) as v(sku,label,weight_grams,price,stock)
join public.products p on p.sku = v.sku
where not exists (
  select 1 from public.product_variants existing
  where existing.product_id = p.id and existing.label = v.label
);
