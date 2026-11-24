
-- Create instructor_expenses table
CREATE TABLE public.instructor_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  amount NUMERIC NOT NULL,
  description TEXT,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.instructor_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can view own expenses"
  ON public.instructor_expenses FOR SELECT
  TO authenticated
  USING (auth.uid() = instructor_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Instructors can create own expenses"
  ON public.instructor_expenses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update own expenses"
  ON public.instructor_expenses FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id);

CREATE POLICY "Instructors can delete own expenses"
  ON public.instructor_expenses FOR DELETE
  TO authenticated
  USING (auth.uid() = instructor_id);

CREATE TRIGGER update_instructor_expenses_updated_at
  BEFORE UPDATE ON public.instructor_expenses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create instructor_mileage table
CREATE TABLE public.instructor_mileage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID NOT NULL,
  trip_date DATE NOT NULL DEFAULT CURRENT_DATE,
  start_location TEXT,
  end_location TEXT,
  miles NUMERIC NOT NULL DEFAULT 0,
  purpose TEXT NOT NULL DEFAULT 'business',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.instructor_mileage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Instructors can view own mileage"
  ON public.instructor_mileage FOR SELECT
  TO authenticated
  USING (auth.uid() = instructor_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Instructors can create own mileage"
  ON public.instructor_mileage FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update own mileage"
  ON public.instructor_mileage FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id);

CREATE POLICY "Instructors can delete own mileage"
  ON public.instructor_mileage FOR DELETE
  TO authenticated
  USING (auth.uid() = instructor_id);

CREATE TRIGGER update_instructor_mileage_updated_at
  BEFORE UPDATE ON public.instructor_mileage
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for performance
CREATE INDEX idx_instructor_expenses_instructor_id ON public.instructor_expenses(instructor_id);
CREATE INDEX idx_instructor_expenses_date ON public.instructor_expenses(expense_date);
CREATE INDEX idx_instructor_mileage_instructor_id ON public.instructor_mileage(instructor_id);
CREATE INDEX idx_instructor_mileage_date ON public.instructor_mileage(trip_date);
