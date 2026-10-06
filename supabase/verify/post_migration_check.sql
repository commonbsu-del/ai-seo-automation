-- Verify live client_members columns & data
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'client_members';

SELECT DISTINCT role FROM public.client_members;

-- Verify absence of user_client_access
SELECT EXISTS (
  SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_client_access'
) as user_client_access_exists;

-- Verify existence of client_invitations
SELECT EXISTS (
  SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'client_invitations'
) as client_invitations_exists;
