/**
 * ダッシュボードサマリーコンポーネント
 * 主要な統計情報を常に表示
 */

import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Calendar } from 'lucide-react';
import { useTransactionStore } from '@/stores/useTransactionStore';
import { formatCurrency } from '@/lib/utils';

interface DashboardSummaryProps {
  className?: string;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({ className = '' }) => {
  const { getMonthlySummary, getTransactionsByMonth } = useTransactionStore();
  
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  
  const currentSummary = getMonthlySummary(currentYear, currentMonth);
  const currentTransactions = getTransactionsByMonth(currentYear, currentMonth);
  
  // 先月のデータ
  const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const lastYear = currentMonth === 1 ? currentYear - 1 : currentYear;
  const lastSummary = getMonthlySummary(lastYear, lastMonth);
  
  // 前月比計算
  const incomeRatio = lastSummary.totalIncome > 0 
    ? ((currentSummary.totalIncome - lastSummary.totalIncome) / lastSummary.totalIncome * 100)
    : 0;
    
  const expenseRatio = lastSummary.totalExpense > 0
    ? ((currentSummary.totalExpense - lastSummary.totalExpense) / lastSummary.totalExpense * 100)
    : 0;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <Wallet className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold">ダッシュボード</h2>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {/* 今月の収支 */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-700">今月の収支</span>
            <Calendar className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-800">
            {formatCurrency(currentSummary.balance)}
          </div>
          <div className="text-sm font-medium text-blue-700 mt-1">
            {currentYear}年{currentMonth}月
          </div>
        </div>

        {/* 今月の収入 */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-green-700">今月の収入</span>
            <TrendingUp className="w-4 h-4 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-800">
            {formatCurrency(currentSummary.totalIncome)}
          </div>
          {lastSummary.totalIncome > 0 && (
            <div className={`text-xs mt-1 flex items-center gap-1 ${
              incomeRatio >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {incomeRatio >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              前月比{incomeRatio >= 0 ? '+' : ''}{incomeRatio.toFixed(1)}%
            </div>
          )}
        </div>

        {/* 今月の支出 */}
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-red-700">今月の支出</span>
            <TrendingDown className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-800">
            {formatCurrency(currentSummary.totalExpense)}
          </div>
          {lastSummary.totalExpense > 0 && (
            <div className={`text-xs mt-1 flex items-center gap-1 ${
              expenseRatio <= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {expenseRatio <= 0 ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
              前月比{expenseRatio >= 0 ? '+' : ''}{expenseRatio.toFixed(1)}%
            </div>
          )}
        </div>

        {/* 今月の取引数 */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-700">今月の取引</span>
            <Wallet className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-purple-800">
            {currentTransactions.length}
          </div>
          <div className="text-xs text-purple-600 mt-1">
            件
          </div>
        </div>
      </div>
    </div>
  );
};
