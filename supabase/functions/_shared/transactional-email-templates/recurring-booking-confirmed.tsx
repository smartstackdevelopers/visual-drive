/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,  Img } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

interface Props { studentName?: string; instructorName?: string; dayOfWeek?: number; timeSlot?: string; duration?: number; price?: number }

const RecurringBookingConfirmedEmail = ({ studentName, instructorName, dayOfWeek, timeSlot, duration, price }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your weekly recurring lesson has been set up</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}><Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} /><Text style={headerName}>Visual Drive</Text></Section>
        <Section style={content}>
          <Heading style={h1}>Recurring Lesson Confirmed</Heading>
          <Text style={text}>{studentName ? `Hi ${studentName}, your` : 'Your'} weekly recurring driving lesson has been set up successfully.</Text>
          <Section style={detailBox}>
            <Text style={dl}>Schedule</Text><Text style={dv}>Every {dayOfWeek !== undefined ? DAYS[dayOfWeek] : 'week'} at {timeSlot || 'TBC'}</Text>
            <Text style={dl}>Duration</Text><Text style={dv}>{duration || 1} hour{(duration || 1) > 1 ? 's' : ''}</Text>
            <Text style={dl}>Instructor</Text><Text style={dv}>{instructorName || 'Your instructor'}</Text>
            <Text style={dl}>Price</Text><Text style={dv}>£{price || 0} per lesson</Text>
          </Section>
          <Section style={infoBox}>
            <Text style={infoTitle}>How it works</Text>
            <Text style={infoText}>Your lesson repeats every week at the same time. You can cancel or modify individual lessons from your dashboard.</Text>
          </Section>
          <Section style={ctaWrap}><Button style={btn} href="https://visualdrive.co.uk/student-dashboard">View My Lessons</Button></Section>
        </Section>
        <Section style={footer}><Hr style={hr} /><Text style={ft}>Best regards, The {SITE_NAME} Team</Text><Text style={fb}>Visual Drive · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text></Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: RecurringBookingConfirmedEmail,
  subject: 'Your weekly recurring lesson is confirmed',
  displayName: 'Recurring booking confirmed',
  previewData: { studentName: 'Sarah', instructorName: 'James', dayOfWeek: 3, timeSlot: '10:00', duration: 2, price: 60 },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const detailBox = { backgroundColor: '#ecfdf5', borderRadius: '8px', padding: '16px 20px', margin: '0 0 16px', border: '1px solid #a7f3d0' }
const dl = { fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' as const, letterSpacing: '0.5px', margin: '0 0 2px', fontWeight: '600' as const }
const dv = { fontSize: '14px', color: '#0f172a', margin: '0 0 12px', fontWeight: '500' as const }
const infoBox = { backgroundColor: '#f0f5ff', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px', border: '1px solid #dbeafe' }
const infoTitle = { fontSize: '12px', fontWeight: '700' as const, color: '#1570EF', margin: '0 0 6px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const infoText = { fontSize: '14px', color: '#0f172a', lineHeight: '1.6', margin: '0' }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
