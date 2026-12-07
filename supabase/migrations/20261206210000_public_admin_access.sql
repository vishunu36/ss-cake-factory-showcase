CREATE TABLE IF NOT EXISTS public.sscf_admin_members (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sscf_admin_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.sscf_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.sscf_admin_members AS member
    WHERE member.user_id = auth.uid()
      AND member.is_active
  );
$$;

REVOKE ALL ON FUNCTION public.sscf_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sscf_is_admin() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.sscf_enforce_admin_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  active_count integer;
BEGIN
  PERFORM pg_advisory_xact_lock(161803, 5);

  SELECT count(*)
  INTO active_count
  FROM public.sscf_admin_members
  WHERE is_active
    AND user_id <> NEW.user_id;

  IF NEW.is_active AND active_count >= 5 THEN
    RAISE EXCEPTION 'The maximum of five active administrators has been reached.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sscf_admin_member_limit ON public.sscf_admin_members;
CREATE TRIGGER sscf_admin_member_limit
BEFORE INSERT OR UPDATE OF is_active ON public.sscf_admin_members
FOR EACH ROW
EXECUTE FUNCTION public.sscf_enforce_admin_limit();

DROP POLICY IF EXISTS sscf_admin_members_read_self ON public.sscf_admin_members;
CREATE POLICY sscf_admin_members_read_self
ON public.sscf_admin_members
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.sscf_admin_members FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.sscf_admin_members TO authenticated;

