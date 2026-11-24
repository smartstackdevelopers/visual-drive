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
 * 1. AI Assistant & Highway Code APIs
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
 * 2. Stripe Payments & Subscriptions APIs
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
 * 3. Stripe Express Connect for Instructors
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
 * 4. GDPR & Compliance RPCs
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
 * 5. Parent & Guardian Portal RPCs
 */
export const parentApi = {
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
 * 6. Admin Actions Controller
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
  ai: aiApi,
  stripe: stripeApi,
  stripeConnect: stripeConnectApi,
  gdpr: gdprApi,
  parent: parentApi,
  admin: adminApi,
};

export default apiClient;
