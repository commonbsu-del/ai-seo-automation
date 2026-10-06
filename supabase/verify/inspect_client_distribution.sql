-- Check row distribution per client across all client-scoped tables
SELECT 
    'clients' as table_name,
    c.name as client_name,
    c.id as client_id,
    count(*)::bigint as row_count
FROM clients c
GROUP BY c.name, c.id

UNION ALL

SELECT 
    'products' as table_name,
    c.name as client_name,
    p.client_id,
    count(*)::bigint as row_count
FROM products p
JOIN clients c ON c.id = p.client_id
GROUP BY c.name, p.client_id

UNION ALL

SELECT 
    'keywords' as table_name,
    c.name as client_name,
    k.client_id,
    count(*)::bigint as row_count
FROM keywords k
JOIN clients c ON c.id = k.client_id
GROUP BY c.name, k.client_id

UNION ALL

SELECT 
    'rankings' as table_name,
    c.name as client_name,
    r.client_id,
    count(*)::bigint as row_count
FROM rankings r
JOIN clients c ON c.id = r.client_id
GROUP BY c.name, r.client_id

UNION ALL

SELECT 
    'seo_competitors' as table_name,
    c.name as client_name,
    sc.client_id,
    count(*)::bigint as row_count
FROM seo_competitors sc
JOIN clients c ON c.id = sc.client_id
GROUP BY c.name, sc.client_id

UNION ALL

SELECT 
    'seo_findings' as table_name,
    c.name as client_name,
    sf.client_id,
    count(*)::bigint as row_count
FROM seo_findings sf
JOIN clients c ON c.id = sf.client_id
GROUP BY c.name, sf.client_id

UNION ALL

SELECT 
    'seo_tasks' as table_name,
    c.name as client_name,
    st.client_id,
    count(*)::bigint as row_count
FROM seo_tasks st
JOIN clients c ON c.id = st.client_id
GROUP BY c.name, st.client_id

UNION ALL

SELECT 
    'seo_approvals' as table_name,
    c.name as client_name,
    sa.client_id,
    count(*)::bigint as row_count
FROM seo_approvals sa
JOIN clients c ON c.id = sa.client_id
GROUP BY c.name, sa.client_id

UNION ALL

SELECT 
    'seo_reports' as table_name,
    c.name as client_name,
    sr.client_id,
    count(*)::bigint as row_count
FROM seo_reports sr
JOIN clients c ON c.id = sr.client_id
GROUP BY c.name, sr.client_id

UNION ALL

SELECT 
    'client_integrations' as table_name,
    c.name as client_name,
    ci.client_id,
    count(*)::bigint as row_count
FROM client_integrations ci
JOIN clients c ON c.id = ci.client_id
GROUP BY c.name, ci.client_id

UNION ALL

SELECT 
    'page_analytics' as table_name,
    c.name as client_name,
    pa.client_id,
    count(*)::bigint as row_count
FROM page_analytics pa
JOIN clients c ON c.id = pa.client_id
GROUP BY c.name, pa.client_id

UNION ALL

SELECT 
    'gsc_monthly_comparisons' as table_name,
    c.name as client_name,
    gsc.client_id,
    count(*)::bigint as row_count
FROM gsc_monthly_comparisons gsc
JOIN clients c ON c.id = gsc.client_id
GROUP BY c.name, gsc.client_id

ORDER BY table_name, client_name;
