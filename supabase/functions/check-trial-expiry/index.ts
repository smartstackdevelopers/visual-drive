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
    console.error('Missing required environment variables')
    return new Response(JSON.stringify({ error: 'Server config error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Authorize: caller must present the service role key or a CRON_SECRET
  const bearer = (req.headers.get('Authorization') || '').replace('Bearer ', '').trim()
  const cronSecret = Deno.env.get('CRON_SECRET')
  if (bearer !== supabaseServiceKey && (!cronSecret || bearer !== cronSecret)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  // Find instructors whose trial ends in ~2 days (between 1.5 and 2.5 days from now)
  const now = new Date()
  const windowStart = new Date(now.getTime() + 1.5 * 24 * 60 * 60 * 1000)
  const windowEnd = new Date(now.getTime() + 2.5 * 24 * 60 * 60 * 1000)

  // Get instructor profiles with trials expiring in the window
  const { data: expiringProfiles, error: profileError } = await supabase
    .from('profiles')
    .select('user_id, full_name, trial_ends_at')
    .eq('subscription_active', false)
    .gte('trial_ends_at', windowStart.toISOString())
    .lte('trial_ends_at', windowEnd.toISOString())

  if (profileError) {
    console.error('Failed to query expiring trials', profileError)
    return new Response(JSON.stringify({ error: 'Query failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!expiringProfiles?.length) {
    return new Response(JSON.stringify({ processed: 0, message: 'No expiring trials' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Check which of these users are instructors
  const userIds = expiringProfiles.map((p) => p.user_id)
  const { data: instructorRoles } = await supabase
    .from('user_roles')
    .select('user_id')
    .in('user_id', userIds)
    .eq('role', 'instructor')

  const instructorUserIds = new Set((instructorRoles ?? []).map((r) => r.user_id))

  // Get user emails from auth (service role can access)
  let sentCount = 0
  for (const profile of expiringProfiles) {
    if (!instructorUserIds.has(profile.user_id)) continue

    // Check if we already sent a reminder for this trial period
    const idempotencyKey = `trial-expiry-${profile.user_id}-${profile.trial_ends_at}`
    const { data: existingLog } = await supabase
      .from('email_send_log')
      .select('id')
      .eq('message_id', idempotencyKey)
      .maybeSingle()

    if (existingLog) {
      console.log('Already sent reminder', { user_id: profile.user_id })
      continue
    }

    // Get user email
    const { data: userData } = await supabase.auth.admin.getUserById(profile.user_id)
    if (!userData?.user?.email) continue

    const trialEnd = new Date(profile.trial_ends_at!)
    const daysLeft = Math.ceil((trialEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
    const expiryDate = trialEnd.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric',
    })

    // Send transactional email
    const { error: sendError } = await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'trial-expiry-reminder',
        recipientEmail: userData.user.email,
        idempotencyKey,
        templateData: {
          name: profile.full_name || undefined,
          expiryDate,
          daysLeft,
        },
      },
    })

    if (sendError) {
      console.error('Failed to send trial expiry email', {
        user_id: profile.user_id,
        error: sendError,
      })
    } else {
      sentCount++
      console.log('Trial expiry reminder sent', {
        user_id: profile.user_id,
        days_left: daysLeft,
      })
    }
  }

  return new Response(
    JSON.stringify({ processed: expiringProfiles.length, sent: sentCount }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
})
