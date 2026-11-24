/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,  Img } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'

interface Props { instructorName?: string; studentName?: string; rating?: number; comment?: string }

const NewReviewNotification = ({ instructorName, studentName, rating, comment }: Props) => {
  const stars = '★'.repeat(rating || 5) + '☆'.repeat(5 - (rating || 5))
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>You received a new {rating}-star review on {SITE_NAME}</Preview>
      <Body style={body}>
        <Container style={wrapper}>
          <Section style={header}><Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} /><Text style={headerName}>Visual Drive</Text></Section>
          <Section style={content}>
            <Heading style={h1}>New Review Received</Heading>
            <Text style={text}>Hi {instructorName || 'there'}, <strong>{studentName || 'a student'}</strong> just left you a review.</Text>
            <Section style={reviewBox}>
              <Text style={starsStyle}>{stars}</Text>
              {comment && <Text style={commentStyle}>"{comment}"</Text>}
              <Text style={reviewerStyle}>— {studentName || 'Anonymous'}</Text>
            </Section>
            <Section style={ctaWrap}><Button style={btn} href="https://visualdrive.co.uk/instructor-dashboard">View Your Reviews</Button></Section>
          </Section>
          <Section style={footer}><Hr style={hr} /><Text style={ft}>Best regards, The {SITE_NAME} Team</Text><Text style={fb}>Visual Drive · <Link href="https://visualdrive.co.uk" style={fl}>visualdrive.co.uk</Link></Text></Section>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: NewReviewNotification,
  subject: (data: Record<string, any>) => `New ${data.rating || 5}-star review on Visual Drive`,
  displayName: 'New review notification',
  previewData: { instructorName: 'James', studentName: 'Sarah', rating: 5, comment: 'Brilliant instructor! Very patient and clear.' },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const reviewBox = { backgroundColor: '#f8fafc', borderRadius: '8px', padding: '20px', margin: '0 0 20px', border: '1px solid #e2e8f0', textAlign: 'center' as const }
const starsStyle = { fontSize: '28px', color: '#f59e0b', margin: '0 0 10px' }
const commentStyle = { fontSize: '14px', color: '#0f172a', fontStyle: 'italic' as const, lineHeight: '1.6', margin: '0 0 8px' }
const reviewerStyle = { fontSize: '13px', color: '#94a3b8', margin: '0' }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const ft = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }
const fb = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const fl = { color: '#1570EF', textDecoration: 'none' }
