/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text, Img
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'

interface Props {
  recipientName?: string
  studentName?: string
  instructorName?: string
  oldDate?: string
  oldTime?: string
  newDate?: string
  newTime?: string
  duration?: string
  reason?: string
  pickupLocation?: string
}

const BookingRescheduledEmail = ({
  recipientName,
  studentName,
  instructorName,
  oldDate,
  oldTime,
  newDate,
  newTime,
  duration,
  reason,
  pickupLocation,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Lesson Rescheduled: {newDate || 'New date'} at {newTime || 'TBC'} — {SITE_NAME}</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerName}>Visual Drive UK</Text>
        </Section>
        <Section style={content}>
          <Heading style={h1}>Lesson Rescheduled</Heading>
          <Text style={text}>Hi {recipientName || 'there'}, your driving lesson has been successfully rescheduled.</Text>
          <Section style={detailBox}>
            <Text style={dl}>New Date & Time</Text>
            <Text style={dvHighlight}>{newDate || 'TBC'} at {newTime || 'TBC'}</Text>
            {oldDate && (
              <>
                <Text style={dl}>Previous Schedule</Text>
                <Text style={dvOld}>{oldDate} at {oldTime || 'TBC'}</Text>
              </>
            )}
            <Text style={dl}>Instructor</Text>
            <Text style={dv}>{instructorName || 'Your Instructor'}</Text>
            <Text style={dl}>Student</Text>
            <Text style={dv}>{studentName || 'Student'}</Text>
            <Text style={dl}>Duration</Text>
            <Text style={dv}>{duration || '2'} hour(s)</Text>
            {pickupLocation && (
              <>
                <Text style={dl}>Pickup Location</Text>
                <Text style={dv}>{pickupLocation}</Text>
              </>
            )}
            {reason && (
              <>
                <Text style={dl}>Reason</Text>
                <Text style={dv}>{reason}</Text>
              </>
            )}
          </Section>
          <Section style={ctaWrap}>
            <Button style={btn} href="https://visualdrive.co.uk/student-dashboard">View Updated Schedule</Button>
          </Section>
        </Section>
        <Section style={footer}>
          <Hr style={hr} />
          <Text style={ft}>Calendar synchronisation: If your calendar is connected, your event has been automatically updated in London time (GMT/BST).</Text>
          <Text style={fb}>Visual Drive UK · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: BookingRescheduledEmail,
  subject: (data: Record<string, any>) => `Lesson Rescheduled: ${data.newDate || 'New date'} at ${data.newTime || 'TBC'}`,
  displayName: 'Lesson Rescheduled',
  previewData: {
    recipientName: 'Alex Smith',
    studentName: 'Alex Smith',
    instructorName: 'Sarah Jenkins (ADI)',
    oldDate: '24 Nov 2026',
    oldTime: '10:00 AM',
    newDate: '26 Nov 2026',
    newTime: '14:00 PM',
    duration: '2',
    reason: 'Instructor vehicle scheduled service',
    pickupLocation: '15 High Street, London SW1A 1AA',
  },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const detailBox = { backgroundColor: '#f0fdf4', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px', border: '1px solid #bbf7d0' }
const dl = { fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '0.5px', margin: '0 0 2px', fontWeight: '600' as const }
const dv = { fontSize: '14px', color: '#0f172a', margin: '0 0 12px', fontWeight: '500' as const }
const dvHighlight = { fontSize: '15px', color: '#15803d', margin: '0 0 12px', fontWeight: '700' as const }
const dvOld = { fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through', margin: '0 0 12px', fontWeight: '500' as const }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px', lineHeight: '1.5' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
