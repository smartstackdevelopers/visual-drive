/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as trialExpiryReminder } from './trial-expiry-reminder.tsx'
import { template as welcomeEmail } from './welcome-email.tsx'
import { template as newReviewNotification } from './new-review-notification.tsx'
import { template as documentUploaded } from './document-uploaded.tsx'
import { template as bookingConfirmation } from './booking-confirmation.tsx'
import { template as bookingNotificationInstructor } from './booking-notification-instructor.tsx'
import { template as bookingCancellation } from './booking-cancellation.tsx'
import { template as lessonReminder } from './lesson-reminder.tsx'
import { template as verificationStatus } from './verification-status.tsx'
import { template as bookingStatusChange } from './booking-status-change.tsx'
import { template as newMessage } from './new-message.tsx'
import { template as progressUpdate } from './progress-update.tsx'
import { template as achievementEarned } from './achievement-earned.tsx'
import { template as cancellationRequestInstructor } from './cancellation-request-instructor.tsx'
import { template as subscriptionReminder } from './subscription-reminder.tsx'
import { template as newInstructorSignup } from './new-instructor-signup.tsx'
import { template as newDisputeAdmin } from './new-dispute-admin.tsx'
import { template as lessonFeedbackSubmitted } from './lesson-feedback-submitted.tsx'
import { template as recurringBookingConfirmed } from './recurring-booking-confirmed.tsx'
import { template as instructorHolidayMode } from './instructor-holiday-mode.tsx'
import { template as platformLaunched } from './platform-launched.tsx'
import { template as bookingRescheduled } from './booking-rescheduled.tsx'
import { template as paymentConfirmation } from './payment-confirmation.tsx'
import { template as calendarSyncError } from './calendar-sync-error.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'trial-expiry-reminder': trialExpiryReminder,
  'welcome-email': welcomeEmail,
  'new-review-notification': newReviewNotification,
  'document-uploaded': documentUploaded,
  'booking-confirmation': bookingConfirmation,
  'booking-notification-instructor': bookingNotificationInstructor,
  'booking-cancellation': bookingCancellation,
  'lesson-reminder': lessonReminder,
  'verification-status': verificationStatus,
  'booking-status-change': bookingStatusChange,
  'new-message': newMessage,
  'progress-update': progressUpdate,
  'achievement-earned': achievementEarned,
  'cancellation-request-instructor': cancellationRequestInstructor,
  'subscription-reminder': subscriptionReminder,
  'new-instructor-signup': newInstructorSignup,
  'new-dispute-admin': newDisputeAdmin,
  'lesson-feedback-submitted': lessonFeedbackSubmitted,
  'recurring-booking-confirmed': recurringBookingConfirmed,
  'instructor-holiday-mode': instructorHolidayMode,
  'platform-launched': platformLaunched,
  'booking-rescheduled': bookingRescheduled,
  'payment-confirmation': paymentConfirmation,
  'calendar-sync-error': calendarSyncError,
}
