
-- Add BEFORE INSERT trigger to validate booking price against instructor's hourly_rate
CREATE OR REPLACE FUNCTION public.validate_booking_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  instructor_rate numeric;
BEGIN
  -- Look up the instructor's hourly rate
  SELECT hourly_rate INTO instructor_rate
  FROM public.profiles
  WHERE user_id = NEW.instructor_id;

  -- Reject if price is zero or negative
  IF NEW.price <= 0 THEN
    RAISE EXCEPTION 'Booking price must be greater than zero';
  END IF;

  -- If instructor has a rate set, enforce price matches rate * duration
  IF instructor_rate IS NOT NULL AND instructor_rate > 0 THEN
    IF NEW.price <> instructor_rate * NEW.duration THEN
      RAISE EXCEPTION 'Booking price must match instructor rate (%) × duration (%)', instructor_rate, NEW.duration;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_booking_price_trigger
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.validate_booking_price();

-- Same for recurring_bookings
CREATE OR REPLACE FUNCTION public.validate_recurring_booking_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  instructor_rate numeric;
BEGIN
  SELECT hourly_rate INTO instructor_rate
  FROM public.profiles
  WHERE user_id = NEW.instructor_id;

  IF NEW.price <= 0 THEN
    RAISE EXCEPTION 'Recurring booking price must be greater than zero';
  END IF;

  IF instructor_rate IS NOT NULL AND instructor_rate > 0 THEN
    IF NEW.price <> instructor_rate * NEW.duration THEN
      RAISE EXCEPTION 'Recurring booking price must match instructor rate (%) × duration (%)', instructor_rate, NEW.duration;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_recurring_booking_price_trigger
  BEFORE INSERT ON public.recurring_bookings
  FOR EACH ROW EXECUTE FUNCTION public.validate_recurring_booking_price();
