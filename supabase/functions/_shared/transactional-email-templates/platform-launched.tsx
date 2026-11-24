import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Visual Drive'
const SITE_URL = 'https://visualdrive.co.uk'

interface PlatformLaunchedProps {
  name?: string
}

const PlatformLaunchedEmail = ({ name }: PlatformLaunchedProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{SITE_NAME} is live — your 7-day free trial has started</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>🚀 We're live, {name || 'there'}!</Heading>
        <Text style={text}>
          Thanks for joining the {SITE_NAME} waiting list. As promised, your
          instructor dashboard is now unlocked and your <strong>7-day free
          trial</strong> has officially started.
        </Text>
        <Text style={text}>
          You can now publish your profile, set your availability, and start
          accepting bookings from learner drivers across the UK.
        </Text>
        <Section style={{ textAlign: 'center', margin: '32px 0' }}>
          <Button href={`${SITE_URL}/instructor-dashboard`} style={button}>
            Open my dashboard
          </Button>
        </Section>
        <Text style={text}>
          After your trial ends, it's just <strong>£8.99/month</strong> with
          zero commission — you keep 100% of what you earn.
        </Text>
        <Text style={footer}>Welcome aboard,<br />The {SITE_NAME} team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: PlatformLaunchedEmail,
  subject: `🚀 ${SITE_NAME} is live — your 7-day free trial has started`,
  displayName: 'Platform launched (waitlist)',
  previewData: { name: 'Sarah' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '"Plus Jakarta Sans", Arial, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '26px', fontWeight: 'bold', color: '#0F172A', margin: '0 0 20px' }
const text = { fontSize: '15px', color: '#334155', lineHeight: '1.6', margin: '0 0 18px' }
const button = {
  backgroundColor: '#3B82F6',
  color: '#ffffff',
  padding: '14px 28px',
  borderRadius: '9999px',
  fontSize: '15px',
  fontWeight: 'bold',
  textDecoration: 'none',
  display: 'inline-block',
}
const footer = { fontSize: '13px', color: '#64748B', margin: '32px 0 0' }
