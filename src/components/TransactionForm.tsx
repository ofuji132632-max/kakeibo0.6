/**
 * 取引登録フォームコンポーネント
 * Phase 1の必須機能を実装
 */

import React, { useState, useEffect } from 'react';
import { Plus, Calendar, DollarSign, X } from 'lucide-react';
import { TransactionType, CategoryKind } from '@/types';
import { useTransactionStore } from '@/stores/useTransactionStore';
import { getToday, formatCurrency, cn } from '@/lib/utils';
import { TRANSACTION_TYPE_LABELS, UI_CONSTANTS } from '@/lib/constants';

interface TransactionFormProps {
  onClose?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onClose }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getToday());
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryKind, setNewCategoryKind] = useState<CategoryKind>('variable');
  
  const { addTransaction, addCategory, categories } = useTransactionStore();
  
  // タイプに応じたカテゴリをフィルタリング
  const filteredCategories = categories.filter(cat => cat.type === type);
  
  // Escキーで閉じる処理
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
        setShowCategoryInput(false); // カテゴリ入力も閉じる
      }
    };
    
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);
  
  // カテゴリ追加処理
  const handleAddCategory = () => {
    const trimmedName = newCategoryName.trim();
    
    // バリデーション
    if (!trimmedName) {
      setFormError('カテゴリ名を入力してください');
      return;
    }
    
    // 同じtype内での重複チェック
    const existingCategory = categories.find(
      cat => cat.type === type && cat.name === trimmedName
    );
    
    if (existingCategory) {
      setFormError('同じカテゴリが既に存在します');
      setCategory(existingCategory.id); // 既存カテゴリを選択
      setShowCategoryInput(false);
      setNewCategoryName('');
      setNewCategoryKind('variable');
      return;
    }
    
    // カテゴリを追加
    const newCategory = addCategory({
      name: trimmedName,
      type: type,
      kind: type === 'expense' ? newCategoryKind : undefined, // incomeはkind不要
    });
    
    // 追加したカテゴリを自動選択
    setCategory(newCategory.id);
    setShowCategoryInput(false);
    setNewCategoryName('');
    setNewCategoryKind('variable');
    setFormError(''); // エラーをクリア
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(''); // エラーをリセット
    
    // バリデーション
    const amountNum = parseInt(amount);
    if (!amount || amountNum < UI_CONSTANTS.MIN_AMOUNT || amountNum > UI_CONSTANTS.MAX_AMOUNT) {
      setFormError(`金額は${UI_CONSTANTS.MIN_AMOUNT}円から${UI_CONSTANTS.MAX_AMOUNT.toLocaleString()}円の間で入力してください`);
      return;
    }
    
    // categoryは必須にしない（未分類フォールバックあり）
    if (description && description.length > UI_CONSTANTS.MAX_DESCRIPTION_LENGTH) {
      setFormError(`摘要は${UI_CONSTANTS.MAX_DESCRIPTION_LENGTH}文字以内で入力してください`);
      return;
    }
    
    // 取引を追加（categoryが空でもstore側でuncategorizedに補完される）
    addTransaction({
      type,
      amount: amountNum,
      date,
      category: category || '', // 空文字を渡してstore側で補完
      description: description || undefined,
    });
    
    // フォームをリセット
    setAmount('');
    setDescription('');
    
    // 閉じるコールバックがあれば実行
    if (onClose) {
      onClose();
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 relative">
      {/* 右上の閉じるボタン */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          aria-label="閉じる"
          title="閉じる"
        >
          <X className="w-5 h-5" />
        </button>
      )}
      
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2 pr-8">
        <Plus className="w-5 h-5" />
        取引を登録
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 取引タイプ選択 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            種別
          </label>
          <div className="flex gap-2">
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "px-4 py-2 rounded-md font-medium transition-colors",
                  type === t
                    ? t === 'expense' 
                      ? 'bg-red-500 text-white'
                      : 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                )}
              >
                {TRANSACTION_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        
        {/* 金額入力 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <DollarSign className="w-4 h-4 inline mr-1" />
            金額
          </label>
          <input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            min={UI_CONSTANTS.MIN_AMOUNT}
            max={UI_CONSTANTS.MAX_AMOUNT}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          {amount && (
            <p className="text-sm text-gray-600 mt-1">
              {formatCurrency(parseInt(amount))}
            </p>
          )}
        </div>
        
        {/* 日付選択 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            日付
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
        {/* カテゴリ選択 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            カテゴリ
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">未分類（後で整理できます）</option>
            {filteredCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          
          {/* カテゴリ追加ボタン */}
          {!showCategoryInput ? (
            <button
              type="button"
              onClick={() => setShowCategoryInput(true)}
              className="mt-2 w-full px-3 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              + カテゴリを追加
            </button>
          ) : (
            <div className="mt-2 space-y-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="新しいカテゴリ名"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              {/* expenseカテゴリの場合のみkind選択 */}
              {type === 'expense' && (
                <div className="flex gap-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="categoryKind"
                      value="fixed"
                      checked={newCategoryKind === 'fixed'}
                      onChange={(e) => setNewCategoryKind(e.target.value as CategoryKind)}
                      className="mr-1"
                    />
                    固定費
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="categoryKind"
                      value="variable"
                      checked={newCategoryKind === 'variable'}
                      onChange={(e) => setNewCategoryKind(e.target.value as CategoryKind)}
                      className="mr-1"
                    />
                    変動費
                  </label>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors font-medium"
                >
                  追加
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryInput(false);
                    setNewCategoryName('');
                    setNewCategoryKind('variable');
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors font-medium"
                >
                  キャンセル
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* 摘要入力 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            摘要（任意）
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="メモや詳細"
            maxLength={UI_CONSTANTS.MAX_DESCRIPTION_LENGTH}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {description && (
            <p className="text-sm text-gray-600 mt-1">
              {description.length}/{UI_CONSTANTS.MAX_DESCRIPTION_LENGTH}
            </p>
          )}
        </div>
        
        {/* 送信ボタン */}
        <div className="flex gap-2 pt-4 border-t border-gray-200">
          <button
            type="submit"
            className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors font-medium"
          >
            登録
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors font-medium"
            >
              閉じる
            </button>
          )}
        </div>
        
        {/* エラー表示 */}
        {formError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{formError}</p>
          </div>
        )}
      </form>
    </div>
  );
};
