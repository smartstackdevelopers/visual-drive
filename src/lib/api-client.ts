/**
 * VisualDrive 2.0 — Centralized Strongly-Typed API Client
 * Wraps Supabase Edge Functions, PostgreSQL RPCs, and Third-Party integrations
 * with standard error normalization, typing, and toast-friendly feedback.
 */

import { supabase } from "@/integrations/supabase/client";

export interface ApiResponse<T = any> {
  data: T | null;
  error: string | null;
  success: boolean;
}

/**
 * Normalizes any unknown error into a readable user-friendly string
 */
export function normalizeApiError(error: unknown): string {
  if (!error) return "An unexpected error occurred. Please try again.";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && "message" in error) {
    return String((error as any).message);
  }
  return "Network or service error. Please check your connection.";
}

/**
 * 1. Authentication & Session APIs
 */
export const authApi = {
  async signIn(email: string, password: string): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async signUp(email: string, password: string, fullName: string, role: string): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role,
          },
        },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async signOut(): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async resetPassword(email: string): Promise<ApiResponse<void>> {
    try {
      const origin = window.location.origin;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${origin}/reset-password`,
      });
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updatePassword(password: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 2. User & Profile Management APIs
 */
export interface UserProfile {
  id?: string;
  user_id: string;
  full_name: string;
  email?: string;
  phone?: string | null;
  location?: string | null;
  hourly_rate?: number | null;
  bio?: string | null;
  transmission_type?: string | null;
  car_type?: string | null;
  experience_years?: number | null;
  pass_rate?: number | null;
  avatar_url?: string | null;
  dob?: string | null;
  is_minor?: boolean;
  parental_consent_status?: string;
  verification_status?: string;
  subscription_active?: boolean;
}

export const profileApi = {
  async getProfile(userId: string): Promise<ApiResponse<UserProfile>> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .single();
      if (error) throw error;
      return { data: data as UserProfile, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", userId)
        .select()
        .single();
      if (error) throw error;
      return { data: data as UserProfile, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async uploadAvatar(userId: string, file: File): Promise<ApiResponse<{ avatarUrl: string }>> {
    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${userId}/avatar_${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(filePath);

      await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", userId);

      return { data: { avatarUrl: publicUrl }, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 3. Booking & Schedule APIs
 */
export interface CreateBookingParams {
  student_id: string;
  instructor_id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  notes?: string | null;
  student_name: string;
  pickup_location?: string | null;
}

export interface BookingRecord extends CreateBookingParams {
  id: string;
  status: "pending" | "confirmed" | "completed" | "declined" | "cancelled" | "refunded";
  created_at: string;
  cancellation_reason?: string | null;
}

export const bookingApi = {
  async createBooking(params: CreateBookingParams): Promise<ApiResponse<BookingRecord>> {
    try {
      const id = crypto.randomUUID();
      const { data, error } = await supabase
        .from("bookings")
        .insert({ id, ...params } as any)
        .select()
        .single();
      if (error) throw error;
      return { data: data as BookingRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getBookings(userId: string, role: "student" | "instructor"): Promise<ApiResponse<BookingRecord[]>> {
    try {
      const column = role === "instructor" ? "instructor_id" : "student_id";
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq(column, userId)
        .order("booking_date", { ascending: true });
      if (error) throw error;
      return { data: (data || []) as BookingRecord[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updateBookingStatus(bookingId: string, status: string, notes?: string): Promise<ApiResponse<void>> {
    try {
      const updateData: any = { status };
      if (notes) updateData.notes = notes;
      const { error } = await supabase.from("bookings").update(updateData).eq("id", bookingId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async requestCancellation(bookingId: string, userId: string, reason: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase.from("cancellation_requests").insert({
        booking_id: bookingId,
        user_id: userId,
        reason,
        status: "pending",
      });
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 4. Instructor Availability & Verification APIs
 */
export interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export const instructorApi = {
  async getAvailability(instructorId: string): Promise<ApiResponse<AvailabilitySlot[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_availability")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("day_of_week", { ascending: true });
      if (error) throw error;
      return { data: (data || []) as AvailabilitySlot[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async saveAvailability(instructorId: string, slots: AvailabilitySlot[]): Promise<ApiResponse<void>> {
    try {
      // Clear existing
      await supabase.from("instructor_availability").delete().eq("instructor_id", instructorId);
      if (slots.length > 0) {
        const { error } = await supabase.from("instructor_availability").insert(
          slots.map((s) => ({ ...s, instructor_id: instructorId }))
        );
        if (error) throw error;
      }
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async searchPublicInstructors(filters: { location?: string; transmission?: string; maxPrice?: number }): Promise<ApiResponse<any[]>> {
    try {
      let query = supabase.from("profiles_public").select("*");
      if (filters.location) {
        query = query.ilike("location", `%${filters.location}%`);
      }
      if (filters.transmission) {
        query = query.eq("transmission_type", filters.transmission);
      }
      if (filters.maxPrice) {
        query = query.lte("hourly_rate", filters.maxPrice);
      }
      const { data, error } = await query;
      if (error) throw error;
      return { data: data || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 5. Parent & Guardian Portal APIs
 */
export const parentApi = {
  async getLinkedStudents(parentId: string): Promise<ApiResponse<any[]>> {
    try {
      const { data, error } = await supabase
        .from("parent_student_links")
        .select("id, student_id, status, consent_granted, consent_granted_at, parent_relationship")
        .eq("parent_id", parentId)
        .eq("status", "active");
      if (error) throw error;
      return { data: data || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async claimInviteCode(inviteCode: string, parentName: string, relationship: string): Promise<ApiResponse<{ student_id: string }>> {
    try {
      const { data, error } = await supabase.rpc("claim_parent_invite", {
        _invite_code: inviteCode.trim().toUpperCase(),
        _parent_name: parentName.trim(),
        _relationship: relationship.trim(),
      });
      if (error) throw error;
      const res = data as any;
      if (res && res.success === false) {
        throw new Error(res.message || "Invalid invite code");
      }
      return { data: res, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 6. School Fleet Management APIs
 */
export const schoolApi = {
  async getSchool(ownerId: string): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase
        .from("driving_schools")
        .select("*")
        .eq("owner_id", ownerId)
        .maybeSingle();
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async inviteInstructor(schoolId: string, email: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase.from("school_invitations").insert({
        school_id: schoolId,
        instructor_email: email.trim().toLowerCase(),
        status: "pending",
      });
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 7. AI Assistant & Highway Code APIs
 */
export interface AITutorRequest {
  query: string;
  mode?: "chat" | "mock_quiz" | "study_plan";
}

export interface AITutorResponse {
  answer: string;
  disclaimer: string;
}

export interface VoiceToNotesRequest {
  transcript?: string;
  text?: string;
  studentName?: string;
}

export interface StructuredLessonNotes {
  summary: string;
  strengths: string[];
  areasForImprovement: string[];
  homework: string[];
  learnerParentMessage: string;
}

export const aiApi = {
  async askHighwayCodeTutor(params: AITutorRequest): Promise<ApiResponse<AITutorResponse>> {
    try {
      const { data, error } = await supabase.functions.invoke("ai-highway-code-tutor", {
        body: params,
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async transcribeVoiceNotes(params: VoiceToNotesRequest): Promise<ApiResponse<{ structuredNotes: StructuredLessonNotes; originalTranscript: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("voice-to-notes", {
        body: params,
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async synthesizeSpeech(text: string): Promise<ApiResponse<Blob>> {
    try {
      const { data, error } = await supabase.functions.invoke("elevenlabs-tts", {
        body: { text },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 8. Stripe Payments & Subscriptions APIs
 */
export interface CheckoutRequest {
  priceId?: string;
  plan?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export const stripeApi = {
  async createCheckoutSession(params?: CheckoutRequest): Promise<ApiResponse<{ url: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: params || {},
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async openBillingPortal(): Promise<ApiResponse<{ url: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getSubscriptionStatus(): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getStudentSubscriptionStatus(): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("check-student-subscription");
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 9. Stripe Express Connect for Instructors
 */
export const stripeConnectApi = {
  async onboard(): Promise<ApiResponse<{ url?: string; accountId?: string; detailsSubmitted?: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "onboard" },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async checkStatus(): Promise<ApiResponse<{ enabled: boolean; detailsSubmitted: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "check-status" },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getDashboardLink(): Promise<ApiResponse<{ url: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "dashboard-link" },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 10. GDPR & Compliance RPCs
 */
export const gdprApi = {
  async exportMyUserData(): Promise<ApiResponse<Record<string, any>>> {
    try {
      const { data, error } = await supabase.rpc("export_my_user_data");
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 11. Admin Actions Controller
 */
export const adminApi = {
  async invoke(action: string, params: Record<string, any> = {}): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("admin-actions", {
        body: { action, ...params },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * Consolidated API Client export
 */
export const apiClient = {
  auth: authApi,
  profile: profileApi,
  booking: bookingApi,
  instructor: instructorApi,
  parent: parentApi,
  school: schoolApi,
  ai: aiApi,
  stripe: stripeApi,
  stripeConnect: stripeConnectApi,
  gdpr: gdprApi,
  admin: adminApi,
};

export default apiClient;
