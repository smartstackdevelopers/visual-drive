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
 * Resilient Execution: Retries transient network & service errors with exponential backoff
 */
export async function withExponentialBackoff<T>(
  fn: () => Promise<T>,
  options: { maxRetries?: number; initialDelayMs?: number; backoffFactor?: number } = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? 3;
  const initialDelayMs = options.initialDelayMs ?? 200;
  const backoffFactor = options.backoffFactor ?? 2;

  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: any) {
      attempt++;
      if (attempt > maxRetries) {
        throw err;
      }
      const msg = String(err?.message || "").toLowerCase();
      const status = Number(err?.status || err?.statusCode || 0);
      const isTransient =
        status === 429 ||
        (status >= 500 && status <= 504) ||
        msg.includes("network") ||
        msg.includes("fetch") ||
        msg.includes("timeout") ||
        msg.includes("rate limit") ||
        msg.includes("failed to fetch");

      if (!isTransient) {
        throw err;
      }

      const delay = initialDelayMs * Math.pow(backoffFactor, attempt - 1) + Math.random() * 50;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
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
      // email lives on auth.users, not profiles — never send it in a profiles update
      const { email: _email, ...profileUpdates } = updates;
      const { data, error } = await supabase
        .from("profiles")
        .update(profileUpdates)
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
  pickup_postcode?: string | null;
  pickup_notes?: string | null;
  lesson_type?: "standard" | "beginner" | "refresher" | "intensive" | "test_prep" | "motorway";
  payment_status?: "unpaid" | "paid" | "refunded" | "partially_refunded";
  buffer_minutes?: number;
  school_id?: string | null;
}

export interface BookingRecord extends CreateBookingParams {
  id: string;
  status: "pending" | "confirmed" | "completed" | "declined" | "cancelled" | "refunded";
  payment_status: "unpaid" | "paid" | "refunded" | "partially_refunded";
  lesson_type: "standard" | "beginner" | "refresher" | "intensive" | "test_prep" | "motorway";
  buffer_minutes: number;
  pickup_postcode?: string | null;
  pickup_notes?: string | null;
  rescheduled_from_id?: string | null;
  rescheduled_at?: string | null;
  reschedule_reason?: string | null;
  cancelled_by?: string | null;
  cancelled_at?: string | null;
  refund_status?: "none" | "requested" | "processed" | "declined";
  refund_amount?: number;
  created_at: string;
  updated_at?: string;
  cancellation_reason?: string | null;
}

export interface AvailableSlotsParams {
  instructorId: string;
  date: string; // YYYY-MM-DD
  durationHours: number; // e.g. 1, 1.5, 2
  bufferMinutes?: number; // e.g. 15
}

export interface SlotAvailabilityResult {
  slots: string[];
  isBlockedDate: boolean;
  isHolidayMode: boolean;
  outsideAdvanceWindow: boolean;
  insufficientNotice: boolean;
  message?: string;
}

const timeStringToMinutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

const minutesToTimeString = (mins: number): string => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
};

