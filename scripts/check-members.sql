SELECT cm.client_id, cm.user_id, cm.role, c.slug, u.email
FROM client_members cm
JOIN clients c ON cm.client_id = c.id
JOIN auth.users u ON cm.user_id = u.id;
