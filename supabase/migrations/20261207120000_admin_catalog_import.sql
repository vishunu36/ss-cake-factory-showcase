ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS legacy_id text;

CREATE UNIQUE INDEX IF NOT EXISTS products_legacy_id_key
  ON public.products (legacy_id);

CREATE OR REPLACE FUNCTION public.sscf_get_managed_legacy_ids()
RETURNS SETOF text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT product.legacy_id
  FROM public.products AS product
  WHERE product.legacy_id IS NOT NULL
  ORDER BY product.legacy_id;
$$;

REVOKE ALL ON FUNCTION public.sscf_get_managed_legacy_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sscf_get_managed_legacy_ids() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.sscf_get_public_products()
RETURNS SETOF jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'id', product.id,
    'legacy_id', product.legacy_id,
    'name', product.name,
    'description', product.description,
    'price', product.price,
    'mrp', product.mrp,
    'flavor', product.flavor,
    'weight', product.weight,
    'image', COALESCE(product.image_path, product.image_url),
    'category', product.category_key
  )
  FROM public.products AS product
  WHERE product.published
    AND product.available
  ORDER BY product.name;
$$;

REVOKE ALL ON FUNCTION public.sscf_get_public_products() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sscf_get_public_products() TO anon, authenticated;
