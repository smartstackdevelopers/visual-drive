/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text, Img
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive UK'

interface Props {
  recipientName?: string
  amount?: string
  currency?: string
  receiptNumber?: string
  lessonType?: string
  instructorName?: string
  bookingDate?: string
  paymentMethod?: string
}

const PaymentConfirmationEmail = ({
  recipientName,
  amount,
  currency = 'GBP',
  receiptNumber,
  lessonType,
  instructorName,
  bookingDate,
  paymentMethod = 'Card (Stripe)',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Payment Receipt: £{amount || '0.00'} — {SITE_NAME}</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerName}>Visual Drive UK</Text>
        </Section>
        <Section style={content}>
          <Heading style={h1}>Payment Confirmed</Heading>
          <Text style={text}>Hi {recipientName || 'there'}, thank you for your payment. Here is your official receipt.</Text>
          <Section style={detailBox}>
            <Text style={dl}>Amount Paid</Text>
            <Text style={amountText}>£{amount || '0.00'} {currency}</Text>
            <Text style={dl}>Receipt Number</Text>
            <Text style={dv}>{receiptNumber || 'REC-' + Math.floor(Math.random() * 899999 + 100000)}</Text>
            {lessonType && (
              <>
                <Text style={dl}>Lesson Service</Text>
                <Text style={dv}>{lessonType}</Text>
              </>
            )}
            {instructorName && (
              <>
                <Text style={dl}>Instructor</Text>
                <Text style={dv}>{instructorName}</Text>
              </>
            )}
            {bookingDate && (
              <>
                <Text style={dl}>Lesson Date</Text>
                <Text style={dv}>{bookingDate}</Text>
              </>
            )}
            <Text style={dl}>Payment Method</Text>
            <Text style={dv}>{paymentMethod}</Text>
          </Section>
          <Section style={ctaWrap}>
            <Button style={btn} href="https://visualdrive.co.uk/student-dashboard">View Booking & Receipt</Button>
          </Section>
        </Section>
        <Section style={footer}>
          <Hr style={hr} />
          <Text style={ft}>This receipt confirms your lesson reservation. All payments are processed securely via Stripe UK.</Text>
          <Text style={fb}>Visual Drive UK · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: PaymentConfirmationEmail,
  subject: (data: Record<string, any>) => `Payment Receipt: £${data.amount || '0.00'} - Visual Drive UK`,
  displayName: 'Payment Confirmation',
  previewData: {
    recipientName: 'Oliver Taylor',
    amount: '75.00',
    currency: 'GBP',
    receiptNumber: 'REC-982341',
    lessonType: '2-Hour Intensive Automatic Driving Lesson',
    instructorName: 'David Miller (ADI)',
    bookingDate: '30 Nov 2026',
    paymentMethod: 'Visa ending in 4242 (Stripe)',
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
const detailBox = { backgroundColor: '#f8fafc', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px', border: '1px solid #e2e8f0' }
const dl = { fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '0.5px', margin: '0 0 2px', fontWeight: '600' as const }
const dv = { fontSize: '14px', color: '#0f172a', margin: '0 0 12px', fontWeight: '500' as const }
const amountText = { fontSize: '20px', color: '#1570EF', margin: '0 0 12px', fontWeight: '700' as const }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px', lineHeight: '1.5' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
