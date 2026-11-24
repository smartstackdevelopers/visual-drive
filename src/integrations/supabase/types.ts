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
        }
        Insert: {
          created_at?: string
          id?: string
          invite_code?: string
          parent_id: string
          status?: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string
          parent_id?: string
          status?: string
          student_id?: string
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
    }
    Enums: {
      app_role: "student" | "instructor" | "admin" | "school_owner"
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
      app_role: ["student", "instructor", "admin", "school_owner"],
    },
  },
} as const
