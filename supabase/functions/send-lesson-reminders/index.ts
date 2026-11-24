import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseServiceKey) {
    return new Response(JSON.stringify({ error: 'Server config error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const bearer = (req.headers.get('Authorization') || '').replace('Bearer ', '').trim()
  const cronSecret = Deno.env.get('CRON_SECRET')
  if (bearer !== supabaseServiceKey && (!cronSecret || bearer !== cronSecret)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  // Find confirmed bookings happening tomorrow (between 20-28 hours from now)
  const now = new Date()
  const windowStart = new Date(now.getTime() + 20 * 60 * 60 * 1000)
  const windowEnd = new Date(now.getTime() + 28 * 60 * 60 * 1000)

  const startDate = windowStart.toISOString().split('T')[0]
  const endDate = windowEnd.toISOString().split('T')[0]

  const { data: bookings, error: bookingError } = await supabase
    .from('bookings')
    .select('id, student_id, instructor_id, booking_date, booking_time, duration, price, student_name, pickup_location')
    .eq('status', 'confirmed')
    .gte('booking_date', startDate)
    .lte('booking_date', endDate)

  if (bookingError) {
    console.error('Failed to query bookings', bookingError)
    return new Response(JSON.stringify({ error: 'Query failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!bookings?.length) {
    return new Response(JSON.stringify({ processed: 0, message: 'No upcoming bookings' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Get all unique user IDs
  const studentIds = [...new Set(bookings.map(b => b.student_id))]
  const instructorIds = [...new Set(bookings.map(b => b.instructor_id))]

  // Get instructor profiles
  const { data: instructorProfiles } = await supabase
    .from('profiles')
    .select('user_id, full_name')
    .in('user_id', instructorIds)

  const instructorNames = new Map(
    (instructorProfiles ?? []).map(p => [p.user_id, p.full_name])
  )

  let sentCount = 0

  for (const booking of bookings) {
    const instructorName = instructorNames.get(booking.instructor_id) || 'Your instructor'
    const studentName = booking.student_name || 'Student'
    const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric',
    })

    const templateData = {
      instructorName,
      studentName,
      date: formattedDate,
      time: booking.booking_time,
      duration: String(booking.duration),
      pickupLocation: booking.pickup_location || undefined,
    }

    // Send reminder to student
    const studentKey = `lesson-reminder-student-${booking.id}`
    const { data: existingStudentLog } = await supabase
      .from('email_send_log')
      .select('id')
      .eq('message_id', studentKey)
      .maybeSingle()

    if (!existingStudentLog) {
      const { data: studentUser } = await supabase.auth.admin.getUserById(booking.student_id)
      if (studentUser?.user?.email) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'lesson-reminder',
            recipientEmail: studentUser.user.email,
            idempotencyKey: studentKey,
            templateData: { ...templateData, recipientName: studentName },
          },
        })
        sentCount++
      }
    }

    // Send reminder to instructor
    const instructorKey = `lesson-reminder-instructor-${booking.id}`
    const { data: existingInstructorLog } = await supabase
      .from('email_send_log')
      .select('id')
      .eq('message_id', instructorKey)
      .maybeSingle()

    if (!existingInstructorLog) {
      const { data: instructorUser } = await supabase.auth.admin.getUserById(booking.instructor_id)
      if (instructorUser?.user?.email) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'lesson-reminder',
            recipientEmail: instructorUser.user.email,
            idempotencyKey: instructorKey,
            templateData: { ...templateData, recipientName: instructorName },
          },
        })
        sentCount++
      }
    }
  }

  return new Response(
    JSON.stringify({ processed: bookings.length, sent: sentCount }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
})
