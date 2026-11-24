/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text, Img
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive UK'

interface Props {
  recipientName?: string
  provider?: string
  errorMessage?: string
}

const CalendarSyncErrorEmail = ({
  recipientName,
  provider = 'Google Calendar',
  errorMessage = 'The calendar authentication token expired or was revoked.',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Action Required: {provider} Sync Issue — {SITE_NAME}</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerName}>Visual Drive UK</Text>
        </Section>
        <Section style={content}>
          <Heading style={h1}>Calendar Sync Issue</Heading>
          <Text style={text}>Hi {recipientName || 'there'}, we encountered a problem synchronising your driving lessons with your {provider}.</Text>
          <Section style={detailBox}>
            <Text style={dl}>Provider</Text>
            <Text style={dv}>{provider}</Text>
            <Text style={dl}>Issue Details</Text>
            <Text style={errorText}>{errorMessage}</Text>
          </Section>
          <Text style={text}>To restore automatic calendar synchronisation, please reconnect your calendar from your dashboard.</Text>
          <Section style={ctaWrap}>
            <Button style={btn} href="https://visualdrive.co.uk/instructor-dashboard">Reconnect Calendar</Button>
          </Section>
        </Section>
        <Section style={footer}>
          <Hr style={hr} />
          <Text style={ft}>You can also subscribe via our direct iCal/Webcal calendar feed at any time.</Text>
          <Text style={fb}>Visual Drive UK · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CalendarSyncErrorEmail,
  subject: (data: Record<string, any>) => `Action Required: Reconnect ${data.provider || 'Calendar'} - Visual Drive UK`,
  displayName: 'Calendar Sync Error',
  previewData: {
    recipientName: 'James Wilson',
    provider: 'Google Calendar',
    errorMessage: 'OAuth token expired and could not be refreshed. Please re-authenticate.',
  },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#DC2626', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const detailBox = { backgroundColor: '#fef2f2', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px', border: '1px solid #fecaca' }
const dl = { fontSize: '11px', color: '#991b1b', textTransform: 'uppercase' as const, letterSpacing: '0.5px', margin: '0 0 2px', fontWeight: '600' as const }
const dv = { fontSize: '14px', color: '#0f172a', margin: '0 0 12px', fontWeight: '500' as const }
const errorText = { fontSize: '13px', color: '#b91c1c', margin: '0 0 12px', fontWeight: '500' as const }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#DC2626', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px', lineHeight: '1.5' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
