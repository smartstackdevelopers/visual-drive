import { createClient } from 'npm:@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@18.5.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : ''
  console.log(`[DEACTIVATE-EXPIRED-TRIALS] ${step}${detailsStr}`)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')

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
  const now = new Date().toISOString()

  try {
    logStep('Starting expired trial check')

    // Find instructors whose trial has expired, who are not subscribed, and are still published
    const { data: expiredProfiles, error: queryError } = await supabase
      .from('profiles')
      .select('user_id, full_name, trial_ends_at, published, subscription_active')
      .eq('subscription_active', false)
      .eq('published', true)
      .lt('trial_ends_at', now)
      .not('trial_ends_at', 'is', null)

    if (queryError) {
      logStep('Query error', { error: queryError })
      return new Response(JSON.stringify({ error: 'Query failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!expiredProfiles?.length) {
      logStep('No expired trials found')
      return new Response(JSON.stringify({ processed: 0, deactivated: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    logStep('Found candidates', { count: expiredProfiles.length })

    // Filter to only instructors
    const userIds = expiredProfiles.map((p) => p.user_id)
    const { data: instructorRoles } = await supabase
      .from('user_roles')
      .select('user_id')
      .in('user_id', userIds)
      .eq('role', 'instructor')

    const instructorUserIds = new Set((instructorRoles ?? []).map((r) => r.user_id))

    // Double-check against Stripe for each instructor before deactivating
    const stripe = stripeKey ? new Stripe(stripeKey, { apiVersion: '2023-10-16' }) : null
    let deactivatedCount = 0

    for (const profile of expiredProfiles) {
      if (!instructorUserIds.has(profile.user_id)) continue

      // If Stripe is configured, verify no active subscription exists
      if (stripe) {
        const { data: userData } = await supabase.auth.admin.getUserById(profile.user_id)
        if (userData?.user?.email) {
          const customers = await stripe.customers.list({ email: userData.user.email, limit: 1 })
          if (customers.data.length > 0) {
            const subscriptions = await stripe.subscriptions.list({
              customer: customers.data[0].id,
              status: 'active',
              limit: 1,
            })
            if (subscriptions.data.length > 0) {
              // They actually have an active subscription — sync it instead
              await supabase
                .from('profiles')
                .update({ subscription_active: true })
                .eq('user_id', profile.user_id)
              logStep('Synced active subscription', { user_id: profile.user_id })
              continue
            }
          }
        }
      }

      // Unpublish the instructor
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ published: false })
        .eq('user_id', profile.user_id)

      if (updateError) {
        logStep('Failed to deactivate', { user_id: profile.user_id, error: updateError })
        continue
      }

      deactivatedCount++
      logStep('Deactivated instructor', { user_id: profile.user_id, name: profile.full_name })

      // Send notification
      await supabase.from('notifications').insert({
        user_id: profile.user_id,
        title: 'Trial Expired',
        message: 'Your free trial has ended and your profile has been unpublished. Subscribe to make your profile visible to students again.',
        type: 'subscription',
        link: '/instructor-dashboard',
      })
    }

    logStep('Completed', { processed: expiredProfiles.length, deactivated: deactivatedCount })

    return new Response(
      JSON.stringify({ processed: expiredProfiles.length, deactivated: deactivatedCount }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logStep('ERROR', { message: errorMessage })
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
