/**
 * 汎用ユーティリティ関数
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// CSSクラス名の結合 - shadcn/ui準拠
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 通貨フォーマット（日本円）
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
  }).format(amount);
}

// 日付フォーマット
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('ja-JP').format(dateObj);
}

// ISO日付文字列をYYYY-MM-DD形式に変換
export function toISODateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

// 今日の日付をYYYY-MM-DD形式で取得
export function getToday(): string {
  return toISODateString(new Date());
}

// 月の初日を取得
export function getFirstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

// 月の最終日を取得
export function getLastDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

// 月の範囲を取得
export function getMonthRange(year: number, month: number): { start: Date; end: Date } {
  const start = new Date(year, month - 1, 1);
  const end = getLastDayOfMonth(start);
  return { start, end };
}

// ID生成（UUID簡易版）
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// デバウンス関数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
