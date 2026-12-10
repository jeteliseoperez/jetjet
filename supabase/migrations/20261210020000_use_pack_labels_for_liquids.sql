-- Use pack wording for liquid product sizes instead of bottle wording.
-- Dry fruit drink sachet/gram options keep their existing labels.
update public.product_variants v
set label = regexp_replace(v.label, '\s+bottle$', ' pack', 'i')
from public.products p
where p.id = v.product_id
  and v.label ~* '\s+bottle$';
