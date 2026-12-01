export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          badge_key: string
          badge_label: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          badge_key: string
          badge_label: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_key?: string
          badge_label?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_activity_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      affiliate_referrals: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          subscribed: boolean
          subscribed_at: string | null
          tier: string | null
          user_id: string
        }
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          subscribed?: boolean
          subscribed_at?: string | null
          tier?: string | null
          user_id: string
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          subscribed?: boolean
          subscribed_at?: string | null
          tier?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          active: boolean
          code: string
          created_at: string
          created_by: string
          email: string | null
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          created_by: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_name: string
          category: string
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          published: boolean
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author_name?: string
          category?: string
          content: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          category?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          booking_date: string
          booking_time: string
          cancellation_reason: string | null
          created_at: string
          duration: number
          id: string
          instructor_id: string
          notes: string | null
          pickup_location: string | null
          price: number
          status: string
          student_id: string
          student_name: string | null
          updated_at: string
          buffer_minutes: number
          cancelled_at: string | null
          cancelled_by: string | null
          deleted_at: string | null
          dropoff_location: string | null
          lesson_type: string | null
          payment_status: string
          pickup_notes: string | null
          pickup_postcode: string | null
          refund_amount: number
          refund_status: string
          reschedule_reason: string | null
          rescheduled_at: string | null
          rescheduled_from_id: string | null
          school_id: string | null
        }
        Insert: {
          booking_date: string
          booking_time: string
          cancellation_reason?: string | null
          created_at?: string
          duration?: number
          id?: string
          instructor_id: string
          notes?: string | null
          pickup_location?: string | null
          price: number
          status?: string
          student_id: string
          student_name?: string | null
          updated_at?: string
          buffer_minutes?: number
          cancelled_at?: string | null
          cancelled_by?: string | null
          deleted_at?: string | null
          dropoff_location?: string | null
          lesson_type?: string | null
          payment_status?: string
          pickup_notes?: string | null
          pickup_postcode?: string | null
          refund_amount?: number
          refund_status?: string
          reschedule_reason?: string | null
          rescheduled_at?: string | null
          rescheduled_from_id?: string | null
          school_id?: string | null
        }
        Update: {
          booking_date?: string
          booking_time?: string
          cancellation_reason?: string | null
          created_at?: string
          duration?: number
          id?: string
          instructor_id?: string
          notes?: string | null
          pickup_location?: string | null
          price?: number
          status?: string
          student_id?: string
          student_name?: string | null
          updated_at?: string
          buffer_minutes?: number
          cancelled_at?: string | null
          cancelled_by?: string | null
          deleted_at?: string | null
          dropoff_location?: string | null
          lesson_type?: string | null
          payment_status?: string
          pickup_notes?: string | null
          pickup_postcode?: string | null
          refund_amount?: number
          refund_status?: string
          reschedule_reason?: string | null
          rescheduled_at?: string | null
          rescheduled_from_id?: string | null
          school_id?: string | null
        }
        Relationships: []
      }
      cancellation_requests: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          reason: string
          request_type: string
          requested_by: string
          resolved_at: string | null
          response_note: string | null
          status: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          reason: string
          request_type: string
          requested_by: string
          resolved_at?: string | null
          response_note?: string | null
          status?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          reason?: string
          request_type?: string
          requested_by?: string
          resolved_at?: string | null
          response_note?: string | null
          status?: string
        }
        Relationships: []
      }
      cancellation_slots: {
        Row: {
          centre_name: string
          centre_region: string | null
          claimed: boolean
          created_at: string
          expires_at: string
          id: string
          notes: string | null
          posted_by: string
          slot_date: string
          slot_time: string | null
          source: string
          test_type: string
        }
        Insert: {
          centre_name: string
          centre_region?: string | null
          claimed?: boolean
          created_at?: string
          expires_at?: string
          id?: string
          notes?: string | null
          posted_by: string
          slot_date: string
          slot_time?: string | null
          source?: string
          test_type?: string
        }
        Update: {
          centre_name?: string
          centre_region?: string | null
          claimed?: boolean
          created_at?: string
          expires_at?: string
          id?: string
          notes?: string | null
          posted_by?: string
          slot_date?: string
          slot_time?: string | null
          source?: string
          test_type?: string
        }
        Relationships: []
      }
      conversion_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      dispute_admin_notes: {
        Row: {
          created_at: string
          dispute_id: string
          id: string
          notes: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dispute_id: string
          id?: string
          notes?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dispute_id?: string
          id?: string
          notes?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_admin_notes_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: true
            referencedRelation: "disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          against: string
          booking_id: string
          created_at: string
          description: string
          id: string
          raised_by: string
          reason: string
          resolution: string | null
          resolved_at: string | null
          status: string
          admin_notes: string | null
        }
        Insert: {
          against: string
          booking_id: string
          created_at?: string
          description: string
          id?: string
          raised_by: string
          reason: string
          resolution?: string | null
          resolved_at?: string | null
          status?: string
          admin_notes?: string | null
        }
        Update: {
          against?: string
          booking_id?: string
          created_at?: string
          description?: string
          id?: string
          raised_by?: string
          reason?: string
          resolution?: string | null
          resolved_at?: string | null
          status?: string
          admin_notes?: string | null
        }
        Relationships: []
      }
      driving_schools: {
        Row: {
          brand_color: string | null
          created_at: string
          description: string | null
          email: string | null
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          phone: string | null
          published: boolean
          subscription_active: boolean
          trial_ends_at: string | null
          updated_at: string
          verification_status: string
          website: string | null
          brand_colors: Json
          business_details: Json
          custom_domain: string | null
          custom_domain_status: string
          deleted_at: string | null
          domain_verification_token: string | null
          domain_verified_at: string | null
          instructor_quota: number
          onboarding_completed: boolean
          onboarding_step: number
          settings: Json
          slug: string | null
          ssl_status: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_tier: string
          white_label_enabled: boolean
        }
        Insert: {
          brand_color?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          phone?: string | null
          published?: boolean
          subscription_active?: boolean
          trial_ends_at?: string | null
          updated_at?: string
          verification_status?: string
          website?: string | null
          brand_colors?: Json
          business_details?: Json
          custom_domain?: string | null
          custom_domain_status?: string
          deleted_at?: string | null
          domain_verification_token?: string | null
          domain_verified_at?: string | null
          instructor_quota?: number
          onboarding_completed?: boolean
          onboarding_step?: number
          settings?: Json
          slug?: string | null
          ssl_status?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_tier?: string
          white_label_enabled?: boolean
        }
        Update: {
          brand_color?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          phone?: string | null
          published?: boolean
          subscription_active?: boolean
          trial_ends_at?: string | null
          updated_at?: string
          verification_status?: string
          website?: string | null
          brand_colors?: Json
          business_details?: Json
          custom_domain?: string | null
          custom_domain_status?: string
          deleted_at?: string | null
          domain_verification_token?: string | null
          domain_verified_at?: string | null
          instructor_quota?: number
          onboarding_completed?: boolean
          onboarding_step?: number
          settings?: Json
          slug?: string | null
          ssl_status?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_tier?: string
          white_label_enabled?: boolean
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          instructor_id: string
          student_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          instructor_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          instructor_id?: string
          student_id?: string
        }
        Relationships: []
      }
      forum_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      instructor_availability: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          instructor_id: string
          is_available: boolean
          start_time: string
          updated_at: string
          break_end: string | null
          break_start: string | null
          buffer_minutes: number | null
        }
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          instructor_id: string
          is_available?: boolean
          start_time: string
          updated_at?: string
          break_end?: string | null
          break_start?: string | null
          buffer_minutes?: number | null
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          instructor_id?: string
          is_available?: boolean
          start_time?: string
          updated_at?: string
          break_end?: string | null
          break_start?: string | null
          buffer_minutes?: number | null
        }
        Relationships: []
      }
      instructor_documents: {
        Row: {
          admin_notes: string | null
          created_at: string
          document_type: string
          file_name: string
          file_url: string
          id: string
          instructor_id: string
          status: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          document_type: string
          file_name: string
          file_url: string
          id?: string
          instructor_id: string
          status?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          document_type?: string
          file_name?: string
          file_url?: string
          id?: string
          instructor_id?: string
          status?: string
        }
        Relationships: []
      }
      instructor_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          expense_date: string
          id: string
          instructor_id: string
          receipt_url: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          instructor_id: string
          receipt_url?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          instructor_id?: string
          receipt_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      instructor_mileage: {
        Row: {
          created_at: string
          end_location: string | null
          id: string
          instructor_id: string
          miles: number
          notes: string | null
          purpose: string
          start_location: string | null
          trip_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_location?: string | null
          id?: string
          instructor_id: string
          miles?: number
          notes?: string | null
          purpose?: string
          start_location?: string | null
          trip_date?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_location?: string | null
          id?: string
          instructor_id?: string
          miles?: number
          notes?: string | null
          purpose?: string
          start_location?: string | null
          trip_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      learning_reflections: {
        Row: {
          booking_id: string
          confidence_level: number | null
          created_at: string
          goals_for_next: string | null
          id: string
          instructor_comment: string | null
          instructor_id: string
          student_id: string
          updated_at: string
          what_to_improve: string | null
          what_went_well: string | null
        }
        Insert: {
          booking_id: string
          confidence_level?: number | null
          created_at?: string
          goals_for_next?: string | null
          id?: string
          instructor_comment?: string | null
          instructor_id: string
          student_id: string
          updated_at?: string
          what_to_improve?: string | null
          what_went_well?: string | null
        }
        Update: {
          booking_id?: string
          confidence_level?: number | null
          created_at?: string
          goals_for_next?: string | null
          id?: string
          instructor_comment?: string | null
          instructor_id?: string
          student_id?: string
          updated_at?: string
          what_to_improve?: string | null
          what_went_well?: string | null
        }
        Relationships: []
      }
      lesson_feedback: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          instructor_id: string
          notes: string | null
          rating: number
          skills_practiced: string[] | null
          student_id: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          instructor_id: string
          notes?: string | null
          rating: number
          skills_practiced?: string[] | null
          student_id: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          instructor_id?: string
          notes?: string | null
          rating?: number
          skills_practiced?: string[] | null
          student_id?: string
        }
        Relationships: []
      }
      lesson_notes: {
        Row: {
          booking_id: string
          content: string
          created_at: string
          homework: string | null
          id: string
          instructor_id: string
          skills_covered: string[] | null
          student_id: string
          areas_for_improvement: string | null
          homework_recommendations: string | null
          instructor_feedback: string | null
          learner_comments: string | null
          next_lesson_objectives: string | null
          objectives: string | null
          skills_completed: string[] | null
          skills_practised: string[] | null
          updated_at: string | null
        }
        Insert: {
          booking_id: string
          content: string
          created_at?: string
          homework?: string | null
          id?: string
          instructor_id: string
          skills_covered?: string[] | null
          student_id: string
          areas_for_improvement?: string | null
          homework_recommendations?: string | null
          instructor_feedback?: string | null
          learner_comments?: string | null
          next_lesson_objectives?: string | null
          objectives?: string | null
          skills_completed?: string[] | null
          skills_practised?: string[] | null
          updated_at?: string | null
        }
        Update: {
          booking_id?: string
          content?: string
          created_at?: string
          homework?: string | null
          id?: string
          instructor_id?: string
          skills_covered?: string[] | null
          student_id?: string
          areas_for_improvement?: string | null
          homework_recommendations?: string | null
          instructor_feedback?: string | null
          learner_comments?: string | null
          next_lesson_objectives?: string | null
          objectives?: string | null
          skills_completed?: string[] | null
          skills_practised?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      lesson_plans: {
        Row: {
          created_at: string
          description: string | null
          id: string
          instructor_id: string
          milestones: Json
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          instructor_id: string
          milestones?: Json
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          instructor_id?: string
          milestones?: Json
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          read: boolean
          receiver_id: string
          sender_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          read?: boolean
          receiver_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          read?: boolean
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link: string | null
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          link?: string | null
          message: string
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_student_links: {
        Row: {
          created_at: string
          id: string
          invite_code: string
          parent_id: string
          status: string
          student_id: string
          consent_granted: boolean | null
          consent_granted_at: string | null
          consent_revoked_at: string | null
          parent_full_name: string | null
          parent_relationship: string | null
          student_email: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          invite_code?: string
          parent_id: string
          status?: string
          student_id: string
          consent_granted?: boolean | null
          consent_granted_at?: string | null
          consent_revoked_at?: string | null
          parent_full_name?: string | null
          parent_relationship?: string | null
          student_email?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string
          parent_id?: string
          status?: string
          student_id?: string
          consent_granted?: boolean | null
          consent_granted_at?: string | null
          consent_revoked_at?: string | null
          parent_full_name?: string | null
          parent_relationship?: string | null
          student_email?: string | null
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          brand_color: string | null
          calendar_feed_token: string | null
          car_type: string | null
          created_at: string
          custom_slug: string | null
          experience_years: number | null
          full_name: string
          gender: string | null
          holiday_mode: boolean
          hourly_rate: number | null
          id: string
          location: string | null
          pass_rate: number | null
          phone: string | null
          published: boolean
          referral_code: string | null
          school_logo_url: string | null
          school_name: string | null
          student_subscription_active: boolean
          student_subscription_end: string | null
          subscription_active: boolean
          transmission_type: string | null
          trial_ends_at: string | null
          updated_at: string
          user_id: string
          verification_notes: string | null
          verification_status: string
          waitlist_joined_at: string | null
          waitlisted: boolean
          buffer_minutes: number
          coverage_radius_miles: number | null
          deleted_at: string | null
          dob: string | null
          ev_available: boolean
          is_minor: boolean | null
          languages: string[] | null
          max_advance_booking_days: number
          min_booking_notice_hours: number
          motorway_rate: number | null
          parental_consent_status: string | null
          postcodes: string[] | null
          primary_school_id: string | null
          rate_120min: number | null
          rate_90min: number | null
          refresher_rate: number | null
          stripe_connect_details_submitted: boolean | null
          stripe_connect_enabled: boolean | null
          stripe_connect_id: string | null
          test_day_fee: number | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          brand_color?: string | null
          calendar_feed_token?: string | null
          car_type?: string | null
          created_at?: string
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string
          gender?: string | null
          holiday_mode?: boolean
          hourly_rate?: number | null
          id?: string
          location?: string | null
          pass_rate?: number | null
          phone?: string | null
          published?: boolean
          referral_code?: string | null
          school_logo_url?: string | null
          school_name?: string | null
          student_subscription_active?: boolean
          student_subscription_end?: string | null
          subscription_active?: boolean
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
          verification_notes?: string | null
          verification_status?: string
          waitlist_joined_at?: string | null
          waitlisted?: boolean
          buffer_minutes?: number
          coverage_radius_miles?: number | null
          deleted_at?: string | null
          dob?: string | null
          ev_available?: boolean
          is_minor?: boolean | null
          languages?: string[] | null
          max_advance_booking_days?: number
          min_booking_notice_hours?: number
          motorway_rate?: number | null
          parental_consent_status?: string | null
          postcodes?: string[] | null
          primary_school_id?: string | null
          rate_120min?: number | null
          rate_90min?: number | null
          refresher_rate?: number | null
          stripe_connect_details_submitted?: boolean | null
          stripe_connect_enabled?: boolean | null
          stripe_connect_id?: string | null
          test_day_fee?: number | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          brand_color?: string | null
          calendar_feed_token?: string | null
          car_type?: string | null
          created_at?: string
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string
          gender?: string | null
          holiday_mode?: boolean
          hourly_rate?: number | null
          id?: string
          location?: string | null
          pass_rate?: number | null
          phone?: string | null
          published?: boolean
          referral_code?: string | null
          school_logo_url?: string | null
          school_name?: string | null
          student_subscription_active?: boolean
          student_subscription_end?: string | null
          subscription_active?: boolean
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
          verification_notes?: string | null
          verification_status?: string
          waitlist_joined_at?: string | null
          waitlisted?: boolean
          buffer_minutes?: number
          coverage_radius_miles?: number | null
          deleted_at?: string | null
          dob?: string | null
          ev_available?: boolean
          is_minor?: boolean | null
          languages?: string[] | null
          max_advance_booking_days?: number
          min_booking_notice_hours?: number
          motorway_rate?: number | null
          parental_consent_status?: string | null
          postcodes?: string[] | null
          primary_school_id?: string | null
          rate_120min?: number | null
          rate_90min?: number | null
          refresher_rate?: number | null
          stripe_connect_details_submitted?: boolean | null
          stripe_connect_enabled?: boolean | null
          stripe_connect_id?: string | null
          test_day_fee?: number | null
        }
        Relationships: []
      }
      progress_updates: {
        Row: {
          content: string
          created_at: string
          id: string
          instructor_id: string
          lesson_number: number | null
          student_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          instructor_id: string
          lesson_number?: number | null
          student_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          instructor_id?: string
          lesson_number?: number | null
          student_id?: string
        }
        Relationships: []
      }
      recurring_bookings: {
        Row: {
          active: boolean
          created_at: string
          day_of_week: number
          duration: number
          id: string
          instructor_id: string
          price: number
          student_id: string
          time_slot: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          day_of_week: number
          duration?: number
          id?: string
          instructor_id: string
          price: number
          student_id: string
          time_slot: string
        }
        Update: {
          active?: boolean
          created_at?: string
          day_of_week?: number
          duration?: number
          id?: string
          instructor_id?: string
          price?: number
          student_id?: string
          time_slot?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          referral_code: string
          referred_user_id: string | null
          referrer_id: string
          reward_days: number
          status: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code: string
          referred_user_id?: string | null
          referrer_id: string
          reward_days?: number
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          referral_code?: string
          referred_user_id?: string | null
          referrer_id?: string
          reward_days?: number
          status?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          instructor_id: string
          rating: number
          student_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          instructor_id: string
          rating: number
          student_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          instructor_id?: string
          rating?: number
          student_id?: string
        }
        Relationships: []
      }
      school_course_bookings: {
        Row: {
          assigned_instructor_id: string | null
          course_id: string
          created_at: string
          id: string
          instructor_confirmed: boolean
          notes: string | null
          school_id: string
          status: string
          student_email: string
          student_id: string
          student_name: string
          student_phone: string | null
          updated_at: string
        }
        Insert: {
          assigned_instructor_id?: string | null
          course_id: string
          created_at?: string
          id?: string
          instructor_confirmed?: boolean
          notes?: string | null
          school_id: string
          status?: string
          student_email: string
          student_id: string
          student_name: string
          student_phone?: string | null
          updated_at?: string
        }
        Update: {
          assigned_instructor_id?: string | null
          course_id?: string
          created_at?: string
          id?: string
          instructor_confirmed?: boolean
          notes?: string | null
          school_id?: string
          status?: string
          student_email?: string
          student_id?: string
          student_name?: string
          student_phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_course_bookings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "school_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_course_bookings_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "driving_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_course_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          assigned_instructor_id: string | null
          course_type: string
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string | null
          hours_requested: number
          id: string
          notes: string | null
          school_id: string
          status: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_instructor_id?: string | null
          course_type?: string
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          hours_requested?: number
          id?: string
          notes?: string | null
          school_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_instructor_id?: string | null
          course_type?: string
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          hours_requested?: number
          id?: string
          notes?: string | null
          school_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_course_requests_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "driving_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_courses: {
        Row: {
          active: boolean
          area: string | null
          created_at: string
          description: string | null
          hours: number
          id: string
          price: number
          school_id: string
          title: string
          transmission_type: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          area?: string | null
          created_at?: string
          description?: string | null
          hours?: number
          id?: string
          price: number
          school_id: string
          title: string
          transmission_type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          area?: string | null
          created_at?: string
          description?: string | null
          hours?: number
          id?: string
          price?: number
          school_id?: string
          title?: string
          transmission_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_courses_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "driving_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_instructors: {
        Row: {
          id: string
          instructor_id: string
          joined_at: string
          school_id: string
          status: string
        }
        Insert: {
          id?: string
          instructor_id: string
          joined_at?: string
          school_id: string
          status?: string
        }
        Update: {
          id?: string
          instructor_id?: string
          joined_at?: string
          school_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_instructors_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "driving_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      school_invitations: {
        Row: {
          created_at: string
          id: string
          instructor_email: string
          instructor_id: string | null
          invited_by: string
          message: string | null
          school_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          instructor_email: string
          instructor_id?: string | null
          invited_by: string
          message?: string | null
          school_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          instructor_email?: string
          instructor_id?: string | null
          invited_by?: string
          message?: string | null
          school_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_invitations_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "driving_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_progress: {
        Row: {
          created_at: string
          id: string
          instructor_id: string
          notes: string | null
          rating: number
          skill_name: string
          student_id: string
          updated_at: string
          booking_id: string | null
          competency_area: string | null
          evidence_notes: string | null
          last_assessed_at: string | null
          school_id: string | null
          status: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          instructor_id: string
          notes?: string | null
          rating?: number
          skill_name: string
          student_id: string
          updated_at?: string
          booking_id?: string | null
          competency_area?: string | null
          evidence_notes?: string | null
          last_assessed_at?: string | null
          school_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          instructor_id?: string
          notes?: string | null
          rating?: number
          skill_name?: string
          student_id?: string
          updated_at?: string
          booking_id?: string | null
          competency_area?: string | null
          evidence_notes?: string | null
          last_assessed_at?: string | null
          school_id?: string | null
          status?: string | null
        }
        Relationships: []
      }
      student_plan_assignments: {
        Row: {
          created_at: string
          id: string
          instructor_id: string
          plan_id: string
          progress: Json
          student_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          instructor_id: string
          plan_id: string
          progress?: Json
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          instructor_id?: string
          plan_id?: string
          progress?: Json
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_plan_assignments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "lesson_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      test_slot_alerts: {
        Row: {
          active: boolean
          centre_name: string
          centre_region: string | null
          created_at: string
          earliest_date: string
          id: string
          latest_date: string
          notes: string | null
          student_id: string
          test_type: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          centre_name: string
          centre_region?: string | null
          created_at?: string
          earliest_date: string
          id?: string
          latest_date: string
          notes?: string | null
          student_id: string
          test_type?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          centre_name?: string
          centre_region?: string | null
          created_at?: string
          earliest_date?: string
          id?: string
          latest_date?: string
          notes?: string | null
          student_id?: string
          test_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      test_swap_replies: {
        Row: {
          content: string
          created_at: string
          id: string
          swap_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          swap_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          swap_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_swap_replies_swap_id_fkey"
            columns: ["swap_id"]
            isOneToOne: false
            referencedRelation: "test_swaps"
            referencedColumns: ["id"]
          },
        ]
      }
      test_swaps: {
        Row: {
          centre_name: string
          created_at: string
          id: string
          notes: string | null
          preferred_dates_from: string | null
          preferred_dates_to: string | null
          status: string
          test_date: string
          test_time: string | null
          test_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          centre_name: string
          created_at?: string
          id?: string
          notes?: string | null
          preferred_dates_from?: string | null
          preferred_dates_to?: string | null
          status?: string
          test_date: string
          test_time?: string | null
          test_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          centre_name?: string
          created_at?: string
          id?: string
          notes?: string | null
          preferred_dates_from?: string | null
          preferred_dates_to?: string | null
          status?: string
          test_date?: string
          test_time?: string | null
          test_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      theory_progress: {
        Row: {
          created_at: string
          daily_challenge: Json
          flagged_questions: Json
          id: string
          mock_history: Json
          mock_scores: Json
          speed_round_best: number
          streak: Json
          test_date: string | null
          topic_scores: Json
          updated_at: string
          user_id: string
          wrong_answers: Json
          student_id: string | null
        }
        Insert: {
          created_at?: string
          daily_challenge?: Json
          flagged_questions?: Json
          id?: string
          mock_history?: Json
          mock_scores?: Json
          speed_round_best?: number
          streak?: Json
          test_date?: string | null
          topic_scores?: Json
          updated_at?: string
          user_id: string
          wrong_answers?: Json
          student_id?: string | null
        }
        Update: {
          created_at?: string
          daily_challenge?: Json
          flagged_questions?: Json
          id?: string
          mock_history?: Json
          mock_scores?: Json
          speed_round_best?: number
          streak?: Json
          test_date?: string | null
          topic_scores?: Json
          updated_at?: string
          user_id?: string
          wrong_answers?: Json
          student_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          location: string | null
          phone: string | null
          position: number | null
          referral_code: string | null
          referred_by: string | null
          source: string | null
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          location?: string | null
          phone?: string | null
          position?: number | null
          referral_code?: string | null
          referred_by?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string | null
          phone?: string | null
          position?: number | null
          referral_code?: string | null
          referred_by?: string | null
          source?: string | null
        }
        Relationships: []
      }
      ai_automation_workflows: {
        Row: {
          actions: Json
          conditions: Json
          created_at: string
          daily_limit: number
          description: string | null
          enabled: boolean
          id: string
          name: string
          requires_human_approval: boolean
          schedule_cron: string | null
          school_id: string | null
          trigger_event: string | null
          trigger_type: string
          updated_at: string
          workflow_key: string
        }
        Insert: {
          actions?: Json
          conditions?: Json
          created_at?: string
          daily_limit?: number
          description?: string | null
          enabled?: boolean
          id?: string
          name: string
          requires_human_approval?: boolean
          schedule_cron?: string | null
          school_id?: string | null
          trigger_event?: string | null
          trigger_type: string
          updated_at?: string
          workflow_key: string
        }
        Update: {
          actions?: Json
          conditions?: Json
          created_at?: string
          daily_limit?: number
          description?: string | null
          enabled?: boolean
          id?: string
          name?: string
          requires_human_approval?: boolean
          schedule_cron?: string | null
          school_id?: string | null
          trigger_event?: string | null
          trigger_type?: string
          updated_at?: string
          workflow_key?: string
        }
        Relationships: []
      }
      ai_conversation_messages: {
        Row: {
          completion_tokens: number | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          metadata: Json | null
          prompt_tokens: number | null
          role: string
        }
        Insert: {
          completion_tokens?: number | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          prompt_tokens?: number | null
          role: string
        }
        Update: {
          completion_tokens?: number | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          prompt_tokens?: number | null
          role?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          model_name: string
          module: string
          provider: string
          retention_days: number | null
          school_id: string | null
          system_prompt: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          model_name?: string
          module: string
          provider?: string
          retention_days?: number | null
          school_id?: string | null
          system_prompt?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          model_name?: string
          module?: string
          provider?: string
          retention_days?: number | null
          school_id?: string | null
          system_prompt?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_predictive_metrics: {
        Row: {
          assumptions: Json
          confidence_score: number
          created_at: string
          disclaimer: string
          id: string
          metric_type: string
          model_version: string
          predicted_value: number
          school_id: string | null
          target_date: string
        }
        Insert: {
          assumptions?: Json
          confidence_score?: number
          created_at?: string
          disclaimer?: string
          id?: string
          metric_type: string
          model_version?: string
          predicted_value: number
          school_id?: string | null
          target_date: string
        }
        Update: {
          assumptions?: Json
          confidence_score?: number
          created_at?: string
          disclaimer?: string
          id?: string
          metric_type?: string
          model_version?: string
          predicted_value?: number
          school_id?: string | null
          target_date?: string
        }
        Relationships: []
      }
      ai_prompt_versions: {
        Row: {
          approved_by: string | null
          change_summary: string | null
          created_at: string
          created_by: string | null
          id: string
          prompt_id: string
          published_at: string | null
          status: string
          system_prompt: string
          version: number
        }
        Insert: {
          approved_by?: string | null
          change_summary?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          prompt_id: string
          published_at?: string | null
          status?: string
          system_prompt: string
          version: number
        }
        Update: {
          approved_by?: string | null
          change_summary?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          prompt_id?: string
          published_at?: string | null
          status?: string
          system_prompt?: string
          version?: number
        }
        Relationships: []
      }
      ai_prompts: {
        Row: {
          created_at: string
          current_version: number
          description: string | null
          id: string
          is_active: boolean
          module: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_version?: number
          description?: string | null
          id?: string
          is_active?: boolean
          module: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_version?: number
          description?: string | null
          id?: string
          is_active?: boolean
          module?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_provider_configs: {
        Row: {
          available_models: Json
          daily_token_limit: number
          default_model: string
          id: string
          is_active: boolean
          provider: string
          school_id: string | null
          updated_at: string
        }
        Insert: {
          available_models?: Json
          daily_token_limit?: number
          default_model: string
          id?: string
          is_active?: boolean
          provider: string
          school_id?: string | null
          updated_at?: string
        }
        Update: {
          available_models?: Json
          daily_token_limit?: number
          default_model?: string
          id?: string
          is_active?: boolean
          provider?: string
          school_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_safety_incidents: {
        Row: {
          action_taken: string
          blocked: boolean
          created_at: string
          id: string
          incident_type: string
          metadata: Json | null
          module: string
          school_id: string | null
          severity: string
          user_id: string | null
          user_prompt: string
        }
        Insert: {
          action_taken: string
          blocked?: boolean
          created_at?: string
          id?: string
          incident_type: string
          metadata?: Json | null
          module: string
          school_id?: string | null
          severity: string
          user_id?: string | null
          user_prompt: string
        }
        Update: {
          action_taken?: string
          blocked?: boolean
          created_at?: string
          id?: string
          incident_type?: string
          metadata?: Json | null
          module?: string
          school_id?: string | null
          severity?: string
          user_id?: string | null
          user_prompt?: string
        }
        Relationships: []
      }
      ai_system_settings: {
        Row: {
          description: string | null
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          description?: string | null
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ai_tutor_conversations: {
        Row: {
          created_at: string
          id: string
          messages: Json
          role: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          messages?: Json
          role?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: Json
          role?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage_logs: {
        Row: {
          completion_tokens: number | null
          conversation_id: string | null
          created_at: string
          duration_ms: number | null
          estimated_cost_gbp: number | null
          id: string
          metadata: Json | null
          model_name: string | null
          prompt_tokens: number | null
          provider: string | null
          school_id: string | null
          service_type: string
          status: string | null
          user_id: string | null
        }
        Insert: {
          completion_tokens?: number | null
          conversation_id?: string | null
          created_at?: string
          duration_ms?: number | null
          estimated_cost_gbp?: number | null
          id?: string
          metadata?: Json | null
          model_name?: string | null
          prompt_tokens?: number | null
          provider?: string | null
          school_id?: string | null
          service_type: string
          status?: string | null
          user_id?: string | null
        }
        Update: {
          completion_tokens?: number | null
          conversation_id?: string | null
          created_at?: string
          duration_ms?: number | null
          estimated_cost_gbp?: number | null
          id?: string
          metadata?: Json | null
          model_name?: string | null
          prompt_tokens?: number | null
          provider?: string | null
          school_id?: string | null
          service_type?: string
          status?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_workflow_executions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          cost_gbp: number
          created_at: string
          error_message: string | null
          execution_duration_ms: number | null
          id: string
          input_context: Json
          output_payload: Json | null
          rollback_reason: string | null
          rolled_back_at: string | null
          school_id: string | null
          status: string
          tokens_used: number
          trigger_source: string
          updated_at: string
          workflow_id: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          cost_gbp?: number
          created_at?: string
          error_message?: string | null
          execution_duration_ms?: number | null
          id?: string
          input_context?: Json
          output_payload?: Json | null
          rollback_reason?: string | null
          rolled_back_at?: string | null
          school_id?: string | null
          status?: string
          tokens_used?: number
          trigger_source: string
          updated_at?: string
          workflow_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          cost_gbp?: number
          created_at?: string
          error_message?: string | null
          execution_duration_ms?: number | null
          id?: string
          input_context?: Json
          output_payload?: Json | null
          rollback_reason?: string | null
          rolled_back_at?: string | null
          school_id?: string | null
          status?: string
          tokens_used?: number
          trigger_source?: string
          updated_at?: string
          workflow_id?: string | null
        }
        Relationships: []
      }
      booking_calendar_events: {
        Row: {
          booking_id: string
          event_url: string | null
          external_calendar_id: string | null
          external_event_id: string
          id: string
          last_error: string | null
          provider: string
          synced_at: string
          user_id: string
        }
        Insert: {
          booking_id: string
          event_url?: string | null
          external_calendar_id?: string | null
          external_event_id: string
          id?: string
          last_error?: string | null
          provider: string
          synced_at?: string
          user_id: string
        }
        Update: {
          booking_id?: string
          event_url?: string | null
          external_calendar_id?: string | null
          external_event_id?: string
          id?: string
          last_error?: string | null
          provider?: string
          synced_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dead_letter_queue_jobs: {
        Row: {
          created_at: string
          id: string
          job_type: string
          last_error: string | null
          max_retries: number
          next_retry_at: string | null
          payload: Json
          resolved_at: string | null
          retry_count: number
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_type: string
          last_error?: string | null
          max_retries?: number
          next_retry_at?: string | null
          payload?: Json
          resolved_at?: string | null
          retry_count?: number
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          job_type?: string
          last_error?: string | null
          max_retries?: number
          next_retry_at?: string | null
          payload?: Json
          resolved_at?: string | null
          retry_count?: number
          status?: string
        }
        Relationships: []
      }
      instructor_blocked_dates: {
        Row: {
          created_at: string
          end_date: string
          id: string
          instructor_id: string
          reason: string | null
          start_date: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          instructor_id: string
          reason?: string | null
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          instructor_id?: string
          reason?: string | null
          start_date?: string
        }
        Relationships: []
      }
      instructor_lesson_packages: {
        Row: {
          created_at: string
          description: string | null
          hours: number
          id: string
          instructor_id: string
          is_active: boolean
          lesson_type: string
          price: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          hours: number
          id?: string
          instructor_id: string
          is_active?: boolean
          lesson_type?: string
          price: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          hours?: number
          id?: string
          instructor_id?: string
          is_active?: boolean
          lesson_type?: string
          price?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      instructor_payouts: {
        Row: {
          amount: number
          arrival_date: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          instructor_id: string
          lesson_count: number | null
          period_end: string | null
          period_start: string | null
          status: string
          stripe_connect_id: string | null
          stripe_payout_id: string | null
          stripe_transfer_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          arrival_date?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          instructor_id: string
          lesson_count?: number | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          stripe_connect_id?: string | null
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          arrival_date?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          instructor_id?: string
          lesson_count?: number | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          stripe_connect_id?: string | null
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      instructor_voice_notes: {
        Row: {
          audio_url: string | null
          created_at: string
          id: string
          instructor_id: string
          structured_notes: Json | null
          student_id: string | null
          transcript: string | null
        }
        Insert: {
          audio_url?: string | null
          created_at?: string
          id?: string
          instructor_id: string
          structured_notes?: Json | null
          student_id?: string | null
          transcript?: string | null
        }
        Update: {
          audio_url?: string | null
          created_at?: string
          id?: string
          instructor_id?: string
          structured_notes?: Json | null
          student_id?: string | null
          transcript?: string | null
        }
        Relationships: []
      }
      knowledge_base_chunks: {
        Row: {
          chunk_index: number
          content: string
          created_at: string
          document_id: string
          id: string
          key_facts: Json | null
          rule_number: string | null
          school_id: string | null
          tags: string[] | null
          topic: string
          tsv_content: string | null
        }
        Insert: {
          chunk_index?: number
          content: string
          created_at?: string
          document_id: string
          id?: string
          key_facts?: Json | null
          rule_number?: string | null
          school_id?: string | null
          tags?: string[] | null
          topic: string
          tsv_content?: string | null
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string
          document_id?: string
          id?: string
          key_facts?: Json | null
          rule_number?: string | null
          school_id?: string | null
          tags?: string[] | null
          topic?: string
          tsv_content?: string | null
        }
        Relationships: []
      }
      knowledge_base_documents: {
        Row: {
          category: string
          created_at: string
          id: string
          is_published: boolean
          metadata: Json | null
          school_id: string | null
          source_reference: string
          title: string
          updated_at: string
          version: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          is_published?: boolean
          metadata?: Json | null
          school_id?: string | null
          source_reference?: string
          title: string
          updated_at?: string
          version?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          metadata?: Json | null
          school_id?: string | null
          source_reference?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      learning_milestones: {
        Row: {
          achieved_at: string
          certified_by: string | null
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          milestone_key: string
          school_id: string | null
          student_id: string
          title: string
        }
        Insert: {
          achieved_at?: string
          certified_by?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          milestone_key: string
          school_id?: string | null
          student_id: string
          title: string
        }
        Update: {
          achieved_at?: string
          certified_by?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          milestone_key?: string
          school_id?: string | null
          student_id?: string
          title?: string
        }
        Relationships: []
      }
      lesson_reminder_logs: {
        Row: {
          booking_id: string
          channel: string
          error_message: string | null
          id: string
          reminder_type: string
          sent_at: string
          status: string
          user_id: string
        }
        Insert: {
          booking_id: string
          channel: string
          error_message?: string | null
          id?: string
          reminder_type: string
          sent_at?: string
          status?: string
          user_id: string
        }
        Update: {
          booking_id?: string
          channel?: string
          error_message?: string | null
          id?: string
          reminder_type?: string
          sent_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      maintenance_audit_logs: {
        Row: {
          created_at: string
          details: Json
          duration_ms: number
          id: string
          maintenance_type: string
          performed_by: string
          status: string
        }
        Insert: {
          created_at?: string
          details?: Json
          duration_ms?: number
          id?: string
          maintenance_type: string
          performed_by?: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: Json
          duration_ms?: number
          id?: string
          maintenance_type?: string
          performed_by?: string
          status?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_booking_confirmations: boolean
          email_cancellations: boolean
          email_marketing: boolean
          email_reminders: boolean
          in_app_notifications: boolean
          parent_updates_enabled: boolean
          reminder_24h: boolean
          reminder_2h: boolean
          sms_booking_confirmations: boolean
          sms_reminders: boolean
          updated_at: string
          user_id: string
          whatsapp_reminders: boolean
        }
        Insert: {
          created_at?: string
          email_booking_confirmations?: boolean
          email_cancellations?: boolean
          email_marketing?: boolean
          email_reminders?: boolean
          in_app_notifications?: boolean
          parent_updates_enabled?: boolean
          reminder_24h?: boolean
          reminder_2h?: boolean
          sms_booking_confirmations?: boolean
          sms_reminders?: boolean
          updated_at?: string
          user_id: string
          whatsapp_reminders?: boolean
        }
        Update: {
          created_at?: string
          email_booking_confirmations?: boolean
          email_cancellations?: boolean
          email_marketing?: boolean
          email_reminders?: boolean
          in_app_notifications?: boolean
          parent_updates_enabled?: boolean
          reminder_24h?: boolean
          reminder_2h?: boolean
          sms_booking_confirmations?: boolean
          sms_reminders?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_reminders?: boolean
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          application_fee_amount: number | null
          booking_id: string | null
          created_at: string
          currency: string
          id: string
          instructor_id: string | null
          instructor_payout_amount: number | null
          metadata: Json | null
          payment_method_type: string | null
          platform_fee_amount: number | null
          receipt_url: string | null
          refund_amount: number | null
          refund_reason: string | null
          refunded_at: string | null
          school_id: string | null
          status: string
          stripe_charge_id: string | null
          stripe_fee_amount: number | null
          stripe_payment_intent_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          application_fee_amount?: number | null
          booking_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          instructor_id?: string | null
          instructor_payout_amount?: number | null
          metadata?: Json | null
          payment_method_type?: string | null
          platform_fee_amount?: number | null
          receipt_url?: string | null
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          school_id?: string | null
          status?: string
          stripe_charge_id?: string | null
          stripe_fee_amount?: number | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          application_fee_amount?: number | null
          booking_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          instructor_id?: string | null
          instructor_payout_amount?: number | null
          metadata?: Json | null
          payment_method_type?: string | null
          platform_fee_amount?: number | null
          receipt_url?: string | null
          refund_amount?: number | null
          refund_reason?: string | null
          refunded_at?: string | null
          school_id?: string | null
          status?: string
          stripe_charge_id?: string | null
          stripe_fee_amount?: number | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      product_feedback_backlog: {
        Row: {
          admin_notes: string | null
          created_at: string
          description: string
          feedback_type: string
          id: string
          moscow_priority: string
          status: string
          title: string
          updated_at: string
          user_id: string | null
          user_role: string
          votes_count: number
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          description: string
          feedback_type: string
          id?: string
          moscow_priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id?: string | null
          user_role?: string
          votes_count?: number
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          description?: string
          feedback_type?: string
          id?: string
          moscow_priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string | null
          user_role?: string
          votes_count?: number
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          id: string
          payload: Json | null
          processed_at: string
          type: string
        }
        Insert: {
          id: string
          payload?: Json | null
          processed_at?: string
          type: string
        }
        Update: {
          id?: string
          payload?: Json | null
          processed_at?: string
          type?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_interval: string
          cancel_at_period_end: boolean | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan_tier: string
          school_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_interval?: string
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_tier?: string
          school_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_interval?: string
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_tier?: string
          school_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          attachments: string[] | null
          created_at: string
          id: string
          message: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        Insert: {
          attachments?: string[] | null
          created_at?: string
          id?: string
          message: string
          sender_id: string
          sender_role?: string
          ticket_id: string
        }
        Update: {
          attachments?: string[] | null
          created_at?: string
          id?: string
          message?: string
          sender_id?: string
          sender_role?: string
          ticket_id?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          ai_summary: string | null
          assigned_to: string | null
          category: string
          conversation_id: string | null
          created_at: string
          description: string
          escalation_reason: string | null
          id: string
          metadata: Json | null
          priority: string
          resolved_at: string | null
          school_id: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_summary?: string | null
          assigned_to?: string | null
          category?: string
          conversation_id?: string | null
          created_at?: string
          description: string
          escalation_reason?: string | null
          id?: string
          metadata?: Json | null
          priority?: string
          resolved_at?: string | null
          school_id?: string | null
          status?: string
          subject: string
          ticket_number?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          assigned_to?: string | null
          category?: string
          conversation_id?: string | null
          created_at?: string
          description?: string
          escalation_reason?: string | null
          id?: string
          metadata?: Json | null
          priority?: string
          resolved_at?: string | null
          school_id?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      system_health_telemetry: {
        Row: {
          db_pool_active_connections: number
          db_pool_max_connections: number
          error_rate_pct: number
          id: string
          latency_p50_ms: number
          latency_p95_ms: number
          latency_p99_ms: number
          recorded_at: string
          redis_cache_hit_ratio: number
          service_name: string
          status: string
        }
        Insert: {
          db_pool_active_connections?: number
          db_pool_max_connections?: number
          error_rate_pct?: number
          id?: string
          latency_p50_ms?: number
          latency_p95_ms?: number
          latency_p99_ms?: number
          recorded_at?: string
          redis_cache_hit_ratio?: number
          service_name: string
          status: string
        }
        Update: {
          db_pool_active_connections?: number
          db_pool_max_connections?: number
          error_rate_pct?: number
          id?: string
          latency_p50_ms?: number
          latency_p95_ms?: number
          latency_p99_ms?: number
          recorded_at?: string
          redis_cache_hit_ratio?: number
          service_name?: string
          status?: string
        }
        Relationships: []
      }
      tenant_activity_log: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          school_id: string
          target_id: string | null
          target_type: string | null
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          school_id: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          school_id?: string
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      theory_mock_attempts: {
        Row: {
          category_scores: Json
          correct_answers: number
          created_at: string
          flagged_question_ids: number[] | null
          id: string
          incorrect_questions: Json
          passed: boolean
          school_id: string | null
          score_percentage: number
          student_id: string
          test_type: string
          time_taken_seconds: number
          total_questions: number
        }
        Insert: {
          category_scores?: Json
          correct_answers: number
          created_at?: string
          flagged_question_ids?: number[] | null
          id?: string
          incorrect_questions?: Json
          passed: boolean
          school_id?: string | null
          score_percentage: number
          student_id: string
          test_type?: string
          time_taken_seconds?: number
          total_questions?: number
        }
        Update: {
          category_scores?: Json
          correct_answers?: number
          created_at?: string
          flagged_question_ids?: number[] | null
          id?: string
          incorrect_questions?: Json
          passed?: boolean
          school_id?: string | null
          score_percentage?: number
          student_id?: string
          test_type?: string
          time_taken_seconds?: number
          total_questions?: number
        }
        Relationships: []
      }
      theory_readiness_scores: {
        Row: {
          calculated_at: string
          factors: Json
          id: string
          instructor_verified: boolean | null
          overall_score: number
          readiness_category: string
          school_id: string | null
          student_id: string
          verification_notes: string | null
          verified_by: string | null
          weak_topics: string[] | null
        }
        Insert: {
          calculated_at?: string
          factors?: Json
          id?: string
          instructor_verified?: boolean | null
          overall_score: number
          readiness_category: string
          school_id?: string | null
          student_id: string
          verification_notes?: string | null
          verified_by?: string | null
          weak_topics?: string[] | null
        }
        Update: {
          calculated_at?: string
          factors?: Json
          id?: string
          instructor_verified?: boolean | null
          overall_score?: number
          readiness_category?: string
          school_id?: string | null
          student_id?: string
          verification_notes?: string | null
          verified_by?: string | null
          weak_topics?: string[] | null
        }
        Relationships: []
      }
      user_calendar_connections: {
        Row: {
          access_token: string | null
          calendar_id: string | null
          created_at: string
          id: string
          last_synced_at: string | null
          metadata: Json | null
          provider: string
          refresh_token: string | null
          sync_enabled: boolean
          sync_error: string | null
          sync_status: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token?: string | null
          calendar_id?: string | null
          created_at?: string
          id?: string
          last_synced_at?: string | null
          metadata?: Json | null
          provider: string
          refresh_token?: string | null
          sync_enabled?: boolean
          sync_error?: string | null
          sync_status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          calendar_id?: string | null
          created_at?: string
          id?: string
          last_synced_at?: string | null
          metadata?: Json | null
          provider?: string
          refresh_token?: string | null
          sync_enabled?: boolean
          sync_error?: string | null
          sync_status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      profiles_public: {
        Row: {
          avatar_url: string | null
          bio: string | null
          car_type: string | null
          created_at: string | null
          custom_slug: string | null
          experience_years: number | null
          full_name: string | null
          gender: string | null
          holiday_mode: boolean | null
          hourly_rate: number | null
          id: string | null
          location: string | null
          pass_rate: number | null
          published: boolean | null
          subscription_active: boolean | null
          transmission_type: string | null
          trial_ends_at: string | null
          updated_at: string | null
          user_id: string | null
          verification_status: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          car_type?: string | null
          created_at?: string | null
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string | null
          gender?: string | null
          holiday_mode?: boolean | null
          hourly_rate?: number | null
          id?: string | null
          location?: string | null
          pass_rate?: number | null
          published?: boolean | null
          subscription_active?: boolean | null
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          car_type?: string | null
          created_at?: string | null
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string | null
          gender?: string | null
          holiday_mode?: boolean | null
          hourly_rate?: number | null
          id?: string | null
          location?: string | null
          pass_rate?: number | null
          published?: boolean | null
          subscription_active?: boolean | null
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Relationships: []
      }
      profiles_safe: {
        Row: {
          avatar_url: string | null
          bio: string | null
          car_type: string | null
          created_at: string | null
          custom_slug: string | null
          experience_years: number | null
          full_name: string | null
          gender: string | null
          holiday_mode: boolean | null
          hourly_rate: number | null
          id: string | null
          location: string | null
          pass_rate: number | null
          published: boolean | null
          subscription_active: boolean | null
          transmission_type: string | null
          trial_ends_at: string | null
          updated_at: string | null
          user_id: string | null
          verification_status: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          car_type?: string | null
          created_at?: string | null
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string | null
          gender?: string | null
          holiday_mode?: boolean | null
          hourly_rate?: number | null
          id?: string | null
          location?: string | null
          pass_rate?: number | null
          published?: boolean | null
          subscription_active?: boolean | null
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          car_type?: string | null
          created_at?: string | null
          custom_slug?: string | null
          experience_years?: number | null
          full_name?: string | null
          gender?: string | null
          holiday_mode?: boolean | null
          hourly_rate?: number | null
          id?: string | null
          location?: string | null
          pass_rate?: number | null
          published?: boolean | null
          subscription_active?: boolean | null
          transmission_type?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      attach_affiliate_referral: { Args: { _code: string }; Returns: boolean }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      generate_waitlist_referral_code: { Args: never; Returns: string }
      get_waitlist_referral_count: { Args: { _code: string }; Returns: number }
      get_platform_bi_metrics: {
        Args: { end_date?: string; start_date?: string }
        Returns: Json
      }
      get_waitlist_stats: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_student_community_access: {
        Args: { _user_id: string }
        Returns: boolean
      }
      join_waitlist: {
        Args: {
          _email: string
          _full_name: string
          _location?: string
          _phone?: string
          _referred_by?: string
          _source?: string
        }
        Returns: Json
      }
      launch_platform_grant_trials: { Args: never; Returns: Json }
      mark_affiliate_subscribed:
        | { Args: { _user_id: string }; Returns: undefined }
        | { Args: { _tier?: string; _user_id: string }; Returns: undefined }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      self_assign_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: Json
      }
      approve_ai_workflow_execution: { Args: { execution_uuid: string; approver_uuid: string }; Returns: Json }
      can_access_tenant: { Args: { school_uuid: string; user_uuid: string }; Returns: boolean }
      check_ai_quota: { Args: { p_user_id: string; p_school_id?: string }; Returns: Json }
      check_booking_slot_availability: { Args: { p_instructor_id: string; p_booking_date: string; p_start_time: string; p_duration: number; p_buffer_minutes?: number; p_exclude_booking_id?: string }; Returns: Json }
      claim_parent_invite: { Args: { _invite_code: string; _parent_name: string; _relationship: string }; Returns: Json }
      export_my_user_data: { Args: never; Returns: Json }
      get_or_create_notification_preferences: { Args: { p_user_id: string }; Returns: string }
      get_tenant_entitlements: { Args: { school_uuid: string }; Returns: Json }
      is_school_active_instructor: { Args: { school_uuid: string; user_uuid: string }; Returns: boolean }
      is_school_owner: { Args: { school_uuid: string; user_uuid: string }; Returns: boolean }
      reschedule_lesson_booking: { Args: { p_booking_id: string; p_new_date: string; p_new_time: string; p_reason: string; p_rescheduled_by: string }; Returns: Json }
      resolve_tenant_by_hostname: { Args: { hostname_param: string }; Returns: Json }
      retry_dead_letter_job: { Args: { job_uuid: string }; Returns: Json }
      rollback_ai_workflow_execution: { Args: { execution_uuid: string; reason_text: string }; Returns: Json }
      search_knowledge_base: { Args: { p_query: string; p_category?: string; p_school_id?: string; p_limit?: number }; Returns: Json }
      verify_school_custom_domain: { Args: { target_school_id: string; dns_token_submitted: string }; Returns: Json }
    }
    Enums: {
      app_role: "student" | "instructor" | "admin" | "school_owner" | "parent" | "support" | "super_admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "instructor", "admin", "school_owner", "parent", "support", "super_admin"],
    },
  },
} as const
