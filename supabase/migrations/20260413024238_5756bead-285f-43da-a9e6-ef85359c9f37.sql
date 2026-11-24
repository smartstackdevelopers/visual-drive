-- Allow instructors to insert themselves into school_instructors (accept invitation)
CREATE POLICY "Instructors can join schools"
ON public.school_instructors
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = instructor_id);

-- Allow instructors to delete their own membership (leave school)
CREATE POLICY "Instructors can leave schools"
ON public.school_instructors
FOR DELETE
TO authenticated
USING (auth.uid() = instructor_id);