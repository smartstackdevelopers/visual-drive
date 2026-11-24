/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,  Img } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'

interface Props { recipientName?: string; instructorName?: string; studentName?: string; date?: string; time?: string; duration?: string; pickupLocation?: string }

const LessonReminderEmail = ({ recipientName, instructorName, studentName, date, time, duration, pickupLocation }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Lesson reminder: {date || 'tomorrow'} at {time || 'TBC'} — {SITE_NAME}</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}><Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} /><Text style={headerName}>Visual Drive</Text></Section>
        <Section style={content}>
          <Heading style={h1}>Lesson Tomorrow</Heading>
          <Text style={text}>Hi {recipientName || 'there'}, just a friendly reminder about your upcoming driving lesson.</Text>
          <Section style={detailBox}>
            <Text style={dl}>Instructor</Text><Text style={dv}>{instructorName || 'Your instructor'}</Text>
            <Text style={dl}>Student</Text><Text style={dv}>{studentName || 'Student'}</Text>
            <Text style={dl}>Date & Time</Text><Text style={dv}>{date || 'Tomorrow'} at {time || 'TBC'}</Text>
            <Text style={dl}>Duration</Text><Text style={dv}>{duration || '1'} hour(s)</Text>
            {pickupLocation && (<><Text style={dl}>Pickup Location</Text><Text style={dv}>{pickupLocation}</Text></>)}
          </Section>
          <Section style={ctaWrap}><Button style={btn} href="https://visualdrive.co.uk/student-dashboard">View My Bookings</Button></Section>
        </Section>
        <Section style={footer}><Hr style={hr} /><Text style={ft}>Need to reschedule? Contact your instructor as soon as possible.</Text><Text style={fb}>Visual Drive · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text></Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: LessonReminderEmail,
  subject: (data: Record<string, any>) => `Lesson reminder: ${data.date || 'tomorrow'} at ${data.time || 'TBC'}`,
  displayName: 'Lesson reminder (24h)',
  previewData: { recipientName: 'Sarah', instructorName: 'James Wilson', studentName: 'Sarah', date: '15 Jan 2026', time: '10:00 AM', duration: '2', pickupLocation: '123 High Street, Leeds' },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const detailBox = { backgroundColor: '#f0f5ff', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px', border: '1px solid #dbeafe' }
const dl = { fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' as const, letterSpacing: '0.5px', margin: '0 0 2px', fontWeight: '600' as const }
const dv = { fontSize: '14px', color: '#0f172a', margin: '0 0 12px', fontWeight: '500' as const }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
