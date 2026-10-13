SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name IN ('seo_competitor_snapshots', 'seo_competitor_keyword_snapshots')
ORDER BY table_name, ordinal_position;
