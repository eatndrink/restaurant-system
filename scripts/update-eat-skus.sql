-- ============================================================
-- Update all EAT tenant product variant SKUs to readable names
-- Paste this entire script into Beekeeper's query tab and run.
--
-- Format:
--   Single variant (Default): SHAMI-ANDA-BURGER
--   Multi variant:            CHICKEN-TIKKA-PIZZA-SM
-- ============================================================

UPDATE product_variants pv
SET sku = sub.new_sku
FROM (
  SELECT
    pv2.id AS variant_id,
    CASE
      WHEN v.name = 'Default'  THEN UPPER(p.slug)
      WHEN v.name = 'Half'     THEN UPPER(p.slug) || '-HF'
      WHEN v.name = 'Full'     THEN UPPER(p.slug) || '-FL'
      WHEN v.name = 'Small'    THEN UPPER(p.slug) || '-SM'
      WHEN v.name = 'Medium'   THEN UPPER(p.slug) || '-MD'
      WHEN v.name = 'Large'    THEN UPPER(p.slug) || '-LG'
      WHEN v.name = 'Family'   THEN UPPER(p.slug) || '-FM'
      WHEN v.name = '5 Pcs'    THEN UPPER(p.slug) || '-5P'
      WHEN v.name = '10 Pcs'   THEN UPPER(p.slug) || '-10P'
      WHEN v.name = 'Regular'  THEN UPPER(p.slug) || '-REG'
      ELSE UPPER(p.slug) || '-' || UPPER(REPLACE(v.name, ' ', '-'))
    END AS new_sku
  FROM product_variants pv2
  JOIN products p ON p.id = pv2."productId"
  JOIN variants v ON v.id = pv2."variantId"
  WHERE p."tenantId" = (SELECT id FROM tenants WHERE slug = 'jandiala' LIMIT 1)
) sub
WHERE pv.id = sub.variant_id;
