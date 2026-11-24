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

  const { action, ...params } = await req.json()

  if (action === 'notify-message') {
    const { receiverId, messageContent } = params
    if (!receiverId) {
      return new Response(JSON.stringify({ error: 'receiverId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: receiverAuth } = await supabase.auth.admin.getUserById(receiverId)
    const { data: senderProfile } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle()
    const { data: receiverProfile } = await supabase.from('profiles').select('full_name').eq('user_id', receiverId).maybeSingle()

    if (receiverAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'new-message',
          recipientEmail: receiverAuth.user.email,
          idempotencyKey: `msg-${user.id}-${receiverId}-${Date.now()}`,
          templateData: {
            recipientName: receiverProfile?.full_name || 'there',
            senderName: senderProfile?.full_name || 'A user',
            messagePreview: messageContent?.slice(0, 150) || '',
          },
        },
      })
    }
  } else if (action === 'notify-booking-status') {
    const { bookingId, status } = params
    if (!bookingId || !status) {
      return new Response(JSON.stringify({ error: 'bookingId and status required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: booking } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle()
    if (!booking) {
      return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: studentAuth } = await supabase.auth.admin.getUserById(booking.student_id)
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', booking.instructor_id).maybeSingle()
    const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

    if (studentAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-status-change',
          recipientEmail: studentAuth.user.email,
          idempotencyKey: `booking-status-${bookingId}-${status}`,
          templateData: {
            studentName: booking.student_name || 'Student',
            instructorName: instructorProfile?.full_name || 'Instructor',
            date: formattedDate,
            time: booking.booking_time,
            duration: String(booking.duration),
            price: String(booking.price),
            status,
            pickupLocation: booking.pickup_location || undefined,
          },
        },
      })
    }

    // In-app notifications
    await supabase.from('notifications').insert({
      user_id: booking.student_id,
      type: 'booking_status',
      title: `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your driving lesson on ${formattedDate} at ${booking.booking_time} has been ${status}.`,
      link: '/student',
      read: false,
    })

    // If confirmed, notify linked parent if consent granted
    if (status === 'confirmed') {
      const { data: parentLink } = await supabase
        .from('parent_student_links')
        .select('parent_id')
        .eq('student_id', booking.student_id)
        .maybeSingle()

      if (parentLink?.parent_id) {
        await supabase.from('notifications').insert({
          user_id: parentLink.parent_id,
          type: 'parent_booking_confirmed',
          title: 'Learner Lesson Confirmed',
          message: `Driving lesson for ${booking.student_name || 'your child'} on ${formattedDate} at ${booking.booking_time} has been confirmed.`,
          link: '/parent',
          read: false,
        })
      }
    }
  } else if (action === 'notify-booking-created') {
    const { bookingId } = params
    if (!bookingId) {
      return new Response(JSON.stringify({ error: 'bookingId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: booking } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle()
    if (!booking) {
      return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: studentAuth } = await supabase.auth.admin.getUserById(booking.student_id)
    const { data: instructorAuth } = await supabase.auth.admin.getUserById(booking.instructor_id)
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', booking.instructor_id).maybeSingle()
    const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

    // Email instructor
    if (instructorAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-notification-instructor',
          recipientEmail: instructorAuth.user.email,
          idempotencyKey: `booking-created-inst-${bookingId}`,
          templateData: {
            instructorName: instructorProfile?.full_name || 'Instructor',
            studentName: booking.student_name || 'Student',
            date: formattedDate,
            time: booking.booking_time,
            duration: String(booking.duration || 2),
            price: String(booking.price || 0),
            pickupLocation: booking.pickup_location || undefined,
          },
        },
      })
    }

    // Email student confirmation
    if (studentAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-confirmation',
          recipientEmail: studentAuth.user.email,
          idempotencyKey: `booking-created-stud-${bookingId}`,
          templateData: {
            studentName: booking.student_name || 'Student',
            instructorName: instructorProfile?.full_name || 'Instructor',
            date: formattedDate,
            time: booking.booking_time,
            duration: String(booking.duration || 2),
            price: String(booking.price || 0),
            pickupLocation: booking.pickup_location || undefined,
          },
        },
      })
    }

    // In-app notifications
    await supabase.from('notifications').insert([
      {
        user_id: booking.instructor_id,
        type: 'new_booking_request',
        title: 'New Lesson Request',
        message: `${booking.student_name || 'A student'} requested a lesson on ${formattedDate} at ${booking.booking_time}.`,
        link: '/instructor',
        read: false,
      },
      {
        user_id: booking.student_id,
        type: 'booking_placed',
        title: 'Lesson Requested',
        message: `Your booking request for ${formattedDate} at ${booking.booking_time} was submitted.`,
        link: '/student',
        read: false,
      },
    ])
  } else if (action === 'notify-booking-rescheduled') {
    const { bookingId, oldDate, oldTime, newDate, newTime, reason } = params
    if (!bookingId) {
      return new Response(JSON.stringify({ error: 'bookingId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: booking } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle()
    if (!booking) {
      return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: studentAuth } = await supabase.auth.admin.getUserById(booking.student_id)
    const { data: instructorAuth } = await supabase.auth.admin.getUserById(booking.instructor_id)
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', booking.instructor_id).maybeSingle()

    const formattedOldDate = oldDate ? new Date(oldDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined
    const formattedNewDate = newDate ? new Date(newDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : new Date(booking.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    const effectiveNewTime = newTime || booking.booking_time

    const templateData = {
      studentName: booking.student_name || 'Student',
      instructorName: instructorProfile?.full_name || 'Instructor',
      oldDate: formattedOldDate,
      oldTime,
      newDate: formattedNewDate,
      newTime: effectiveNewTime,
      duration: String(booking.duration || 2),
      reason: reason || booking.reschedule_reason || 'Schedule adjustment',
      pickupLocation: booking.pickup_location || undefined,
    }

    if (studentAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-rescheduled',
          recipientEmail: studentAuth.user.email,
          idempotencyKey: `reschedule-stud-${bookingId}-${Date.now()}`,
          templateData: { ...templateData, recipientName: booking.student_name || 'Student' },
        },
      })
    }

    if (instructorAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'booking-rescheduled',
          recipientEmail: instructorAuth.user.email,
          idempotencyKey: `reschedule-inst-${bookingId}-${Date.now()}`,
          templateData: { ...templateData, recipientName: instructorProfile?.full_name || 'Instructor' },
        },
      })
    }

    // In-app notifications
    await supabase.from('notifications').insert([
      {
        user_id: booking.student_id,
        type: 'booking_rescheduled',
        title: 'Lesson Rescheduled',
        message: `Your driving lesson has been moved to ${formattedNewDate} at ${effectiveNewTime}.`,
        link: '/student',
        read: false,
      },
      {
        user_id: booking.instructor_id,
        type: 'booking_rescheduled',
        title: 'Lesson Rescheduled',
        message: `Lesson with ${booking.student_name || 'Student'} rescheduled to ${formattedNewDate} at ${effectiveNewTime}.`,
        link: '/instructor',
        read: false,
      },
    ])
  } else if (action === 'notify-calendar-error') {
    const { targetUserId, provider, errorMessage } = params
    const uid = targetUserId || user.id
    const { data: targetAuth } = await supabase.auth.admin.getUserById(uid)
    const { data: targetProfile } = await supabase.from('profiles').select('full_name').eq('user_id', uid).maybeSingle()

    if (targetAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'calendar-sync-error',
          recipientEmail: targetAuth.user.email,
          idempotencyKey: `cal-err-${uid}-${Date.now()}`,
          templateData: {
            recipientName: targetProfile?.full_name || 'there',
            provider: provider || 'Calendar',
            errorMessage: errorMessage || 'Authentication token expired or sync failed',
          },
        },
      })
    }

    await supabase.from('notifications').insert({
      user_id: uid,
      type: 'calendar_sync_error',
      title: 'Calendar Sync Notice',
      message: `Could not sync lesson with ${provider || 'your calendar'}: ${errorMessage || 'Please reconnect in calendar settings'}.`,
      link: '/instructor',
      read: false,
    })
  } else if (action === 'notify-cancellation-request') {
    const { bookingId, reason, studentName } = params
    if (!bookingId) {
      return new Response(JSON.stringify({ error: 'bookingId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: booking } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle()
    if (!booking) {
      return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: instructorAuth } = await supabase.auth.admin.getUserById(booking.instructor_id)
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', booking.instructor_id).maybeSingle()
    const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

    if (instructorAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'cancellation-request-instructor',
          recipientEmail: instructorAuth.user.email,
          idempotencyKey: `cancel-req-${bookingId}`,
          templateData: {
            instructorName: instructorProfile?.full_name || 'Instructor',
            studentName: studentName || booking.student_name || 'Student',
            date: formattedDate,
            time: booking.booking_time,
            reason: reason || 'Not specified',
          },
        },
      })
    }
  } else if (action === 'notify-progress-update') {
    const { studentId, content, lessonNumber } = params
    if (!studentId) {
      return new Response(JSON.stringify({ error: 'studentId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: studentAuth } = await supabase.auth.admin.getUserById(studentId)
    const { data: senderProfile } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle()
    const { data: studentProfile } = await supabase.from('profiles').select('full_name').eq('user_id', studentId).maybeSingle()

    if (studentAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'progress-update',
          recipientEmail: studentAuth.user.email,
          idempotencyKey: `progress-${user.id}-${studentId}-${Date.now()}`,
          templateData: {
            studentName: studentProfile?.full_name || 'there',
            instructorName: senderProfile?.full_name || 'Your instructor',
            content: content || '',
            lessonNumber: lessonNumber || undefined,
          },
        },
      })
    }
  } else if (action === 'notify-lesson-feedback') {
    const { instructorId, studentId, bookingId, rating, notes, skillsPracticed } = params
    if (!instructorId || !studentId || !bookingId) {
      return new Response(JSON.stringify({ error: 'instructorId, studentId, bookingId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: instructorAuth } = await supabase.auth.admin.getUserById(instructorId)
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', instructorId).maybeSingle()
    const { data: studentProfile } = await supabase.from('profiles').select('full_name').eq('user_id', studentId).maybeSingle()

    if (instructorAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'lesson-feedback-submitted',
          recipientEmail: instructorAuth.user.email,
          idempotencyKey: `lesson-feedback-${bookingId}`,
          templateData: {
            studentName: studentProfile?.full_name || 'Student',
            instructorName: instructorProfile?.full_name || 'Instructor',
            rating,
            notes: notes || undefined,
            skillsPracticed: skillsPracticed || [],
          },
        },
      })
    }
  } else if (action === 'notify-recurring-booking') {
    const { studentId, instructorId, dayOfWeek, timeSlot, duration, price } = params
    if (!studentId || !instructorId) {
      return new Response(JSON.stringify({ error: 'studentId and instructorId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: studentAuth } = await supabase.auth.admin.getUserById(studentId)
    const { data: studentProfile } = await supabase.from('profiles').select('full_name').eq('user_id', studentId).maybeSingle()
    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', instructorId).maybeSingle()

    if (studentAuth?.user?.email) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'recurring-booking-confirmed',
          recipientEmail: studentAuth.user.email,
          idempotencyKey: `recurring-${studentId}-${instructorId}-${dayOfWeek}-${timeSlot}`,
          templateData: {
            studentName: studentProfile?.full_name || 'there',
            instructorName: instructorProfile?.full_name || 'Your instructor',
            dayOfWeek,
            timeSlot,
            duration: duration || 1,
            price: price || 0,
          },
        },
      })
    }
  } else if (action === 'notify-holiday-mode') {
    const { instructorId } = params
    if (!instructorId) {
      return new Response(JSON.stringify({ error: 'instructorId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: instructorProfile } = await supabase.from('profiles').select('full_name').eq('user_id', instructorId).maybeSingle()
    // Find students who have had bookings with this instructor
    const { data: bookings } = await supabase
      .from('bookings')
      .select('student_id')
      .eq('instructor_id', instructorId)
      .eq('status', 'confirmed')
    
    const uniqueStudentIds = [...new Set((bookings || []).map((b: any) => b.student_id))]
    
    for (const sid of uniqueStudentIds) {
      const { data: studentAuth } = await supabase.auth.admin.getUserById(sid)
      const { data: studentProfile } = await supabase.from('profiles').select('full_name').eq('user_id', sid).maybeSingle()
      
      if (studentAuth?.user?.email) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'instructor-holiday-mode',
            recipientEmail: studentAuth.user.email,
            idempotencyKey: `holiday-${instructorId}-${sid}-${Date.now()}`,
            templateData: {
              studentName: studentProfile?.full_name || 'there',
              instructorName: instructorProfile?.full_name || 'Your instructor',
            },
          },
        })
      }
    }
  } else if (action === 'award-achievements') {
    const { badgesToAward } = params
    if (!Array.isArray(badgesToAward) || badgesToAward.length === 0) {
      return new Response(JSON.stringify({ error: 'badgesToAward array required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    for (const badge of badgesToAward) {
      if (!badge.key || !badge.label) continue
      await supabase.from('achievements').insert({
        user_id: user.id,
        badge_key: badge.key,
        badge_label: badge.label,
      })
      // Send achievement email
      const userAuth = await supabase.auth.admin.getUserById(user.id)
      if (userAuth.data?.user?.email) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'achievement-earned',
            recipientEmail: userAuth.data.user.email,
            idempotencyKey: `achievement-${user.id}-${badge.key}`,
            templateData: { name: user.user_metadata?.full_name || '', badgeLabel: badge.label },
          },
        })
      }
    }
  } else if (action === 'assign-instructor-role') {
    // Self-assignment goes through self_assign_role which blocks escalation
    // if the user already holds any non-student role.
    const userScoped = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { error } = await userScoped.rpc('self_assign_role', { _role: 'instructor' })
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
  } else if (action === 'assign-school-owner-role') {
    const userScoped = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { error } = await userScoped.rpc('self_assign_role', { _role: 'school_owner' })
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
  } else if (action === 'process-referral') {
    const { referralCode } = params
    if (!referralCode || typeof referralCode !== 'string') {
      return new Response(JSON.stringify({ error: 'referralCode required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const code = referralCode.trim().toUpperCase()

    // Look up the referrer by code
    const { data: referrerProfile } = await supabase
      .from('profiles')
      .select('user_id, trial_ends_at, subscription_active')
      .eq('referral_code', code)
      .maybeSingle()

    if (!referrerProfile) {
      return new Response(JSON.stringify({ error: 'Invalid referral code' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Don't let users refer themselves
    if (referrerProfile.user_id === user.id) {
      return new Response(JSON.stringify({ error: 'Cannot refer yourself' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Check if this referred user already has a completed referral
    const { data: existingRef } = await supabase
      .from('referrals')
      .select('id')
      .eq('referred_user_id', user.id)
      .eq('status', 'completed')
      .maybeSingle()

    if (existingRef) {
      return new Response(JSON.stringify({ error: 'Referral already processed' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const REWARD_DAYS = 7

    // Create referral record
    await supabase.from('referrals').insert({
      referrer_id: referrerProfile.user_id,
      referred_user_id: user.id,
      referral_code: code,
      status: 'completed',
      reward_days: REWARD_DAYS,
      completed_at: new Date().toISOString(),
    })

    // Extend referrer's trial_ends_at by 7 days
    const now = new Date()
    const currentEnd = referrerProfile.trial_ends_at
      ? new Date(referrerProfile.trial_ends_at)
      : now
    // If trial already expired, extend from now
    const baseDate = currentEnd < now ? now : currentEnd
    baseDate.setDate(baseDate.getDate() + REWARD_DAYS)

    await supabase
      .from('profiles')
      .update({ trial_ends_at: baseDate.toISOString() })
      .eq('user_id', referrerProfile.user_id)

    // Create notification for referrer
    const { data: referredProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('user_id', user.id)
      .maybeSingle()

    await supabase.from('notifications').insert({
      user_id: referrerProfile.user_id,
      type: 'referral',
      title: 'Referral Reward!',
      message: `${referredProfile?.full_name || 'A new instructor'} signed up with your referral code. You earned ${REWARD_DAYS} days free!`,
      link: '/referrals',
    })
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
