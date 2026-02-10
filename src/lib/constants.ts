/**
 * アプリケーション定数
 */

import { Category, TransactionType } from '@/types';

// 共通のタイムスタンプ（毎回生成しないように）
const NOW = new Date().toISOString();

// デフォルトカテゴリ（Phase 1で使用）
export const DEFAULT_CATEGORIES: Category[] = [
  // 支出カテゴリ（fixed）
  { id: 'util-electric', name: '電気', type: 'expense', kind: 'fixed', createdAt: NOW, updatedAt: NOW },
  { id: 'util-gas', name: 'ガス', type: 'expense', kind: 'fixed', createdAt: NOW, updatedAt: NOW },
  { id: 'util-water', name: '水道', type: 'expense', kind: 'fixed', createdAt: NOW, updatedAt: NOW },
  { id: 'housing-rent', name: '家賃', type: 'expense', kind: 'fixed', createdAt: NOW, updatedAt: NOW },
  { id: 'comm-phone', name: 'スマホ', type: 'expense', kind: 'fixed', createdAt: NOW, updatedAt: NOW },
  
  // 支出カテゴリ（variable）
  { id: 'food', name: '食費', type: 'expense', kind: 'variable', createdAt: NOW, updatedAt: NOW },
  { id: 'daily', name: '日用品', type: 'expense', kind: 'variable', createdAt: NOW, updatedAt: NOW },
  { id: 'other-expense', name: 'その他', type: 'expense', kind: 'variable', createdAt: NOW, updatedAt: NOW },
  
  // 未分類カテゴリ（重要）
  { id: 'uncategorized', name: '未分類', type: 'expense', kind: 'variable', createdAt: NOW, updatedAt: NOW },
  
  // 収入カテゴリ（kindは不要）
  { id: 'salary', name: '給与', type: 'income', createdAt: NOW, updatedAt: NOW },
  { id: 'bonus', name: '賞与', type: 'income', createdAt: NOW, updatedAt: NOW },
  { id: 'other-income', name: 'その他収入', type: 'income', createdAt: NOW, updatedAt: NOW },
];

// 取引タイプの表示名
export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  income: '収入',
  expense: '支出',
};

// UI定数
export const UI_CONSTANTS = {
  // フォームバリデーション
  MAX_AMOUNT: 999999999, // 最大金額
  MIN_AMOUNT: 1, // 最小金額
  MAX_DESCRIPTION_LENGTH: 100, // 摘要の最大文字数
  
  // ページネーション
  TRANSACTIONS_PER_PAGE: 50,
  
  // デバウンス時間（ミリ秒）
  SEARCH_DEBOUNCE_MS: 300,
  AUTOSAVE_DEBOUNCE_MS: 1000,
} as const;
