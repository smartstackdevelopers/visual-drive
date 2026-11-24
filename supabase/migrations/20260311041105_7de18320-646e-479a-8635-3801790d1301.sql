
INSERT INTO public.user_roles (user_id, role) 
VALUES ('51686a1d-28c4-477d-b331-25feeab5ded7', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
