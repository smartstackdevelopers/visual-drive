/**
 * VisualDrive 2.0 — Shared Backend Domain Types
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface BaseLessonBooking {
  id: string;
  student_id: string;
  instructor_id: string;
  booking_date: string;
  booking_time: string;
  duration: number;
  price: number;
  status: "pending" | "confirmed" | "completed" | "declined" | "cancelled" | "refunded";
  notes?: string | null;
  pickup_location?: string | null;
}

export interface BaseUserProfile {
  user_id: string;
  full_name: string;
  email?: string;
  phone?: string | null;
  location?: string | null;
  is_minor?: boolean;
  parental_consent_status?: "not_required" | "pending" | "granted" | "revoked";
  verification_status?: "pending" | "verified" | "rejected";
}
