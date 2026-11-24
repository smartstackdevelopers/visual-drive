/**
 * VisualDrive 2.0 — Standardized API Response Helpers
 */

import { corsHeaders } from "./cors.ts";

export interface StandardApiResponse<T = any> {
  success: boolean;
  data: T | null;
  error: {
    message: string;
    code?: string;
    details?: any;
  } | null;
  meta?: {
    timestamp: string;
    version: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
    };
    [key: string]: any;
  };
}

export const API_VERSION = "2.0.0";

/**
 * Creates a standardized 200/201 JSON success response
 */
export function jsonSuccess<T>(data: T, meta?: Record<string, any>, status = 200): Response {
  const body: StandardApiResponse<T> = {
    success: true,
    data,
    error: null,
    meta: {
      timestamp: new Date().toISOString(),
      version: API_VERSION,
      ...meta,
    },
  };

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

/**
 * Creates a standardized JSON error response
 */
export function jsonError(message: string, status = 400, code?: string, details?: any): Response {
  const body: StandardApiResponse<null> = {
    success: false,
    data: null,
    error: {
      message,
      code: code || `ERR_${status}`,
      details: details || null,
    },
    meta: {
      timestamp: new Date().toISOString(),
      version: API_VERSION,
    },
  };

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}
