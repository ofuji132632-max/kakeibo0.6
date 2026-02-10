/**
 * ローカルストレージ操作のユーティリティ
 * 将来のクラウドストレージ移行を見据えた抽象化レイヤー
 */

import { STORAGE_KEYS } from '@/types';

// ローカルストレージ操作の基本インターフェース
interface StorageInterface {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
}

// ローカルストレージ実装
class LocalStorage implements StorageInterface {
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Failed to get item from localStorage: ${key}`, error);
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Failed to set item to localStorage: ${key}`, error);
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove item from localStorage: ${key}`, error);
    }
  }

  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Failed to clear localStorage', error);
    }
  }
}

// ストレージインスタンス（将来クラウドストレージに差し替え可能）
const storage: StorageInterface = new LocalStorage();

// 型安全なストレージ操作関数
export const storageService = {
  // 取引データ
  getTransactions: () => storage.get(STORAGE_KEYS.TRANSACTIONS) || [],
  setTransactions: (transactions: any[]) => storage.set(STORAGE_KEYS.TRANSACTIONS, transactions),
  
  // カテゴリデータ
  getCategories: () => storage.get(STORAGE_KEYS.CATEGORIES),
  setCategories: (categories: any) => storage.set(STORAGE_KEYS.CATEGORIES, categories),
  
  // 固定費テンプレート（Phase 2用）
  getRecurringTemplates: () => storage.get(STORAGE_KEYS.RECURRING_TEMPLATES) || [],
  setRecurringTemplates: (templates: any[]) => storage.set(STORAGE_KEYS.RECURRING_TEMPLATES, templates),
  
  // ユーザー設定
  getUserPreferences: () => storage.get(STORAGE_KEYS.USER_PREFERENCES) || {},
  setUserPreferences: (preferences: any) => storage.set(STORAGE_KEYS.USER_PREFERENCES, preferences),
  
  // 全データクリア（開発用）
  clearAllData: () => {
    storage.remove(STORAGE_KEYS.TRANSACTIONS);
    storage.remove(STORAGE_KEYS.CATEGORIES);
    storage.remove(STORAGE_KEYS.RECURRING_TEMPLATES);
    storage.remove(STORAGE_KEYS.USER_PREFERENCES);
  },
};
