/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,  Img } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'

interface WelcomeEmailProps { name?: string; role?: string }

const WelcomeEmail = ({ name, role }: WelcomeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to {SITE_NAME} — let's get started!</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerName}>Visual Drive</Text>
        </Section>
        <Section style={content}>
          <Heading style={h1}>{name ? `Welcome, ${name}!` : 'Welcome to Visual Drive!'}</Heading>
          <Text style={text}>
            {role === 'instructor'
              ? "Your instructor account is ready. You've got a 7-day free trial to set up your profile, upload verification documents, and start connecting with learners."
              : "Your learner account is ready. You can now search for driving instructors, book lessons, and track your progress — all in one place."}
          </Text>

          <Section style={tipBox}>
            <Text style={tipTitle}>🎯 Quick Start</Text>
            <Text style={tipText}>
              {role === 'instructor'
                ? "1. Complete your profile\n2. Upload your ADI badge & documents\n3. Set your availability & pricing"
                : "1. Browse local instructors\n2. Read reviews & compare prices\n3. Book your first lesson"}
            </Text>
          </Section>

          <Section style={ctaWrap}>
            <Button style={btn} href="https://visualdrive.co.uk">Go to Dashboard</Button>
          </Section>
        </Section>
        <Section style={footer}>
          <Hr style={hr} />
          <Text style={footerText}>Best regards, The {SITE_NAME} Team</Text>
          <Text style={footerBrand}>Visual Drive · <Link href="https://visualdrive.co.uk" style={footerLink}>visualdrive.co.uk</Link></Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeEmail,
  subject: 'Welcome to Visual Drive! 🚗',
  displayName: 'Welcome email',
  previewData: { name: 'Sarah', role: 'student' },
} satisfies TemplateEntry

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerName = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const tipBox = { backgroundColor: '#f0f5ff', borderRadius: '8px', padding: '16px 20px', margin: '0 0 24px', border: '1px solid #dbeafe' }
const tipTitle = { fontSize: '14px', fontWeight: '700' as const, color: '#1570EF', margin: '0 0 8px' }
const tipText = { fontSize: '13px', color: '#0f172a', lineHeight: '1.8', margin: '0', whiteSpace: 'pre-line' as const }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const footerText = { fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }
const footerBrand = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const footerLink = { color: '#1570EF', textDecoration: 'none' }