export const bookingApi = {
  /**
   * Comprehensive conflict prevention check
   */
  async checkConflict(
    instructorId: string,
    bookingDate: string,
    bookingTime: string,
    duration = 1,
    bufferMinutes = 15,
    excludeBookingId?: string
  ): Promise<ApiResponse<{ hasConflict: boolean; reason?: string }>> {
    try {
      // 1. Direct slot conflict check via maybeSingle (exact match, fully backwards compatible)
      const { data: directConflict, error: directErr } = await supabase
        .from("bookings")
        .select("id")
        .eq("instructor_id", instructorId)
        .eq("booking_date", bookingDate)
        .eq("booking_time", bookingTime)
        .not("status", "in", '("cancelled","declined")')
        .maybeSingle();

      if (directErr) throw directErr;
      if (directConflict && (!excludeBookingId || directConflict.id !== excludeBookingId)) {
        return {
          data: { hasConflict: true, reason: "Conflict: This instructor already has a booking for this date and time." },
          error: null,
          success: true,
        };
      }

      // 2. Database RPC check if available
      try {
        if (supabase.rpc) {
          const { data: rpcData, error: rpcErr } = await supabase.rpc("check_booking_slot_availability", {
            p_instructor_id: instructorId,
            p_booking_date: bookingDate,
            p_start_time: bookingTime,
            p_duration: duration,
            p_buffer_minutes: bufferMinutes,
            p_exclude_booking_id: excludeBookingId || null,
          } as any);

          if (!rpcErr && Array.isArray(rpcData) && rpcData.length > 0) {
            const res = rpcData[0] as { is_available?: boolean; conflict_reason?: string };
            return {
              data: { hasConflict: !res.is_available, reason: res.conflict_reason },
              error: null,
              success: true,
            };
          }
        }
      } catch {
        // Fall back gracefully if RPC is not present
      }

      return { data: { hasConflict: false }, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Real-time Slot Availability Engine
   * Generates valid booking slots accounting for:
   * - Instructor weekly schedule (day_of_week, start_time, end_time)
   * - Break windows (break_start, break_end)
   * - Travel buffers (buffer_minutes before & after)
   * - Blocked dates (holidays, personal leave)
   * - Holiday mode
   * - Minimum notice window (e.g. 24h)
   * - Maximum advance booking days (e.g. 60 days)
   */
  async getAvailableSlots(params: AvailableSlotsParams): Promise<ApiResponse<SlotAvailabilityResult>> {
    try {
      const { instructorId, date, durationHours, bufferMinutes = 15 } = params;
      const targetDate = new Date(date + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const daysDiff = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // 1. Fetch Instructor Profile (holiday_mode, notice hours, advance days)
      const { data: profile } = await supabase
        .from("profiles")
        .select("holiday_mode, min_booking_notice_hours, max_advance_booking_days")
        .eq("user_id", instructorId)
        .maybeSingle();

      if (profile?.holiday_mode) {
        return {
          data: {
            slots: [],
            isBlockedDate: false,
            isHolidayMode: true,
            outsideAdvanceWindow: false,
            insufficientNotice: false,
            message: "Instructor is currently away on holiday.",
          },
          error: null,
          success: true,
        };
      }

      const maxAdvanceDays = profile?.max_advance_booking_days ?? 60;
      if (daysDiff > maxAdvanceDays) {
        return {
          data: {
            slots: [],
            isBlockedDate: false,
            isHolidayMode: false,
            outsideAdvanceWindow: true,
            insufficientNotice: false,
            message: `Bookings can only be made up to ${maxAdvanceDays} days in advance.`,
          },
          error: null,
          success: true,
        };
      }

      // 2. Check Instructor Blocked Dates
      const { data: blockedRanges } = await supabase
        .from("instructor_blocked_dates")
        .select("start_date, end_date")
        .eq("instructor_id", instructorId)
        .lte("start_date", date)
        .gte("end_date", date);

      if (blockedRanges && blockedRanges.length > 0) {
        return {
          data: {
            slots: [],
            isBlockedDate: true,
            isHolidayMode: false,
            outsideAdvanceWindow: false,
            insufficientNotice: false,
            message: "Instructor is unavailable on this date.",
          },
          error: null,
          success: true,
        };
      }

      // 3. Fetch Availability for Target Day of Week
      const dayOfWeek = targetDate.getDay(); // 0 = Sunday, 1 = Monday...
      const { data: availList } = await supabase
        .from("instructor_availability")
        .select("start_time, end_time, break_start, break_end, buffer_minutes, is_available")
        .eq("instructor_id", instructorId)
        .eq("day_of_week", dayOfWeek)
        .eq("is_available", true);

      if (!availList || availList.length === 0) {
        return {
          data: {
            slots: [],
            isBlockedDate: false,
            isHolidayMode: false,
            outsideAdvanceWindow: false,
            insufficientNotice: false,
            message: "Instructor has no working hours scheduled for this day.",
          },
          error: null,
          success: true,
        };
      }

      // 4. Fetch Existing Bookings on this date
      const { data: existingBookings } = await supabase
        .from("bookings")
        .select("booking_time, duration, buffer_minutes")
        .eq("instructor_id", instructorId)
        .eq("booking_date", date)
        .not("status", "in", '("cancelled","declined")');

      // 5. Generate candidate 30-min slots across all availability windows for that day
      const durationMins = Math.round(durationHours * 60);
      const minNoticeHours = profile?.min_booking_notice_hours ?? 24;
      const minNoticeTime = Date.now() + minNoticeHours * 60 * 60 * 1000;

      const validSlots = new Set<string>();

      for (const shift of availList) {
        const shiftStart = timeStringToMinutes(shift.start_time.slice(0, 5));
        const shiftEnd = timeStringToMinutes(shift.end_time.slice(0, 5));
        const breakStart = shift.break_start ? timeStringToMinutes(shift.break_start.slice(0, 5)) : null;
        const breakEnd = shift.break_end ? timeStringToMinutes(shift.break_end.slice(0, 5)) : null;
        const shiftBuffer = shift.buffer_minutes ?? bufferMinutes;

        for (let t = shiftStart; t + durationMins <= shiftEnd; t += 30) {
          const slotEnd = t + durationMins;

          // Check Break overlap
          if (breakStart !== null && breakEnd !== null) {
            if (t < breakEnd && slotEnd > breakStart) {
              continue; // Overlaps break window
            }
          }

          // Check Minimum Notice Window
          const slotDateObj = new Date(`${date}T${minutesToTimeString(t)}:00`);
          if (slotDateObj.getTime() < minNoticeTime) {
            continue; // Too short notice
          }

          // Check Existing Bookings overlap with buffer
          const conflictsWithBooking = (existingBookings || []).some((b: any) => {
            const bStart = timeStringToMinutes(b.booking_time);
            const bDuration = Number(b.duration || 1);
            const bBuffer = Number(b.buffer_minutes ?? shiftBuffer);
            const bEnd = bStart + Math.round(bDuration * 60);

            return (bStart - bBuffer) < slotEnd && (bEnd + bBuffer) > t;
          });

          if (!conflictsWithBooking) {
            validSlots.add(minutesToTimeString(t));
          }
        }
      }

      const sortedSlots = Array.from(validSlots).sort();
      return {
        data: {
          slots: sortedSlots,
          isBlockedDate: false,
          isHolidayMode: false,
          outsideAdvanceWindow: false,
          insufficientNotice: false,
        },
        error: null,
        success: true,
      };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Create a new booking with separate booking status ('pending') and payment status ('unpaid').
   * Prevents double booking and enforces safety defaults.
   */
  async createBooking(params: CreateBookingParams): Promise<ApiResponse<BookingRecord>> {
    try {
      // 1. Conflict Prevention Check
      const conflictCheck = await this.checkConflict(
        params.instructor_id,
        params.booking_date,
        params.booking_time,
        params.duration,
        params.buffer_minutes ?? 15
      );

      if (conflictCheck.data?.hasConflict) {
        throw new Error(
          conflictCheck.data.reason || "Conflict: This instructor already has a confirmed booking for this date and time."
        );
      }

      const id = crypto.randomUUID();
      const insertPayload = {
        id,
        student_id: params.student_id,
        instructor_id: params.instructor_id,
        student_name: params.student_name,
        booking_date: params.booking_date,
        booking_time: params.booking_time,
        duration: params.duration,
        price: params.price,
        status: "pending",
        payment_status: params.payment_status || "unpaid",
        lesson_type: params.lesson_type || "standard",
        buffer_minutes: params.buffer_minutes ?? 15,
        pickup_location: params.pickup_location || null,
        pickup_postcode: params.pickup_postcode || null,
        pickup_notes: params.pickup_notes || null,
        notes: params.notes || null,
        school_id: params.school_id || null,
      };

      const { data, error } = await supabase
        .from("bookings")
        .insert(insertPayload as any)
        .select()
        .single();

      if (error) throw error;
      return { data: data as BookingRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Reschedule an existing booking to a new date and time
   */
  async rescheduleBooking(params: {
    bookingId: string;
    newDate: string;
    newTime: string;
    reason: string;
    rescheduledBy: string;
  }): Promise<ApiResponse<{ newBookingId: string }>> {
    try {
      // 1. Try DB RPC
      try {
        const { data: rpcData, error: rpcErr } = await supabase.rpc("reschedule_lesson_booking", {
          p_booking_id: params.bookingId,
          p_new_date: params.newDate,
          p_new_time: params.newTime,
          p_reason: params.reason,
          p_rescheduled_by: params.rescheduledBy,
        } as any);

        if (!rpcErr && rpcData) {
          const parsed = typeof rpcData === "string" ? JSON.parse(rpcData) : rpcData;
          if (parsed.success) {
            return { data: { newBookingId: parsed.new_booking_id }, error: null, success: true };
          } else {
            throw new Error(parsed.error || "Failed to reschedule booking");
          }
        }
      } catch (err) {
        // Fall back if RPC not available
      }

      // 2. Fallback direct client reschedule
      const { data: oldBooking, error: fetchErr } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", params.bookingId)
        .single();

      if (fetchErr || !oldBooking) throw new Error("Original booking not found");

      // Check conflict on new slot
      const conflict = await this.checkConflict(
        oldBooking.instructor_id,
        params.newDate,
        params.newTime,
        oldBooking.duration,
        oldBooking.buffer_minutes ?? 15,
        oldBooking.id
      );

      if (conflict.data?.hasConflict) {
        throw new Error(conflict.data.reason || "The selected reschedule slot is not available");
      }

      const newBookingId = crypto.randomUUID();

      // Cancel old booking
      await supabase
        .from("bookings")
        .update({
          status: "cancelled",
          cancellation_reason: `Rescheduled to ${params.newDate} ${params.newTime}: ${params.reason}`,
          cancelled_by: params.rescheduledBy,
          cancelled_at: new Date().toISOString(),
        })
        .eq("id", params.bookingId);

      // Create new booking
      const { error: insertErr } = await supabase.from("bookings").insert({
        id: newBookingId,
        school_id: oldBooking.school_id,
        student_id: oldBooking.student_id,
        instructor_id: oldBooking.instructor_id,
        student_name: oldBooking.student_name,
        booking_date: params.newDate,
        booking_time: params.newTime,
        duration: oldBooking.duration,
        price: oldBooking.price,
        status: "confirmed",
        payment_status: oldBooking.payment_status || "unpaid",
        lesson_type: oldBooking.lesson_type || "standard",
        buffer_minutes: oldBooking.buffer_minutes ?? 15,
        pickup_location: oldBooking.pickup_location,
        pickup_postcode: oldBooking.pickup_postcode,
        pickup_notes: oldBooking.pickup_notes,
        rescheduled_from_id: oldBooking.id,
        rescheduled_at: new Date().toISOString(),
        reschedule_reason: params.reason,
        notes: oldBooking.notes,
      } as any);

      if (insertErr) throw insertErr;

      return { data: { newBookingId }, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Cancel booking with reason, audit tracking and optional refund request
   */
  async cancelBooking(params: {
    bookingId: string;
    cancelledBy: string;
    reason: string;
    refundAmount?: number;
  }): Promise<ApiResponse<void>> {
    try {
      const updateData: any = {
        status: "cancelled",
        cancellation_reason: params.reason,
        cancelled_by: params.cancelledBy,
        cancelled_at: new Date().toISOString(),
      };

      if (params.refundAmount !== undefined && params.refundAmount > 0) {
        updateData.refund_status = "requested";
        updateData.refund_amount = params.refundAmount;
      }

      const { error } = await supabase.from("bookings").update(updateData).eq("id", params.bookingId);
      if (error) throw error;
      return { data: null, error: null, success: true };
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
        requested_by: userId,
        request_type: "student_request",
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
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  break_start?: string | null;
  break_end?: string | null;
  buffer_minutes?: number;
  is_available: boolean;
}

export interface BlockedDate {
  id: string;
  instructor_id: string;
  start_date: string;
  end_date: string;
  reason?: string | null;
  created_at: string;
}

export interface LessonPackage {
  id: string;
  instructor_id: string;
  title: string;
  description?: string | null;
  hours: number;
  price: number;
  lesson_type: "standard" | "beginner" | "refresher" | "intensive" | "pass_plus" | "motorway" | "test_prep";
  is_active: boolean;
  created_at?: string;
}

export interface PricingAndCoverageSettings {
  hourly_rate?: number | null;
  rate_90min?: number | null;
  rate_120min?: number | null;
  test_day_fee?: number | null;
  refresher_rate?: number | null;
  motorway_rate?: number | null;
  postcodes?: string[];
  coverage_radius_miles?: number;
  ev_available?: boolean;
  languages?: string[];
  min_booking_notice_hours?: number;
  max_advance_booking_days?: number;
  buffer_minutes?: number;
}

export const instructorApi = {
  async getAvailability(instructorId: string): Promise<ApiResponse<AvailabilitySlot[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_availability")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("day_of_week", { ascending: true });
      if (!error && data && data.length > 0) {
        return { data: data as AvailabilitySlot[], error: null, success: true };
      }
    } catch (err) {
      console.warn("Supabase getAvailability error, checking local storage:", err);
    }

    // Resilient local storage fallback
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem(`vd_avail_${instructorId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return { data: parsed, error: null, success: true };
          }
        } catch {}
      }
    }

    // Default working schedule (Monday - Friday, 09:00 to 17:00 with 15m buffer)
    const defaultSlots: AvailabilitySlot[] = [1, 2, 3, 4, 5].map((day) => ({
      id: `slot-def-${day}-${instructorId.slice(0, 6)}`,
      instructor_id: instructorId,
      day_of_week: day,
      start_time: "09:00",
      end_time: "17:00",
      break_start: "13:00",
      break_end: "14:00",
      buffer_minutes: 15,
      is_available: true,
    }));

    return { data: defaultSlots, error: null, success: true };
  },

  async saveAvailability(instructorId: string, slots: AvailabilitySlot[]): Promise<ApiResponse<void>> {
    const preparedSlots = slots.map((s, idx) => ({
      id: s.id || `slot-${instructorId.slice(0, 6)}-${idx}-${Date.now()}`,
      instructor_id: instructorId,
      day_of_week: s.day_of_week,
      start_time: s.start_time,
      end_time: s.end_time,
      break_start: s.break_start || null,
      break_end: s.break_end || null,
      buffer_minutes: s.buffer_minutes || 15,
      is_available: s.is_available ?? true,
    }));

    // Always cache locally so instructor changes never get lost
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`vd_avail_${instructorId}`, JSON.stringify(preparedSlots));
      } catch (err) {
        console.warn("Could not save availability to localStorage:", err);
      }
    }

    try {
      // Clear existing in Supabase
      await supabase.from("instructor_availability").delete().eq("instructor_id", instructorId);
      if (preparedSlots.length > 0) {
        const { error } = await supabase.from("instructor_availability").insert(
          preparedSlots.map((s) => ({
            instructor_id: instructorId,
            day_of_week: s.day_of_week,
            start_time: s.start_time,
            end_time: s.end_time,
            break_start: s.break_start,
            break_end: s.break_end,
            buffer_minutes: s.buffer_minutes,
            is_available: s.is_available,
          } as any))
        );
        if (error) {
          console.warn("Remote Supabase availability insert notice (handled safely):", error);
        }
      }
      return { data: null, error: null, success: true };
    } catch (err) {
      console.warn("Instructor availability synced locally (network/RLS notice):", err);
      return { data: null, error: null, success: true };
    }
  },

  async getBlockedDates(instructorId: string): Promise<ApiResponse<BlockedDate[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_blocked_dates")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("start_date", { ascending: true });
      if (!error && data && data.length > 0) {
        return { data: data as BlockedDate[], error: null, success: true };
      }
    } catch (err) {
      console.warn("Supabase getBlockedDates notice:", err);
    }

    if (typeof window !== "undefined") {
      const cached = localStorage.getItem(`vd_blocked_${instructorId}`);
      if (cached) {
        try {
          return { data: JSON.parse(cached), error: null, success: true };
        } catch {}
      }
    }
    return { data: [], error: null, success: true };
  },

  async addBlockedDate(
    instructorId: string,
    startDate: string,
    endDate: string,
    reason?: string
  ): Promise<ApiResponse<BlockedDate>> {
    if (startDate > endDate) {
      return { data: null, error: "End date must be equal to or after start date.", success: false };
    }

    const newBlocked: BlockedDate = {
      id: crypto.randomUUID(),
      instructor_id: instructorId,
      start_date: startDate,
      end_date: endDate,
      reason: reason || null,
      created_at: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`vd_blocked_${instructorId}`);
        const list = cached ? JSON.parse(cached) : [];
        list.push(newBlocked);
        localStorage.setItem(`vd_blocked_${instructorId}`, JSON.stringify(list));
      } catch {}
    }

    try {
      const { data, error } = await supabase
        .from("instructor_blocked_dates")
        .insert({
          instructor_id: instructorId,
          start_date: startDate,
          end_date: endDate,
          reason: reason || null,
        } as any)
        .select()
        .single();
      if (!error && data) {
        return { data: data as BlockedDate, error: null, success: true };
      }
    } catch (err) {
      console.warn("Blocked date saved to local store (remote sync notice):", err);
    }

    return { data: newBlocked, error: null, success: true };
  },

  async deleteBlockedDate(blockedDateId: string): Promise<ApiResponse<void>> {
    if (typeof window !== "undefined") {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("vd_blocked_")) {
            const list = JSON.parse(localStorage.getItem(key) || "[]");
            const filtered = list.filter((b: any) => b.id !== blockedDateId);
            localStorage.setItem(key, JSON.stringify(filtered));
          }
        }
      } catch {}
    }

    try {
      await supabase.from("instructor_blocked_dates").delete().eq("id", blockedDateId);
    } catch {}

    return { data: null, error: null, success: true };
  },

  async getPackages(instructorId: string): Promise<ApiResponse<LessonPackage[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_lesson_packages")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("hours", { ascending: true });
      if (!error && data && data.length > 0) {
        return { data: data as LessonPackage[], error: null, success: true };
      }
    } catch (err) {
      console.warn("Supabase getPackages notice:", err);
    }

    if (typeof window !== "undefined") {
      const cached = localStorage.getItem(`vd_packages_${instructorId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return { data: parsed, error: null, success: true };
          }
        } catch {}
      }
    }

    const defaultPackages: LessonPackage[] = [
      {
        id: `pkg-10-${instructorId.slice(0, 6)}`,
        instructor_id: instructorId,
        title: "10-Hour Foundation Package",
        description: "Ideal for beginners starting their journey or resuming after a break. Includes hazard perception fundamentals.",
        hours: 10,
        price: 380,
        lesson_type: "beginner",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: `pkg-20-${instructorId.slice(0, 6)}`,
        instructor_id: instructorId,
        title: "20-Hour Complete Test Pass Course",
        description: "Full DVSA syllabus coverage: junctions, maneuvers, dual carriageways, and independent driving mock test.",
        hours: 20,
        price: 720,
        lesson_type: "standard",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: `pkg-5-${instructorId.slice(0, 6)}`,
        instructor_id: instructorId,
        title: "5-Hour Intensive Refresher & Motorway",
        description: "Confidence booster for test retakes, motorway lane discipline, and parking perfection.",
        hours: 5,
        price: 210,
        lesson_type: "motorway",
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ];

    return { data: defaultPackages, error: null, success: true };
  },

  async createPackage(params: {
    instructor_id: string;
    title: string;
    description?: string;
    hours: number;
    price: number;
    lesson_type?: "standard" | "beginner" | "refresher" | "intensive" | "pass_plus" | "motorway" | "test_prep";
  }): Promise<ApiResponse<LessonPackage>> {
    const newPkg: LessonPackage = {
      id: crypto.randomUUID(),
      instructor_id: params.instructor_id,
      title: params.title.trim(),
      description: params.description || null,
      hours: params.hours,
      price: params.price,
      lesson_type: params.lesson_type || "standard",
      is_active: true,
      created_at: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`vd_packages_${params.instructor_id}`);
        const list = cached ? JSON.parse(cached) : [];
        list.push(newPkg);
        localStorage.setItem(`vd_packages_${params.instructor_id}`, JSON.stringify(list));
      } catch {}
    }

    try {
      const { data, error } = await supabase
        .from("instructor_lesson_packages")
        .insert({
          instructor_id: params.instructor_id,
          title: params.title.trim(),
          description: params.description || null,
          hours: params.hours,
          price: params.price,
          lesson_type: params.lesson_type || "standard",
          is_active: true,
        } as any)
        .select()
        .single();
      if (!error && data) {
        return { data: data as LessonPackage, error: null, success: true };
      }
    } catch (err) {
      console.warn("Package saved locally (remote sync notice):", err);
    }

    return { data: newPkg, error: null, success: true };
  },

  async updatePackage(packageId: string, updates: Partial<LessonPackage>): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("instructor_lesson_packages")
        .update(updates as any)
        .eq("id", packageId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async deletePackage(packageId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("instructor_lesson_packages")
        .delete()
        .eq("id", packageId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updatePricingAndCoverage(
    instructorId: string,
    updates: PricingAndCoverageSettings
  ): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("profiles")
        .update(updates as any)
        .eq("user_id", instructorId);
      if (error) throw error;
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
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) throw new Error("You must be signed in to invite instructors.");
      const { error } = await supabase.from("school_invitations").insert({
        school_id: schoolId,
        instructor_email: email.trim().toLowerCase(),
        invited_by: authData.user.id,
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

export type AiModule =
  | "learner_tutor"
  | "instructor_assistant"
  | "support_bot"
  | "parent_assistant"
  | "admin_assistant";

export interface AIChatRequest {
  prompt: string;
  module?: AiModule;
  provider?: "openai" | "anthropic" | "mock";
  model?: string;
  conversationId?: string;
  schoolId?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIChatResponse {
  answer: string;
  conversationId?: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostGbp: number;
  durationMs?: number;
  sources?: Array<{ rule: string; topic: string; reference: string }>;
  suggestHandoff?: boolean;
  suggestedReason?: string | null;
  suggestedCategory?: string;
  suggestedPriority?: string;
  disclaimer?: string;
}

export interface SupportTicket {
  id: string;
  ticket_number: string;
  school_id?: string | null;
  user_id: string;
  subject: string;
  description: string;
  category: "booking" | "payment" | "account" | "instructor_verification" | "dispute" | "technical" | "safeguarding" | "subscription" | "general";
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "assigned" | "pending" | "resolved" | "closed";
  escalation_reason?: "user_request" | "payment_dispute" | "booking_dispute" | "security" | "safeguarding" | "unresolved_ai" | "repeated_failure" | "other" | null;
  assigned_to?: string | null;
  ai_summary?: string | null;
  conversation_id?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  support_ticket_messages?: { count: number }[];
}

export interface SupportTicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: "user" | "agent" | "system" | "ai";
  message: string;
  attachments?: string[];
  created_at: string;
}

export interface EscalateSupportParams {
  conversationId?: string;
  subject: string;
  description: string;
  category?: string;
  priority?: string;
  escalationReason?: string;
  schoolId?: string;
  aiSummary?: string;
}

export interface AIPromptVersion {
  id: string;
  prompt_id: string;
  version: number;
  system_prompt: string;
  status: "draft" | "published" | "archived" | "rolled_back";
  change_summary?: string;
  created_by?: string;
  approved_by?: string;
  created_at: string;
  published_at?: string;
}

export interface AIPrompt {
  id: string;
  module: string;
  name: string;
  description?: string;
  current_version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  ai_prompt_versions?: AIPromptVersion[];
}

export interface AISafetyIncident {
  id: string;
  user_id?: string;
  school_id?: string;
  module: string;
  incident_type: string;
  severity: "low" | "medium" | "high" | "critical";
  user_prompt: string;
  blocked: boolean;
  action_taken: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface AIAnalyticsData {
  totalConversations: number;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  totalCostGbp: number;
  failedRequests: number;
  failureRate: number;
  usageByModule: Record<string, number>;
  usageByModel: Record<string, number>;
  totalSupportTickets: number;
  escalatedTickets: number;
  escalationRatePct: number;
  safetyIncidentsCount: number;
  recentSafetyIncidents: AISafetyIncident[];
}

export interface AIConversation {
  id: string;
  user_id: string;
  school_id?: string | null;
  module: string;
  title: string;
  provider: string;
  model_name: string;
  created_at: string;
  updated_at: string;
}

export interface AIMessage {
  id: string;
  conversation_id: string;
  role: "system" | "user" | "assistant";
  content: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  created_at: string;
}

export const aiApi = {
  /**
   * Central AI chat completion with provider switching and role guardrails
   */
  async chat(params: AIChatRequest): Promise<ApiResponse<AIChatResponse>> {
    try {
      const data = await withExponentialBackoff(
        async () => {
          const { data: resData, error: resErr } = await supabase.functions.invoke("central-ai", {
            body: params,
          });
          if (resErr) throw resErr;
          return resData;
        },
        { maxRetries: 2, initialDelayMs: 250 }
      );
      return { data: data as AIChatResponse, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Central AI streaming chat response over Server-Sent Events (SSE)
   */
  async chatStream(
    params: AIChatRequest,
    callbacks: {
      onChunk: (text: string) => void;
      onDone?: (meta: { conversationId?: string; promptTokens?: number; completionTokens?: number; estimatedCostGbp?: number }) => void;
      onError?: (err: Error) => void;
      signal?: AbortSignal;
    }
  ): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session?.session?.access_token;
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const edgeFunctionUrl = `https://${projectId}.supabase.co/functions/v1/central-ai?stream=true`;

      const response = await fetch(edgeFunctionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`,
        },
        body: JSON.stringify({ ...params, action: "chat-stream" }),
        signal: callbacks.signal,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`AI Streaming error (${response.status}): ${errText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Response body is not readable");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data: ")) {
            try {
              const parsed = JSON.parse(trimmed.slice(6));
              if (parsed.chunk) {
                callbacks.onChunk(parsed.chunk);
              }
              if (parsed.done) {
                callbacks.onDone?.(parsed);
              }
              if (parsed.error) {
                callbacks.onError?.(new Error(parsed.error));
              }
            } catch {
              // ignore partial lines
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        return; // user aborted intentionally
      }
      callbacks.onError?.(err);
    }
  },

  /**
   * Get all conversations for a user
   */
  async getConversations(module?: string): Promise<ApiResponse<AIConversation[]>> {
    try {
      let query = supabase
        .from("ai_conversations")
        .select("*")
        .order("updated_at", { ascending: false });

      if (module) {
        query = query.eq("module", module);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data: (data || []) as AIConversation[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Get messages for a given conversation
   */
  async getConversationMessages(conversationId: string): Promise<ApiResponse<AIMessage[]>> {
    try {
      const { data, error } = await supabase
        .from("ai_conversation_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return { data: (data || []) as AIMessage[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Delete a conversation and its messages
   */
  async deleteConversation(conversationId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("ai_conversations")
        .delete()
        .eq("id", conversationId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Get user token usage statistics and estimated costs
   */
  async getUsageStats(): Promise<ApiResponse<{ totalTokens: number; totalCostGbp: number; logs: any[] }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-usage" },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Test connection to OpenAI or Anthropic provider
   */
  async testProvider(provider: "openai" | "anthropic"): Promise<ApiResponse<{ success: boolean; message?: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "test-connection", provider },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Generate personalized 7-14 day study plan based on learner's actual scores and weak areas
   */
  async generateStudyPlan(learnerId?: string): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "generate-study-plan", learnerId },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Explain an incorrect mock test answer using official Highway Code rules
   */
  async explainMistake(params: {
    questionId?: number;
    questionText?: string;
    question?: string;
    chosenOption?: string;
    userAnswer?: string;
    correctOption?: string;
    correctAnswer?: string;
    topic?: string;
    category?: string;
    explanation?: string;
    schoolId?: string;
  }): Promise<ApiResponse<{ explanation: string; ruleReference?: string; sourceContext?: string; disclaimer?: string }>> {
    try {
      const qText = params.questionText || params.question || "";
      const chosen = params.chosenOption || params.userAnswer || "";
      const correct = params.correctOption || params.correctAnswer || "";
      const top = params.topic || params.category || "";

      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: {
          action: "explain-mistake",
          questionId: params.questionId,
          questionText: qText,
          chosenOption: chosen,
          correctOption: correct,
          topic: top,
          explanation: params.explanation,
          schoolId: params.schoolId,
        },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * AI Instructor Assistant for drafting lesson summaries and homework (requires approval)
   */
  async instructorAssist(params: {
    instructorAction: "draft-lesson-summary" | "suggest-lesson-plan" | "draft-homework";
    studentName: string;
    notes?: string;
    lessonNumber?: number;
  }): Promise<ApiResponse<{ draft: string; status: string; approved: boolean; requiresInstructorApproval: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "instructor-assist", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Search RAG Knowledge Base directly
   */
  async searchKnowledgeBase(query: string, category?: string, schoolId?: string, limit = 5): Promise<ApiResponse<any[]>> {
    try {
      const { data, error } = await supabase.rpc("search_knowledge_base", {
        p_query: query,
        p_category: category || null,
        p_school_id: schoolId || null,
        p_limit: limit,
      });
      if (error) throw error;
      return { data: Array.isArray(data) ? data : [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Escalate an issue to human customer support and generate a formal support ticket
   */
  async escalateSupport(params: EscalateSupportParams): Promise<ApiResponse<{ ticket: SupportTicket; message: string; slaHours: number }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "escalate-support", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Fetch support tickets (role-scoped for user or support staff)
   */
  async getSupportTickets(filter?: { status?: string; priority?: string; schoolId?: string }): Promise<ApiResponse<SupportTicket[]>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-support-tickets", ...filter },
      });
      if (error) throw error;
      return { data: data.tickets || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Fetch ticket details and chronological message conversation
   */
  async getTicketDetails(ticketId: string): Promise<ApiResponse<{ ticket: SupportTicket; messages: SupportTicketMessage[] }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-ticket-details", ticketId },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Post a reply to an existing support ticket
   */
  async replyTicket(ticketId: string, message: string, attachments?: string[]): Promise<ApiResponse<{ message: SupportTicketMessage }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "reply-support-ticket", ticketId, message, attachments },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Update support ticket triage status, priority, or assignee
   */
  async updateTicketStatus(params: {
    ticketId: string;
    status?: string;
    priority?: string;
    assignedTo?: string;
  }): Promise<ApiResponse<{ ticket: SupportTicket }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "update-support-ticket", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Get all managed AI prompts and their version histories (Admin only)
   */
  async getPrompts(): Promise<ApiResponse<AIPrompt[]>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-prompts" },
      });
      if (error) throw error;
      return { data: data.prompts || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Save a new prompt version (draft or published)
   */
  async savePromptVersion(params: {
    module: string;
    systemPrompt: string;
    changeSummary?: string;
    publishNow?: boolean;
  }): Promise<ApiResponse<{ version: AIPromptVersion; isPublished: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "save-prompt-version", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Rollback a prompt to a specific historic version
   */
  async rollbackPromptVersion(params: {
    module: string;
    targetVersion: number;
  }): Promise<ApiResponse<{ rollback: AIPromptVersion }>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "rollback-prompt-version", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Get platform AI system settings and feature flags
   */
  async getAiSettings(): Promise<ApiResponse<Array<{ setting_key: string; setting_value: any; description?: string }>>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-ai-settings" },
      });
      if (error) throw error;
      return { data: data.settings || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Update an AI system setting (Admin only)
   */
  async updateAiSettings(settingKey: string, settingValue: any): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "update-ai-settings", settingKey, settingValue },
      });
      if (error) throw error;
      return { data: data.setting, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  /**
   * Get real-time AI platform analytics and monitoring metrics
   */
  async getAiAnalytics(): Promise<ApiResponse<AIAnalyticsData>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "get-ai-analytics" },
      });
      if (error) throw error;
      return { data: data.analytics, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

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

  async summarizeLearnerProgress(studentId?: string): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "summarize-learner-progress", studentId },
      });
      if (error) throw error;
      return { data: data?.data || data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async draftLessonFeedback(params: {
    studentId: string;
    lessonNumber?: number;
    skillsCovered?: string[];
    strengths?: string;
    areasForImprovement?: string;
  }): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "draft-lesson-feedback", ...params },
      });
      if (error) throw error;
      return { data: data?.draft || data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async generatePracticeQuestions(params: {
    topic?: string;
    count?: number;
  }): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "generate-practice-questions", ...params },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async recommendTheoryRevisionPlan(params: {
    studentId?: string;
    weakTopics?: string[];
    recentScores?: number[];
    mockTestScore?: number;
  }): Promise<ApiResponse<any>> {
    try {
      const { data, error } = await supabase.functions.invoke("central-ai", {
        body: { action: "recommend-theory-revision-plan", ...params },
      });
      if (error) throw error;
      return { data: data?.plan || data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 8. Stripe Payments & Subscriptions APIs
 */
export interface CheckoutRequest {
  mode?: "payment" | "subscription";
  bookingId?: string;
  planTier?: string;
  interval?: "month" | "year";
  priceId?: string;
  plan?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export const stripeApi = {
  async createCheckoutSession(params?: CheckoutRequest): Promise<ApiResponse<{ url: string; sessionId?: string }>> {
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

  async createLessonCheckout(bookingId: string): Promise<ApiResponse<{ url: string; sessionId?: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { mode: "payment", bookingId },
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

  async checkStatus(): Promise<ApiResponse<{ connected: boolean; enabled: boolean; payoutsEnabled: boolean; detailsSubmitted: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "check-status" },
      });
      if (error) throw error;
      const isPayoutsEnabled = data?.payoutsEnabled ?? data?.enabled ?? false;
      return {
        data: {
          connected: data?.connected ?? false,
          enabled: isPayoutsEnabled,
          payoutsEnabled: isPayoutsEnabled,
          detailsSubmitted: data?.detailsSubmitted ?? false,
        },
        error: null,
        success: true,
      };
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

  async getBalance(): Promise<ApiResponse<{ available: number; pending: number; currency: string }>> {
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "get-balance" },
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
      return { data: (data ?? {}) as Record<string, any>, error: null, success: true };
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
 * 12. Lesson & Post-Lesson Summaries APIs
 */
export interface LessonNote {
  id: string;
  booking_id: string;
  instructor_id: string;
  student_id: string;
  content: string;
  skills_covered: string[];
  homework?: string | null;
  objectives?: string | null;
  skills_practised?: string[] | null;
  skills_completed?: string[] | null;
  areas_for_improvement?: string | null;
  instructor_feedback?: string | null;
  learner_comments?: string | null;
  homework_recommendations?: string | null;
  next_lesson_objectives?: string | null;
  created_at: string;
  updated_at?: string | null;
  student_name?: string;
  instructor_name?: string;
}

export const lessonApi = {
  async getLessonNotes(studentId: string, limit = 50): Promise<ApiResponse<LessonNote[]>> {
    try {
      const { data, error } = await supabase
        .from("lesson_notes")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return { data: (data || []) as LessonNote[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getLessonNoteByBooking(bookingId: string): Promise<ApiResponse<LessonNote | null>> {
    try {
      const { data, error } = await supabase
        .from("lesson_notes")
        .select("*")
        .eq("booking_id", bookingId)
        .maybeSingle();
      if (error) throw error;
      return { data: (data || null) as LessonNote | null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async createLessonNote(params: {
    booking_id: string;
    instructor_id: string;
    student_id: string;
    content: string;
    skills_covered?: string[];
    homework?: string;
    objectives?: string;
    skills_practised?: string[];
    skills_completed?: string[];
    areas_for_improvement?: string;
    instructor_feedback?: string;
    learner_comments?: string;
    homework_recommendations?: string;
    next_lesson_objectives?: string;
  }): Promise<ApiResponse<LessonNote>> {
    try {
      const { data, error } = await supabase
        .from("lesson_notes")
        .insert({
          booking_id: params.booking_id,
          instructor_id: params.instructor_id,
          student_id: params.student_id,
          content: params.content,
          skills_covered: params.skills_covered || [],
          homework: params.homework || params.homework_recommendations || null,
          objectives: params.objectives || null,
          skills_practised: params.skills_practised || params.skills_covered || [],
          skills_completed: params.skills_completed || [],
          areas_for_improvement: params.areas_for_improvement || null,
          instructor_feedback: params.instructor_feedback || params.content,
          learner_comments: params.learner_comments || null,
          homework_recommendations: params.homework_recommendations || params.homework || null,
          next_lesson_objectives: params.next_lesson_objectives || null,
          updated_at: new Date().toISOString(),
        } as any)
        .select()
        .single();
      if (error) throw error;
      return { data: data as LessonNote, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updateLessonNote(
    noteId: string,
    params: Partial<LessonNote>
  ): Promise<ApiResponse<LessonNote>> {
    try {
      const { data, error } = await supabase
        .from("lesson_notes")
        .update({
          ...params,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("id", noteId)
        .select()
        .single();
      if (error) throw error;
      return { data: data as LessonNote, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async addLearnerComment(noteId: string, comment: string): Promise<ApiResponse<LessonNote>> {
    try {
      const { data, error } = await supabase
        .from("lesson_notes")
        .update({
          learner_comments: comment,
          updated_at: new Date().toISOString(),
        } as any)
        .eq("id", noteId)
        .select()
        .single();
      if (error) throw error;
      return { data: data as LessonNote, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 13. Payments & Payouts Ledger APIs
 */
export interface PaymentRecord {
  id: string;
  booking_id?: string | null;
  user_id: string;
  instructor_id?: string | null;
  amount: number;
  currency: string;
  status: "pending" | "succeeded" | "failed" | "refunded";
  stripe_payment_intent_id?: string | null;
  stripe_charge_id?: string | null;
  application_fee_amount?: number;
  platform_fee_amount?: number;
  stripe_fee_amount?: number;
  instructor_payout_amount?: number;
  refund_amount?: number;
  refund_reason?: string | null;
  refunded_at?: string | null;
  receipt_url?: string | null;
  payment_method_type?: string | null;
  school_id?: string | null;
  created_at: string;
}

export interface PayoutRecord {
  id: string;
  instructor_id: string;
  amount: number;
  currency: string;
  status: string;
  stripe_transfer_id?: string | null;
  created_at: string;
}

export const paymentApi = {
  async getPayments(userId: string, role?: "student" | "instructor"): Promise<ApiResponse<PaymentRecord[]>> {
    try {
      let query = supabase.from("payments").select("*");
      if (role === "student") {
        query = query.eq("user_id", userId);
      }
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return { data: (data || []) as PaymentRecord[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getPayouts(instructorId: string): Promise<ApiResponse<PayoutRecord[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_payouts")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return { data: (data || []) as PayoutRecord[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async recordPayment(params: {
    booking_id?: string;
    user_id: string;
    amount: number;
    currency?: string;
    status?: "pending" | "succeeded" | "failed" | "refunded";
    stripe_payment_intent_id?: string;
    school_id?: string;
  }): Promise<ApiResponse<PaymentRecord>> {
    try {
      const { data, error } = await supabase
        .from("payments")
        .insert({
          booking_id: params.booking_id || null,
          user_id: params.user_id,
          amount: params.amount,
          currency: params.currency || "gbp",
          status: params.status || "succeeded",
          stripe_payment_intent_id: params.stripe_payment_intent_id || null,
          school_id: params.school_id || null,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return { data: data as PaymentRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async refundPayment(params: {
    paymentId?: string;
    chargeId?: string;
    paymentIntentId?: string;
    amount?: number;
    reason?: string;
  }): Promise<ApiResponse<{ success: boolean; refundId?: string; status?: string; amount?: number }>> {
    try {
      const { data, error } = await supabase.functions.invoke("admin-actions", {
        body: { action: "refund-charge", ...params },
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
 * 14. In-App Notifications APIs
 */
export interface NotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link?: string | null;
  created_at: string;
}

export const notificationApi = {
  async getNotifications(userId: string, limit = 50): Promise<ApiResponse<NotificationItem[]>> {
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return { data: (data || []) as NotificationItem[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async markAsRead(notificationId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", notificationId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async markAllAsRead(userId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", userId)
        .eq("read", false);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 15. Instructor Document Management APIs
 */
export interface InstructorDocument {
  id: string;
  instructor_id: string;
  document_type: string;
  file_name: string;
  file_url: string;
  status: "pending" | "verified" | "rejected";
  admin_notes?: string | null;
  created_at: string;
}

export const documentApi = {
  async getDocuments(instructorId: string): Promise<ApiResponse<InstructorDocument[]>> {
    try {
      const { data, error } = await supabase
        .from("instructor_documents")
        .select("*")
        .eq("instructor_id", instructorId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return { data: (data || []) as InstructorDocument[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async uploadDocument(
    instructorId: string,
    documentType: string,
    file: File
  ): Promise<ApiResponse<InstructorDocument>> {
    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${instructorId}/${documentType}_${Date.now()}.${fileExt}`;

      const { error: uploadErr } = await supabase.storage
        .from("instructor-documents")
        .upload(filePath, file, { upsert: true });
      if (uploadErr) throw uploadErr;

      const { data: { publicUrl } } = supabase.storage
        .from("instructor-documents")
        .getPublicUrl(filePath);

      const { data, error } = await supabase
        .from("instructor_documents")
        .insert({
          instructor_id: instructorId,
          document_type: documentType,
          file_name: file.name,
          file_url: publicUrl,
          status: "pending",
        } as any)
        .select()
        .single();

      if (error) throw error;
      return { data: data as InstructorDocument, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async deleteDocument(documentId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("instructor_documents")
        .delete()
        .eq("id", documentId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 16. Learner Progress & Skills APIs
 */
export interface SkillProgressRecord {
  id: string;
  student_id: string;
  instructor_id: string;
  skill_name: string;
  competency_area?: string | null;
  rating: number;
  status?: "not_started" | "learning" | "needs_improvement" | "competent" | "requires_further_practice";
  notes?: string | null;
  evidence_notes?: string | null;
  last_assessed_at?: string;
  booking_id?: string | null;
  school_id?: string | null;
  updated_at: string;
}

export interface LearningMilestoneRecord {
  id: string;
  student_id: string;
  school_id?: string | null;
  milestone_key: string;
  title: string;
  description?: string | null;
  achieved_at: string;
  certified_by?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
}

export const progressApi = {
  async getSkillProgress(studentId: string): Promise<ApiResponse<SkillProgressRecord[]>> {
    try {
      const { data, error } = await supabase
        .from("skill_progress")
        .select("*")
        .eq("student_id", studentId)
        .order("skill_name", { ascending: true });
      if (error) throw error;
      return { data: (data || []) as SkillProgressRecord[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updateSkillProgress(params: {
    student_id: string;
    instructor_id: string;
    skill_name: string;
    competency_area?: string;
    rating: number;
    status?: "not_started" | "learning" | "needs_improvement" | "competent" | "requires_further_practice";
    notes?: string;
    evidence_notes?: string;
    booking_id?: string;
  }): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase.from("skill_progress").upsert(
        {
          student_id: params.student_id,
          instructor_id: params.instructor_id,
          skill_name: params.skill_name,
          competency_area: params.competency_area || null,
          rating: params.rating,
          status: params.status || (params.rating >= 4 ? "competent" : params.rating === 3 ? "requires_further_practice" : params.rating === 2 ? "needs_improvement" : "learning"),
          notes: params.notes || null,
          evidence_notes: params.evidence_notes || null,
          booking_id: params.booking_id || null,
          last_assessed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_id,instructor_id,skill_name" }
      );
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getMilestones(studentId: string): Promise<ApiResponse<LearningMilestoneRecord[]>> {
    try {
      const { data, error } = await supabase
        .from("learning_milestones")
        .select("*")
        .eq("student_id", studentId)
        .order("achieved_at", { ascending: true });
      if (error) throw error;
      return { data: (data || []) as LearningMilestoneRecord[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async recordMilestone(params: {
    student_id: string;
    milestone_key: string;
    title: string;
    description?: string;
    certified_by?: string;
    metadata?: Record<string, any>;
  }): Promise<ApiResponse<LearningMilestoneRecord>> {
    try {
      const { data, error } = await supabase
        .from("learning_milestones")
        .upsert(
          {
            student_id: params.student_id,
            milestone_key: params.milestone_key,
            title: params.title,
            description: params.description || null,
            certified_by: params.certified_by || null,
            metadata: params.metadata || {},
            achieved_at: new Date().toISOString(),
          },
          { onConflict: "student_id,milestone_key" }
        )
        .select()
        .single();
      if (error) throw error;
      return { data: data as LearningMilestoneRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getTheoryProgress(userId: string): Promise<ApiResponse<any[]>> {
    try {
      const { data, error } = await supabase
        .from("theory_progress")
        .select("*")
        .eq("user_id", userId);
      if (error) throw error;
      return { data: data || [], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 16b. Theory Tests, Mock Examinations & Readiness Scores APIs
 */
export interface MockTestAttempt {
  id: string;
  student_id: string;
  school_id?: string | null;
  test_type: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  passed: boolean;
  time_taken_seconds: number;
  category_scores: Record<string, { correct: number; total: number }>;
  incorrect_questions: Array<{
    questionId: number;
    questionText: string;
    topic: string;
    selectedOption: string;
    correctOption: string;
    explanation: string;
  }>;
  flagged_question_ids?: number[];
  created_at: string;
}

export interface ReadinessScoreRecord {
  id: string;
  student_id: string;
  school_id?: string | null;
  overall_score: number;
  readiness_category:
    | "early_learning"
    | "developing"
    | "making_progress"
    | "approaching_readiness"
    | "test_ready"
    | "further_practice_recommended";
  // Keyed by factor label, e.g. { "Mock Test Performance": 85 }
  factors: Record<string, number>;
  weak_topics?: string[];
  instructor_verified?: boolean;
  verified_by?: string | null;
  verification_notes?: string | null;
  calculated_at: string;
}

export const theoryApi = {
  async saveMockAttempt(params: {
    student_id: string;
    school_id?: string;
    test_type?: string;
    total_questions: number;
    correct_answers: number;
    score_percentage: number;
    passed: boolean;
    time_taken_seconds: number;
    category_scores: Record<string, { correct: number; total: number }>;
    incorrect_questions?: Array<{
      questionId: number;
      questionText: string;
      topic: string;
      selectedOption: string;
      correctOption: string;
      explanation: string;
    }>;
    flagged_question_ids?: number[];
  }): Promise<ApiResponse<MockTestAttempt>> {
    try {
      const { data, error } = await supabase
        .from("theory_mock_attempts")
        .insert({
          student_id: params.student_id,
          school_id: params.school_id || null,
          test_type: params.test_type || "standard_mock",
          total_questions: params.total_questions,
          correct_answers: params.correct_answers,
          score_percentage: params.score_percentage,
          passed: params.passed,
          time_taken_seconds: params.time_taken_seconds,
          category_scores: params.category_scores,
          incorrect_questions: params.incorrect_questions || [],
          flagged_question_ids: params.flagged_question_ids || [],
        } as any)
        .select()
        .single();
      if (error) throw error;
      return { data: data as MockTestAttempt, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getMockAttempts(studentId: string, limit = 20): Promise<ApiResponse<MockTestAttempt[]>> {
    try {
      const { data, error } = await supabase
        .from("theory_mock_attempts")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return { data: (data || []) as MockTestAttempt[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async saveReadinessScore(params: {
    student_id: string;
    school_id?: string;
    overall_score: number;
    readiness_category: string;
    factors: any;
    weak_topics?: string[];
    instructor_verified?: boolean;
    verification_notes?: string | null;
  }): Promise<ApiResponse<ReadinessScoreRecord>> {
    try {
      const { data, error } = await supabase
        .from("theory_readiness_scores")
        .upsert(
          {
            student_id: params.student_id,
            school_id: params.school_id || null,
            overall_score: params.overall_score,
            readiness_category: params.readiness_category,
            factors: params.factors,
            weak_topics: params.weak_topics || [],
            ...(params.instructor_verified !== undefined && { instructor_verified: params.instructor_verified }),
            ...(params.verification_notes !== undefined && { verification_notes: params.verification_notes }),
            calculated_at: new Date().toISOString(),
          },
          { onConflict: "student_id" }
        )
        .select()
        .single();
      if (error) throw error;
      return { data: data as ReadinessScoreRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async getReadinessScore(studentId: string): Promise<ApiResponse<ReadinessScoreRecord | null>> {
    try {
      const { data, error } = await supabase
        .from("theory_readiness_scores")
        .select("*")
        .eq("student_id", studentId)
        .maybeSingle();
      if (error) throw error;
      return { data: (data || null) as ReadinessScoreRecord | null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async verifyReadinessScore(params: {
    student_id: string;
    verified: boolean;
    notes?: string;
    verified_by?: string;
  }): Promise<ApiResponse<ReadinessScoreRecord>> {
    try {
      const { data, error } = await supabase
        .from("theory_readiness_scores")
        .update({
          instructor_verified: params.verified,
          verified_by: params.verified_by || null,
          verification_notes: params.notes || null,
          calculated_at: new Date().toISOString(),
        } as any)
        .eq("student_id", params.student_id)
        .select()
        .single();
      if (error) throw error;
      return { data: data as ReadinessScoreRecord, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 17. In-App Support & Messaging APIs
 */
export interface SupportMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export const supportApi = {
  async getMessages(userId: string, contactId?: string): Promise<ApiResponse<SupportMessage[]>> {
    try {
      let query = supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order("created_at", { ascending: true });

      if (contactId) {
        query = query.or(
          `and(sender_id.eq.${userId},receiver_id.eq.${contactId}),and(sender_id.eq.${contactId},receiver_id.eq.${userId})`
        );
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data: (data || []) as SupportMessage[], error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async sendMessage(senderId: string, receiverId: string, content: string): Promise<ApiResponse<SupportMessage>> {
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          sender_id: senderId,
          receiver_id: receiverId,
          content: content.trim(),
        } as any)
        .select()
        .single();
      if (error) throw error;
      return { data: data as SupportMessage, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async markAsRead(messageId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from("messages")
        .update({ read: true })
        .eq("id", messageId);
      if (error) throw error;
      return { data: null, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 18. Calendar Integration APIs (Google Calendar, Microsoft Graph, iCal)
 */
export interface CalendarConnection {
  id: string;
  provider: "google" | "microsoft" | "apple" | "ical";
  sync_enabled: boolean;
  sync_status: "connected" | "syncing" | "error" | "disconnected";
  last_synced_at?: string | null;
  sync_error?: string | null;
  calendar_id?: string | null;
  created_at?: string;
}

export const calendarSyncApi = {
  async getStatus(): Promise<ApiResponse<{ connections: CalendarConnection[]; icalFeedToken: string | null }>> {
    try {
      const { data, error } = await supabase.functions.invoke("calendar-sync", {
        body: { action: "get-status" },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async syncBooking(bookingId: string): Promise<ApiResponse<{ success: boolean; results?: any[] }>> {
    try {
      const { data, error } = await supabase.functions.invoke("calendar-sync", {
        body: { action: "sync-booking", bookingId },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async cancelEvent(bookingId: string): Promise<ApiResponse<{ success: boolean; cancelResults?: any[] }>> {
    try {
      const { data, error } = await supabase.functions.invoke("calendar-sync", {
        body: { action: "cancel-event", bookingId },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async disconnect(provider: "google" | "microsoft"): Promise<ApiResponse<{ success: boolean }>> {
    try {
      const { data, error } = await supabase.functions.invoke("calendar-sync", {
        body: { action: "disconnect", provider },
      });
      if (error) throw error;
      return { data, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async saveConnection(data: {
    provider: "google" | "microsoft";
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
    calendarId?: string;
  }): Promise<ApiResponse<{ success: boolean; connection: CalendarConnection }>> {
    try {
      const { data: res, error } = await supabase.functions.invoke("calendar-sync", {
        body: { action: "save-connection", ...data },
      });
      if (error) throw error;
      return { data: res, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * 19. Notification Preferences APIs
 */
export interface NotificationPreferences {
  user_id: string;
  email_booking_confirmations: boolean;
  email_reminders: boolean;
  email_cancellations: boolean;
  email_marketing: boolean;
  sms_reminders: boolean;
  sms_booking_confirmations: boolean;
  whatsapp_reminders: boolean;
  in_app_notifications: boolean;
  reminder_24h: boolean;
  reminder_2h: boolean;
  parent_updates_enabled: boolean;
}

export const notificationPreferenceApi = {
  async getPreferences(userId: string): Promise<ApiResponse<NotificationPreferences>> {
    try {
      const { data, error } = await supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        // Fallback default preferences
        const defaultPrefs: NotificationPreferences = {
          user_id: userId,
          email_booking_confirmations: true,
          email_reminders: true,
          email_cancellations: true,
          email_marketing: false,
          sms_reminders: false,
          sms_booking_confirmations: false,
          whatsapp_reminders: false,
          in_app_notifications: true,
          reminder_24h: true,
          reminder_2h: true,
          parent_updates_enabled: true,
        };
        return { data: defaultPrefs, error: null, success: true };
      }

      return { data: data as NotificationPreferences, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },

  async updatePreferences(
    userId: string,
    updates: Partial<NotificationPreferences>
  ): Promise<ApiResponse<NotificationPreferences>> {
    try {
      const { data, error } = await supabase
        .from("notification_preferences")
        .upsert(
          {
            user_id: userId,
            ...updates,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        )
        .select()
        .single();

      if (error) throw error;
      return { data: data as NotificationPreferences, error: null, success: true };
    } catch (err) {
      return { data: null, error: normalizeApiError(err), success: false };
    }
  },
};

/**
 * Consolidated API Client export covering all 13 core domain service areas
 */
export const apiClient = {
  auth: authApi,
  profile: profileApi,
  booking: bookingApi,
  instructor: instructorApi,
  parent: parentApi,
  school: schoolApi,
  lesson: lessonApi,
  payment: paymentApi,
  notification: notificationApi,
  notificationPreferences: notificationPreferenceApi,
  calendarSync: calendarSyncApi,
  document: documentApi,
  progress: progressApi,
  theory: theoryApi,
  support: supportApi,
  ai: aiApi,
  stripe: stripeApi,
  stripeConnect: stripeConnectApi,
  gdpr: gdprApi,
  admin: adminApi,
};

export default apiClient;
