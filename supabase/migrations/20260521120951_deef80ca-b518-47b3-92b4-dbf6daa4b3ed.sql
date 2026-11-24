
ALTER VIEW public.profiles_safe SET (security_invoker = on);
ALTER VIEW public.profiles_public SET (security_invoker = on);

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_booking_price() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_recurring_booking_price() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_waitlist_defaults() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_referral_code() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_calendar_feed_token() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_student_role_only() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_matching_slot_alerts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.launch_platform_grant_trials() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_waitlist_referral_code() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.mark_affiliate_subscribed(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.mark_affiliate_subscribed(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Anyone can join waitlist" ON public.waitlist_signups;
CREATE POLICY "Anyone can join waitlist"
ON public.waitlist_signups
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
  AND length(trim(email)) > 3
  AND email LIKE '%@%.%'
  AND full_name IS NOT NULL
  AND length(trim(full_name)) > 0
);

DROP POLICY IF EXISTS "Anyone can submit course requests" ON public.school_course_requests;
CREATE POLICY "Anyone can submit course requests"
ON public.school_course_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  customer_email IS NOT NULL
  AND length(trim(customer_email)) > 3
  AND customer_email LIKE '%@%.%'
  AND customer_name IS NOT NULL
  AND length(trim(customer_name)) > 0
);
