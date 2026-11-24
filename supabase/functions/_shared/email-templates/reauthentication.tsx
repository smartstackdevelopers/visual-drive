/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Visual Drive verification code</Preview>
    <Body style={body}>
      <Container style={wrapper}>
        <Section style={header}>
          <Img src="https://ctzdqqrkkyivqrlanwxt.supabase.co/storage/v1/object/public/email-assets/logo-vd.png" alt="Visual Drive" width="40" height="40" style={headerLogoImg} />
          <Text style={headerText}>Visual Drive</Text>
        </Section>

        <Section style={content}>
          <Heading style={h1}>Verification code</Heading>
          <Text style={text}>
            Use the code below to confirm your identity. This code will expire shortly.
          </Text>

          <Section style={codeBox}>
            <Text style={codeStyle}>{token}</Text>
          </Section>

          <Text style={text}>
            Enter this code on the Visual Drive website to continue.
          </Text>
        </Section>

        <Section style={footer}>
          <Hr style={hr} />
          <Text style={footerText}>
            If you didn't request this code, you can safely ignore this email.
          </Text>
          <Text style={footerBrand}>
            Visual Drive · <Link href="https://visualdrive.co.uk" style={footerLink}>visualdrive.co.uk</Link>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

const body = { backgroundColor: '#f4f5f7', fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", margin: '0', padding: '40px 0' }
const wrapper = { maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden' as const, border: '1px solid #e2e8f0' }
const header = { backgroundColor: '#1570EF', padding: '28px 32px', textAlign: 'center' as const }
const headerLogoImg = { width: '40px', height: '40px', borderRadius: '10px', margin: '0 auto 4px' }
const headerText = { fontSize: '16px', fontWeight: '600' as const, color: 'rgba(255,255,255,0.9)', margin: '4px 0 0', letterSpacing: '0.5px' }
const content = { padding: '36px 32px 24px' }
const h1 = { fontSize: '24px', fontWeight: '700' as const, color: '#0f172a', margin: '0 0 16px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }
const codeBox = { backgroundColor: '#f0f5ff', borderRadius: '8px', padding: '20px', margin: '24px 0', textAlign: 'center' as const, border: '1px solid #dbeafe' }
const codeStyle = { fontFamily: "'SF Mono', 'Courier New', monospace", fontSize: '32px', fontWeight: '700' as const, color: '#1570EF', margin: '0', letterSpacing: '6px' }
const footer = { padding: '0 32px 28px' }
const hr = { borderColor: '#e2e8f0', margin: '0 0 20px' }
const footerText = { fontSize: '12px', color: '#94a3b8', lineHeight: '1.5', margin: '0 0 12px' }
const footerBrand = { fontSize: '12px', color: '#94a3b8', margin: '0' }
const footerLink = { color: '#1570EF', textDecoration: 'none' }
