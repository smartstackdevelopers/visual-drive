import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  // Verify caller is authenticated
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
  const token = authHeader.replace('Bearer ', '')
  const { data: { user } } = await supabase.auth.getUser(token)
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  const { bookingId, reason, cancelledBy } = await req.json()
  if (!bookingId) {
    return new Response(JSON.stringify({ error: 'bookingId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  // Get booking details
  const { data: booking } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .maybeSingle()

  if (!booking) {
    return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  // Get both parties' emails and names
  const { data: studentAuth } = await supabase.auth.admin.getUserById(booking.student_id)
  const { data: instructorAuth } = await supabase.auth.admin.getUserById(booking.instructor_id)
  const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', booking.instructor_id).maybeSingle()

  const studentEmail = studentAuth?.user?.email
  const instructorEmail = instructorAuth?.user?.email
  const instructorName = instructorProfile?.full_name || 'Instructor'
  const studentName = booking.student_name || 'Student'
  const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const templateData = {
    instructorName,
    studentName,
    date: formattedDate,
    time: booking.booking_time,
    reason: reason || booking.cancellation_reason || 'No reason provided',
    cancelledBy: cancelledBy || 'Unknown',
  }

  // Send to student
  if (studentEmail) {
    await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'booking-cancellation',
        recipientEmail: studentEmail,
        idempotencyKey: `cancel-${bookingId}-student`,
        templateData: { ...templateData, recipientName: studentName },
      },
    })
  }

  // Send to instructor
  if (instructorEmail) {
    await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'booking-cancellation',
        recipientEmail: instructorEmail,
        idempotencyKey: `cancel-${bookingId}-instructor`,
        templateData: { ...templateData, recipientName: instructorName },
      },
    })
  }

  // In-app notifications
  await supabase.from('notifications').insert([
    {
      user_id: booking.student_id,
      type: 'booking_cancelled',
      title: 'Lesson Cancelled',
      message: `Your driving lesson on ${formattedDate} at ${booking.booking_time} was cancelled (${reason || 'No reason specified'}).`,
      link: '/student',
      read: false,
    },
    {
      user_id: booking.instructor_id,
      type: 'booking_cancelled',
      title: 'Lesson Cancelled',
      message: `Lesson with ${studentName} on ${formattedDate} at ${booking.booking_time} was cancelled.`,
      link: '/instructor',
      read: false,
    },
  ])

  // If linked parent exists, notify parent
  const { data: parentLink } = await supabase
    .from('parent_student_links')
    .select('parent_id')
    .eq('student_id', booking.student_id)
    .maybeSingle()

  if (parentLink?.parent_id) {
    await supabase.from('notifications').insert({
      user_id: parentLink.parent_id,
      type: 'parent_booking_cancelled',
      title: 'Learner Lesson Cancelled',
      message: `The lesson for ${studentName} on ${formattedDate} at ${booking.booking_time} has been cancelled.`,
      link: '/parent',
      read: false,
    })
  }

  // Automatically attempt calendar sync cancellation for both users
  try {
    await supabase.functions.invoke('calendar-sync', {
      body: { action: 'cancel-event', bookingId },
    })
  } catch (cErr) {
    console.warn('Calendar sync cancel notification error:', cErr)
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
