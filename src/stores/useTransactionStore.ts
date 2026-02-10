/**
 * 取引データ管理ストア
 * Zustand + persistによる永続化
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction, Category, BudgetMonth, CategoryKind } from '@/types';
import { generateId } from '@/lib/utils';
import { DEFAULT_CATEGORIES } from '@/lib/constants';

interface TransactionState {
  // 状態
  transactions: Transaction[];
  categories: Category[];
  budgetsByMonth: Record<string, BudgetMonth>;
  
  // アクション
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  // 予算管理
  getMonthKey: (year: number, month: number) => string;
  getOrCreateBudget: (monthKey: string) => BudgetMonth;
  updateBudget: (monthKey: string, patch: Partial<BudgetMonth>) => void;
  
  // ユーティリティ
  getTransactionsByMonth: (year: number, month: number) => Transaction[];
  getMonthlySummary: (year: number, month: number) => {
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => {
      // カテゴリのkind移行（後方互換）
      const migrateCategories = (categories: Category[]): Category[] => {
        return categories.map(cat => {
          // 既にkindがあればそのまま返す
          if (cat.kind) return cat;
          
          // expenseカテゴリでkindがない場合、名前から推定
          if (cat.type === 'expense') {
            const fixedNames = ['電気', 'ガス', '水道', '家賃', 'スマホ'];
            const kind: CategoryKind = fixedNames.includes(cat.name) ? 'fixed' : 'variable';
            return { ...cat, kind, updatedAt: new Date().toISOString() };
          }
          
          return cat;
        });
      };
      
      // 未分類カテゴリの確認と追加
      const ensureUncategorizedCategory = (categories: Category[]): Category[] => {
        const hasUncategorized = categories.some(cat => cat.id === 'uncategorized');
        if (hasUncategorized) return categories;
        
        const uncategorized: Category = {
          id: 'uncategorized',
          name: '未分類',
          type: 'expense',
          kind: 'variable',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        return [...categories, uncategorized];
      };
      
      // 初期カテゴリの準備
      const initialCategories = ensureUncategorizedCategory(migrateCategories(DEFAULT_CATEGORIES));
      
      return {
        // 初期状態（明示的な型付け）
        transactions: [] as Transaction[],
        categories: initialCategories,
        budgetsByMonth: {} as Record<string, BudgetMonth>,
      
        // 取引の追加（未分類フォールバック対応）
        addTransaction: (transactionData) => {
          const now = new Date().toISOString();
          const newTransaction: Transaction = {
            ...transactionData,
            // categoryがfalsyの場合はuncategorizedをセット
            category: transactionData.category || 'uncategorized',
            id: generateId(),
            createdAt: now,
            updatedAt: now,
          };
          
          set((state) => ({
            transactions: [...state.transactions, newTransaction],
          }));
        },
      
        // 取引の更新
        updateTransaction: (id, updates) => {
          set((state) => ({
            transactions: state.transactions.map((transaction) =>
              transaction.id === id
                ? { ...transaction, ...updates, updatedAt: new Date().toISOString() }
                : transaction
            ),
          }));
        },
      
        // 取引の削除
        deleteTransaction: (id) => {
          set((state) => ({
            transactions: state.transactions.filter((transaction) => transaction.id !== id),
          }));
        },
      
        // カテゴリの追加
        addCategory: (categoryData) => {
          const now = new Date().toISOString();
          const newCategory: Category = {
            ...categoryData,
            id: generateId(),
            createdAt: now,
            updatedAt: now,
          };
          
          set((state) => ({
            categories: [...state.categories, newCategory],
          }));
          
          return newCategory;
        },
      
        // カテゴリの更新
        updateCategory: (id, updates) => {
          set((state) => ({
            categories: state.categories.map((category) =>
              category.id === id
                ? { ...category, ...updates, updatedAt: new Date().toISOString() }
                : category
            ),
          }));
        },
      
        // カテゴリの削除
        deleteCategory: (id) => {
          set((state) => ({
            categories: state.categories.filter((category) => category.id !== id),
          }));
        },
      
        // 予算管理関数
        getMonthKey: (year, month) => {
          return `${year}-${month.toString().padStart(2, '0')}`;
        },
      
        getOrCreateBudget: (monthKey) => {
          const { budgetsByMonth, getMonthKey } = get();
          
          // 既存予算があれば返す
          if (budgetsByMonth[monthKey]) {
            return budgetsByMonth[monthKey];
          }
          
          // 前月の予算をコピー
          const [year, month] = monthKey.split('-').map(Number);
          let prevMonth = month - 1;
          let prevYear = year;
          
          if (prevMonth < 1) {
            prevMonth = 12;
            prevYear = year - 1;
          }
          
          const prevMonthKey = getMonthKey(prevYear, prevMonth);
          const prevBudget = budgetsByMonth[prevMonthKey];
          
          const newBudget: BudgetMonth = {
            monthKey,
            incomePlan: prevBudget?.incomePlan || 0,
            fixedPlan: prevBudget?.fixedPlan || 0,
            savingsGoal: prevBudget?.savingsGoal || 0,
            discretionaryMode: prevBudget?.discretionaryMode || 'auto',
            discretionaryManual: prevBudget?.discretionaryManual,
            categoryBudgets: prevBudget?.categoryBudgets || {},
            updatedAt: new Date().toISOString(),
          };
          
          // 保存して返す
          set((state) => ({
            budgetsByMonth: {
              ...state.budgetsByMonth,
              [monthKey]: newBudget,
            },
          }));
          
          return newBudget;
        },
      
        updateBudget: (monthKey, patch) => {
          set((state) => ({
            budgetsByMonth: {
              ...state.budgetsByMonth,
              [monthKey]: {
                ...state.budgetsByMonth[monthKey],
                ...patch,
                updatedAt: new Date().toISOString(),
              },
            },
          }));
        },
      
        // 月次取引の取得
        getTransactionsByMonth: (year, month) => {
          const { transactions } = get();
          return transactions.filter((transaction) => {
            const transactionDate = new Date(transaction.date);
            return (
              transactionDate.getFullYear() === year &&
              transactionDate.getMonth() + 1 === month
            );
          });
        },
      
        // 月次サマリーの取得
        getMonthlySummary: (year, month) => {
          const monthTransactions = get().getTransactionsByMonth(year, month);
          
          const totalIncome = monthTransactions
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
          
          const totalExpense = monthTransactions
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
          
          return {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
          };
        },
      };
    },
    {
      name: 'kakeibo-storage',
      partialize: (state: TransactionState) => ({
        transactions: state.transactions,
        categories: state.categories,
        budgetsByMonth: state.budgetsByMonth,
      }),
    }
  )
);
