/**
 * 未分類取引整理モーダルコンポーネント
 * 未分類の取引をまとめてカテゴリ分類する
 */

import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { useTransactionStore } from '@/stores/useTransactionStore';

interface UncategorizedTriageModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: number;
  month: number;
}

export const UncategorizedTriageModal: React.FC<UncategorizedTriageModalProps> = ({
  isOpen,
  onClose,
  year,
  month
}) => {
  const { 
    getTransactionsByMonth, 
    updateTransaction, 
    categories 
  } = useTransactionStore();

  const [selectedCategories, setSelectedCategories] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  // 未分類取引を取得
  const monthTransactions = getTransactionsByMonth(year, month);
  const uncategorizedTransactions = monthTransactions.filter(
    t => t.category === 'uncategorized'
  );

  // 変動費カテゴリを優先的に表示
  const expenseCategories = categories
    .filter(cat => cat.type === 'expense')
    .sort((a, b) => {
      // 変動費を優先
      if (a.kind === 'variable' && b.kind !== 'variable') return -1;
      if (a.kind !== 'variable' && b.kind === 'variable') return 1;
      return a.name.localeCompare(b.name);
    });

  const handleCategoryChange = (transactionId: string, categoryId: string) => {
    setSelectedCategories(prev => ({
      ...prev,
      [transactionId]: categoryId
    }));
  };

  const handleBulkApply = async () => {
    setIsProcessing(true);
    
    try {
      // 選択されたカテゴリを一括適用
      const updates = Object.entries(selectedCategories);
      
      for (const [transactionId, categoryId] of updates) {
        updateTransaction(transactionId, { category: categoryId });
      }
      
      // 完了後にモーダルを閉じる
      onClose();
      setSelectedCategories({});
    } catch (error) {
      console.error('カテゴリ更新エラー:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectAllVariable = () => {
    const firstVariableCategory = expenseCategories.find(cat => cat.kind === 'variable');
    if (firstVariableCategory) {
      const newSelections: Record<string, string> = {};
      uncategorizedTransactions.forEach(t => {
        newSelections[t.id] = firstVariableCategory.id;
      });
      setSelectedCategories(newSelections);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">未分類取引の整理</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6">
          {uncategorizedTransactions.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <p className="text-gray-600">未分類の取引はありません</p>
            </div>
          ) : (
            <>
              {/* 説明と操作 */}
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  {year}年{month}月の未分類取引が{uncategorizedTransactions.length}件あります。
                  カテゴリを選択して一括で整理できます。
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleSelectAllVariable}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors text-sm"
                  >
                    すべて「食費」に設定
                  </button>
                  <button
                    onClick={() => setSelectedCategories({})}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm"
                  >
                  選択をクリア
                  </button>
                </div>
              </div>

              {/* 取引リスト */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {uncategorizedTransactions.map(transaction => (
                  <div key={transaction.id} className="flex items-center gap-4 p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{formatCurrency(transaction.amount)}</div>
                      <div className="text-sm text-gray-600">{transaction.date}</div>
                      {transaction.description && (
                        <div className="text-sm text-gray-500">{transaction.description}</div>
                      )}
                    </div>
                    
                    <select
                      value={selectedCategories[transaction.id] || ''}
                      onChange={(e) => handleCategoryChange(transaction.id, e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">カテゴリを選択</option>
                      {expenseCategories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                          {category.kind === 'variable' ? ' (変動費)' : ' (固定費)'}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* 統計情報 */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">未分類総額:</span>
                    <span className="ml-2 font-medium">
                      {formatCurrency(
                        uncategorizedTransactions.reduce((sum, t) => sum + t.amount, 0)
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">選択済み:</span>
                    <span className="ml-2 font-medium">
                      {Object.keys(selectedCategories).length} / {uncategorizedTransactions.length}件
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* フッター */}
        {uncategorizedTransactions.length > 0 && (
          <div className="flex justify-end gap-3 p-6 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              キャンセル
            </button>
            <button
              onClick={handleBulkApply}
              disabled={isProcessing || Object.keys(selectedCategories).length === 0}
              className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? '処理中...' : '一括適用'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// 簡易的な通貨フォーマット関数
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
