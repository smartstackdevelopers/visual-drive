/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({ siteName, siteUrl, recipient, confirmationUrl }: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
    </Head>
    <Preview>Welcome to Visual Drive — confirm your email to get started</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        {/* Header */}
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerText}>Visual Drive</Text>
        </Section>

        {/* Content */}
        <Section style={content}>
          <Heading style={h1}>Welcome aboard!</Heading>
          <Text style={text}>
            Thanks for signing up for <Link href={siteUrl} style={link}><strong>Visual Drive</strong></Link>. We're thrilled to have you.
          </Text>
          <Text style={text}>
            Please verify your email address (<strong>{recipient}</strong>) to activate your account and get started.
          </Text>

          <Section style={ctaWrap}>
            <Button style={btn} href={confirmationUrl}>Verify Email Address</Button>
          </Section>

          <Text style={smallText}>
            Or copy this link into your browser:
          </Text>
          <Text style={urlText}>{confirmationUrl}</Text>
        </Section>

        {/* Footer */}
        <Section style={footer}>
          <Hr style={hr} />
          <Text style={footerText}>
            If you didn't create an account, you can safely ignore this email.
          </Text>
          <Text style={footerBrand}>
            Visual Drive · <Link href="https://visualdrive.co.uk" style={footerLink}>visualdrive.co.uk</Link>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerText = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0', letterSpacing: '0.5px' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const link = { color: '#1570EF', textDecoration: 'none' }
const ctaWrap = { textAlign: 'center' as const, margin: '28px 0' }
const btn = { backgroundColor: '#1570EF', color: '#ffffff', fontSize: '15px', fontWeight: '600' as const, borderRadius: '8px', padding: '14px 32px', textDecoration: 'none', display: 'inline-block' as const }
const smallText = { fontSize: '12px', color: '#94a3b8', margin: '0 0 4px' }
const urlText = { fontSize: '11px', color: '#1570EF', wordBreak: 'break-all' as const, margin: '0 0 16px' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const footerText = { fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: '0 0 12px' }
const footerBrand = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const footerLink = { color: '#1570EF', textDecoration: 'none' }
