import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format as dateFnsFormat } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Resilient date formatter that never throws RangeError or crashes React trees.
 * Safely handles null, undefined, timestamps in seconds or ms, ISO strings, and malformed dates.
 */
export function safeFormatDate(
  dateValue: string | number | Date | null | undefined,
  formatPattern: string,
  fallback = "—"
): string {
  if (dateValue === null || dateValue === undefined || dateValue === "") {
    return fallback;
  }
  try {
    let d: Date;
    if (dateValue instanceof Date) {
      d = dateValue;
    } else if (typeof dateValue === "number") {
      d = new Date(dateValue > 1e11 ? dateValue : dateValue * 1000);
    } else if (typeof dateValue === "string") {
      const num = Number(dateValue);
      if (!isNaN(num) && String(num).length >= 10 && !dateValue.includes("-") && !dateValue.includes("/")) {
        d = new Date(num > 1e11 ? num : num * 1000);
      } else {
        d = new Date(dateValue);
      }
    } else {
      return fallback;
    }

    if (isNaN(d.getTime())) {
      return fallback;
    }

    return dateFnsFormat(d, formatPattern);
  } catch {
    return fallback;
  }
}

