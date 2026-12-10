-- Use packaging language consistently for the water product.
update public.products
set name = 'Purified Water',
    description = 'Clean, purified drinking water in a convenient sealed pack. A dependable everyday refreshment for home, work, travel, and events.'
where sku = 'PRD-B007';
