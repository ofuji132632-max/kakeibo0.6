/**
 * 取引一覧表示コンポーネント
 * 月単位での表示と合計表示機能
 */

import React, { useState } from 'react';
import { Calendar, Edit2, Trash2, AlertCircle } from 'lucide-react';
import { useTransactionStore } from '@/stores/useTransactionStore';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { UncategorizedTriageModal } from './UncategorizedTriageModal';
import { TRANSACTION_TYPE_LABELS } from '@/lib/constants';
import { Transaction } from '@/types';

interface TransactionListProps {
  year: number;
  month: number;
  onEditTransaction?: (transaction: Transaction) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  year,
  month,
  onEditTransaction
}) => {
  const { 
    getTransactionsByMonth, 
    getMonthlySummary, 
    deleteTransaction, 
    categories 
  } = useTransactionStore();
  
  const [showTriageModal, setShowTriageModal] = useState(false);

  const transactions = getTransactionsByMonth(year, month);
  const summary = getMonthlySummary(year, month);
  
  // 未分類取引の件数を計算
  const uncategorizedCount = transactions.filter(t => t.category === 'uncategorized').length;
  
  // カテゴリ名を取得
  const getCategoryName = (categoryId: string): string => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || '未分類';
  };

  // 日付でソート（新しい順）
  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleDelete = (id: string) => {
    if (confirm('本当に削除しますか？')) {
      deleteTransaction(id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {year}年{month}月の取引一覧
        </h2>
        
        {/* 未分類アラートと整理ボタン */}
        {uncategorizedCount > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-700">
                未分類 {uncategorizedCount}件
              </span>
            </div>
            <button
              onClick={() => setShowTriageModal(true)}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              整理する
            </button>
          </div>
        )}
      </div>

      {/* 月次サマリー */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-green-600 font-medium">収入</p>
          <p className="text-2xl font-bold text-green-700">
            {formatCurrency(summary.totalIncome)}
          </p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <p className="text-sm text-red-600 font-medium">支出</p>
          <p className="text-2xl font-bold text-red-700">
            {formatCurrency(summary.totalExpense)}
          </p>
        </div>
        <div className={`p-4 rounded-lg ${
          summary.balance >= 0 ? "bg-blue-50" : "bg-orange-50"
        }`}>
          <p className={`text-sm font-medium ${
            summary.balance >= 0 ? "text-blue-600" : "text-orange-600"
          }`}>
            収支
          </p>
          <p className={`text-2xl font-bold ${
            summary.balance >= 0 ? "text-blue-700" : "text-orange-700"
          }`}>
            {formatCurrency(summary.balance)}
          </p>
        </div>
      </div>

      {/* 取引リスト */}
      {sortedTransactions.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>取引データがありません</p>
          <p className="text-sm mt-2">最初の取引を登録してみましょう</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className={cn(
                "flex items-center justify-between p-4 rounded-lg border",
                transaction.type === 'income' 
                  ? "bg-green-50 border-green-200" 
                  : "bg-red-50 border-red-200"
              )}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn(
                    "text-xs font-medium px-2 py-1 rounded",
                    transaction.type === 'income'
                      ? "bg-green-200 text-green-800"
                      : "bg-red-200 text-red-800"
                  )}>
                    {TRANSACTION_TYPE_LABELS[transaction.type]}
                  </span>
                  <span className="text-sm text-gray-800 font-medium">
                    {formatDate(transaction.date)}
                  </span>
                  <span className="text-sm text-gray-800 font-medium">
                    {getCategoryName(transaction.category)}
                  </span>
                </div>
                {transaction.description && (
                  <p className="text-sm text-gray-700">{transaction.description}</p>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className={cn(
                    "font-bold text-lg",
                    transaction.type === 'income' ? "text-green-700" : "text-red-700"
                  )}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
                
                <div className="flex gap-1">
                  {onEditTransaction && (
                    <button
                      onClick={() => onEditTransaction(transaction)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-md transition-colors"
                      title="編集"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(transaction.id)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                    title="削除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* 未分類整理モーダル */}
      <UncategorizedTriageModal
        isOpen={showTriageModal}
        onClose={() => setShowTriageModal(false)}
        year={year}
        month={month}
      />
    </div>
  );
};
