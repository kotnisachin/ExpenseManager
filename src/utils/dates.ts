import dayjs, { Dayjs } from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

/**
 * Format date as "MMM DD, YYYY"
 */
export function formatDate(date: string | Date | Dayjs): string {
  return dayjs(date).format('MMM DD, YYYY');
}

/**
 * Format date as "DD/MM/YYYY"
 */
export function formatDateShort(date: string | Date | Dayjs): string {
  return dayjs(date).format('DD/MM/YYYY');
}

/**
 * Format date as "MMM YYYY" (for month selector)
 */
export function formatMonth(date: string | Date | Dayjs): string {
  return dayjs(date).format('MMM YYYY');
}

/**
 * Get start of month as ISO string
 */
export function getMonthStart(date: string | Date | Dayjs): string {
  return dayjs(date).startOf('month').toISOString();
}

/**
 * Get end of month as ISO string
 */
export function getMonthEnd(date: string | Date | Dayjs): string {
  return dayjs(date).endOf('month').toISOString();
}

/**
 * Navigate to previous month
 */
export function getPreviousMonth(date: string | Date | Dayjs): Date {
  return dayjs(date).subtract(1, 'month').toDate();
}

/**
 * Navigate to next month
 */
export function getNextMonth(date: string | Date | Dayjs): Date {
  return dayjs(date).add(1, 'month').toDate();
}

/**
 * Get current date/time as ISO string
 */
export function getCurrentDateTime(): string {
  return dayjs().toISOString();
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date | Dayjs): string {
  return dayjs(date).fromNow();
}

/**
 * Check if date is in current month
 */
export function isCurrentMonth(date: string | Date | Dayjs): boolean {
  return dayjs(date).isSame(dayjs(), 'month');
}