CREATE TABLE IF NOT EXISTS public.sscf_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_path text,
  published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_path text,
  target_url text,
  published boolean NOT NULL DEFAULT false,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_site_content (
  slug text PRIMARY KEY,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES public.sscf_customers (id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'in_production', 'ready', 'completed', 'cancelled')),
  subtotal numeric(12, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.sscf_orders (id) ON DELETE CASCADE,
  product_id text,
  product_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(12, 2) NOT NULL CHECK (unit_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sscf_inventory (
  product_id text PRIMARY KEY,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.sscf_site_settings (
  setting_key text PRIMARY KEY,
  setting_value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  flavor text,
  weight text,
  mrp numeric(12, 2),
  image_url text,
  image_path text,
  category_key text,
  published boolean NOT NULL DEFAULT true,
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS available boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS flavor text,
  ADD COLUMN IF NOT EXISTS weight text,
  ADD COLUMN IF NOT EXISTS mrp numeric(12, 2),
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS image_path text,
  ADD COLUMN IF NOT EXISTS category_key text,
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS price numeric(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.products
  ALTER COLUMN published SET DEFAULT false;

CREATE TABLE IF NOT EXISTS public.celebrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text,
  video_url text,
  image_path text,
  video_path text,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.celebrations
  ADD COLUMN IF NOT EXISTS image_path text,
  ADD COLUMN IF NOT EXISTS video_path text,
  ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.celebrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sscf_site_settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['products', 'celebrations']
  LOOP
    EXECUTE format(
      'REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',
      table_name
    );
    EXECUTE format(
      'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated',
      table_name
    );
  END LOOP;
END;
$$;

GRANT SELECT ON TABLE public.celebrations TO anon, authenticated;

DROP POLICY IF EXISTS sscf_products_admin_manage ON public.products;
CREATE POLICY sscf_products_admin_manage
ON public.products
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_products_admin_gate ON public.products;
CREATE POLICY sscf_products_admin_gate
ON public.products
AS RESTRICTIVE
FOR ALL TO anon, authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_celebrations_public_read ON public.celebrations;
CREATE POLICY sscf_celebrations_public_read
ON public.celebrations
FOR SELECT TO anon, authenticated
USING (published);

DROP POLICY IF EXISTS sscf_celebrations_admin_manage ON public.celebrations;
CREATE POLICY sscf_celebrations_admin_manage
ON public.celebrations
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_celebrations_read_gate ON public.celebrations;
CREATE POLICY sscf_celebrations_read_gate
ON public.celebrations
AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (published OR public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_celebrations_insert_gate ON public.celebrations;
CREATE POLICY sscf_celebrations_insert_gate
ON public.celebrations
AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_celebrations_update_gate ON public.celebrations;
CREATE POLICY sscf_celebrations_update_gate
ON public.celebrations
AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_celebrations_delete_gate ON public.celebrations;
CREATE POLICY sscf_celebrations_delete_gate
ON public.celebrations
AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (public.sscf_is_admin());

DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'sscf_categories',
    'sscf_banners',
    'sscf_site_content',
    'sscf_customers',
    'sscf_orders',
    'sscf_order_items',
    'sscf_inventory',
    'sscf_site_settings'
  ]
  LOOP
    EXECUTE format(
      'REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',
      table_name
    );
    EXECUTE format(
      'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated',
      table_name
    );
  END LOOP;
END;
$$;

GRANT SELECT ON TABLE
  public.sscf_categories,
  public.sscf_banners,
  public.sscf_site_content
TO anon, authenticated;

DROP POLICY IF EXISTS sscf_categories_public_read ON public.sscf_categories;
CREATE POLICY sscf_categories_public_read
ON public.sscf_categories
FOR SELECT TO anon, authenticated
USING (published);

DROP POLICY IF EXISTS sscf_categories_admin_manage ON public.sscf_categories;
CREATE POLICY sscf_categories_admin_manage
ON public.sscf_categories
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_banners_public_read ON public.sscf_banners;
CREATE POLICY sscf_banners_public_read
ON public.sscf_banners
FOR SELECT TO anon, authenticated
USING (
  published
  AND (starts_at IS NULL OR starts_at <= now())
  AND (ends_at IS NULL OR ends_at > now())
);

DROP POLICY IF EXISTS sscf_banners_admin_manage ON public.sscf_banners;
CREATE POLICY sscf_banners_admin_manage
ON public.sscf_banners
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_site_content_public_read ON public.sscf_site_content;
CREATE POLICY sscf_site_content_public_read
ON public.sscf_site_content
FOR SELECT TO anon, authenticated
USING (published);

DROP POLICY IF EXISTS sscf_site_content_admin_manage ON public.sscf_site_content;
CREATE POLICY sscf_site_content_admin_manage
ON public.sscf_site_content
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_customers_admin_manage ON public.sscf_customers;
CREATE POLICY sscf_customers_admin_manage
ON public.sscf_customers
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_orders_admin_manage ON public.sscf_orders;
CREATE POLICY sscf_orders_admin_manage
ON public.sscf_orders
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_order_items_admin_manage ON public.sscf_order_items;
CREATE POLICY sscf_order_items_admin_manage
ON public.sscf_order_items
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_inventory_admin_manage ON public.sscf_inventory;
CREATE POLICY sscf_inventory_admin_manage
ON public.sscf_inventory
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

DROP POLICY IF EXISTS sscf_site_settings_admin_manage ON public.sscf_site_settings;
CREATE POLICY sscf_site_settings_admin_manage
ON public.sscf_site_settings
FOR ALL TO authenticated
USING (public.sscf_is_admin())
WITH CHECK (public.sscf_is_admin());

CREATE OR REPLACE FUNCTION public.sscf_get_public_products()
RETURNS SETOF jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'id', product.id,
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

CREATE OR REPLACE FUNCTION public.sscf_can_read_product_image(object_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.products AS product
    WHERE product.image_path = object_path
      AND product.published
      AND product.available
  );
$$;

REVOKE ALL ON FUNCTION public.sscf_can_read_product_image(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sscf_can_read_product_image(text) TO anon, authenticated;

DO $$
DECLARE
  bucket_id text;
BEGIN
  FOREACH bucket_id IN ARRAY ARRAY[
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  ]
  LOOP
    IF EXISTS (
      SELECT 1 FROM storage.buckets
      WHERE id = bucket_id AND public
    ) THEN
      RAISE EXCEPTION 'Storage bucket % must be private before this migration can continue.', bucket_id;
    END IF;

    INSERT INTO storage.buckets (id, name, public)
    VALUES (bucket_id, bucket_id, false)
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END;
$$;

DROP POLICY IF EXISTS sscf_media_public_read ON storage.objects;
CREATE POLICY sscf_media_public_read
ON storage.objects
FOR SELECT TO anon, authenticated
USING (
  (bucket_id = 'sscf-product-images'
    AND public.sscf_can_read_product_image(storage.objects.name))
  OR (bucket_id = 'sscf-banner-images' AND EXISTS (
    SELECT 1 FROM public.sscf_banners AS banner
    WHERE banner.image_path = storage.objects.name
      AND banner.published
      AND (banner.starts_at IS NULL OR banner.starts_at <= now())
      AND (banner.ends_at IS NULL OR banner.ends_at > now())
  ))
  OR (bucket_id = 'sscf-celebration-images' AND EXISTS (
    SELECT 1 FROM public.celebrations AS celebration
    WHERE celebration.image_path = storage.objects.name
      AND celebration.published
  ))
  OR (bucket_id = 'sscf-celebration-videos' AND EXISTS (
    SELECT 1 FROM public.celebrations AS celebration
    WHERE celebration.video_path = storage.objects.name
      AND celebration.published
  ))
);

DROP POLICY IF EXISTS sscf_media_admin_read ON storage.objects;
CREATE POLICY sscf_media_admin_read
ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_select_gate ON storage.objects;
CREATE POLICY sscf_media_select_gate
ON storage.objects
AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (
  bucket_id NOT IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  OR public.sscf_is_admin()
  OR (
    bucket_id = 'sscf-product-images'
    AND public.sscf_can_read_product_image(storage.objects.name)
  )
  OR EXISTS (
    SELECT 1 FROM public.sscf_banners AS banner
    WHERE bucket_id = 'sscf-banner-images'
      AND banner.image_path = storage.objects.name
      AND banner.published
      AND (banner.starts_at IS NULL OR banner.starts_at <= now())
      AND (banner.ends_at IS NULL OR banner.ends_at > now())
  )
  OR EXISTS (
    SELECT 1 FROM public.celebrations AS celebration
    WHERE (
      (bucket_id = 'sscf-celebration-images' AND celebration.image_path = storage.objects.name)
      OR (bucket_id = 'sscf-celebration-videos' AND celebration.video_path = storage.objects.name)
    )
      AND celebration.published
  )
);

DROP POLICY IF EXISTS sscf_media_admin_insert ON storage.objects;
CREATE POLICY sscf_media_admin_insert
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_insert_gate ON storage.objects;
CREATE POLICY sscf_media_insert_gate
ON storage.objects
AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (
  bucket_id NOT IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  OR public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_admin_update ON storage.objects;
CREATE POLICY sscf_media_admin_update
ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  AND public.sscf_is_admin()
)
WITH CHECK (
  bucket_id IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_update_gate ON storage.objects;
CREATE POLICY sscf_media_update_gate
ON storage.objects
AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (
  bucket_id NOT IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  OR public.sscf_is_admin()
)
WITH CHECK (
  bucket_id NOT IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  OR public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_admin_delete ON storage.objects;
CREATE POLICY sscf_media_admin_delete
ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_media_delete_gate ON storage.objects;
CREATE POLICY sscf_media_delete_gate
ON storage.objects
AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (
  bucket_id NOT IN (
    'sscf-product-images',
    'sscf-banner-images',
    'sscf-celebration-images',
    'sscf-celebration-videos'
  )
  OR public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_insert ON storage.objects;
CREATE POLICY sscf_legacy_celebration_insert
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id IN ('celebration-images', 'celebration-videos')
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_insert_gate ON storage.objects;
CREATE POLICY sscf_legacy_celebration_insert_gate
ON storage.objects
AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (
  bucket_id NOT IN ('celebration-images', 'celebration-videos')
  OR public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_update ON storage.objects;
CREATE POLICY sscf_legacy_celebration_update
ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id IN ('celebration-images', 'celebration-videos')
  AND public.sscf_is_admin()
)
WITH CHECK (
  bucket_id IN ('celebration-images', 'celebration-videos')
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_update_gate ON storage.objects;
CREATE POLICY sscf_legacy_celebration_update_gate
ON storage.objects
AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (
  bucket_id NOT IN ('celebration-images', 'celebration-videos')
  OR public.sscf_is_admin()
)
WITH CHECK (
  bucket_id NOT IN ('celebration-images', 'celebration-videos')
  OR public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_delete ON storage.objects;
CREATE POLICY sscf_legacy_celebration_delete
ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id IN ('celebration-images', 'celebration-videos')
  AND public.sscf_is_admin()
);

DROP POLICY IF EXISTS sscf_legacy_celebration_delete_gate ON storage.objects;
CREATE POLICY sscf_legacy_celebration_delete_gate
ON storage.objects
AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (
  bucket_id NOT IN ('celebration-images', 'celebration-videos')
  OR public.sscf_is_admin()
);
