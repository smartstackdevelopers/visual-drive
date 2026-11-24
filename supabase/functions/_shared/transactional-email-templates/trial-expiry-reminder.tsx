/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,  Img } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'

interface Props { name?: string; expiryDate?: string; daysLeft?: number }

const TrialExpiryReminderEmail = ({ name, expiryDate, daysLeft = 2 }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Visual Drive free trial expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''}</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}><Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} /><Text style={headerName}>Visual Drive</Text></Section>
        <Section style={content}>
          <Heading style={h1}>{name ? `Hey ${name},` : 'Hey there,'}</Heading>
          <Text style={text}>
            Your free trial on {SITE_NAME} is ending {daysLeft <= 1 ? 'tomorrow' : `in ${daysLeft} days`}{expiryDate ? ` (${expiryDate})` : ''}.
          </Text>
          <Text style={text}>
            To keep your profile visible to learners and continue receiving booking requests, subscribe to our instructor plan for just <strong>£8.99/month</strong>.
          </Text>
          <Section style={ctaWrap}><Button style={btn} href="https://visualdrive.co.uk/instructor-dashboard">Subscribe Now</Button></Section>
          <Hr style={hr} />
          <Text style={smallTitle}>What happens if you don't subscribe?</Text>
          <Text style={smallText}>
            Your instructor profile will be hidden from search results. Your reviews and account data will be safely preserved — you can reactivate anytime by subscribing.
          </Text>
        </Section>
        <Section style={footer}><Hr style={hr} /><Text style={ft}>Best regards, The {SITE_NAME} Team</Text><Text style={fb}>Visual Drive · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text></Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TrialExpiryReminderEmail,
  subject: (data: Record<string, any>) => `Your Visual Drive trial expires in ${data?.daysLeft ?? 2} day${(data?.daysLeft ?? 2) !== 1 ? 's' : ''}`,
  displayName: 'Trial expiry reminder',
  previewData: { name: 'Sarah', expiryDate: '31 March 2026', daysLeft: 2 },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const smallTitle = { fontSize: '14px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 6px' }
const smallText = { fontSize: '13px', color: '#475569', lineHeight: '1.5', margin: '0 0 16px' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '20px 0' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
