/**
 * 予算ダッシュボードコンポーネント
 * 自由費のPlan/Actual/達成率とカテゴリ別予算管理
 */

import React, { useState, useEffect } from 'react';
import { PieChart, TrendingUp, TrendingDown, Target, DollarSign } from 'lucide-react';
import { useTransactionStore } from '@/stores/useTransactionStore';
import { formatCurrency } from '@/lib/utils';

interface BudgetDashboardProps {
  year: number;
  month: number;
}

export const BudgetDashboard: React.FC<BudgetDashboardProps> = ({ year, month }) => {
  const { 
    getMonthKey, 
    getOrCreateBudget, 
    updateBudget, 
    getTransactionsByMonth, 
    categories 
  } = useTransactionStore();

  const [budget, setBudget] = useState(getOrCreateBudget(getMonthKey(year, month)));
  const [categoryBudgets, setCategoryBudgets] = useState(budget.categoryBudgets);

  // 月が変更されたら予算データを再取得
  useEffect(() => {
    const newBudget = getOrCreateBudget(getMonthKey(year, month));
    setBudget(newBudget);
    setCategoryBudgets(newBudget.categoryBudgets);
  }, [year, month, getMonthKey, getOrCreateBudget]);

  // 自由費Plan計算
  const discretionaryPlan = budget.discretionaryMode === 'auto'
    ? Math.max(0, budget.incomePlan - budget.fixedPlan - budget.savingsGoal)
    : budget.discretionaryManual || 0;

  // 自由費Actual計算（重要：expenseかつkind='variable'のみ）
  const monthTransactions = getTransactionsByMonth(year, month);
  const variableCategories = categories.filter(cat => cat.type === 'expense' && cat.kind === 'variable');
  
  const discretionaryActual = monthTransactions
    .filter(t => t.type === 'expense')
    .filter(t => variableCategories.some(cat => cat.id === t.category))
    .reduce((sum, t) => sum + t.amount, 0);

  // 自由費達成率計算
  const discretionaryAchievementRate = discretionaryPlan > 0 
    ? (discretionaryActual / discretionaryPlan) * 100 
    : 0;

  const discretionaryRemaining = discretionaryPlan - discretionaryActual;
  const discretionaryStatus = discretionaryRemaining >= 0 ? 'safe' : 'over';

  // カテゴリ別実績計算
  const categoryActuals: Record<string, number> = {};
  monthTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      categoryActuals[t.category] = (categoryActuals[t.category] || 0) + t.amount;
    });

  // カテゴリ予算更新ハンドラ
  const handleCategoryBudgetChange = (categoryId: string, value: string) => {
    const numValue = parseInt(value) || 0;
    const newCategoryBudgets = { ...categoryBudgets, [categoryId]: numValue };
    setCategoryBudgets(newCategoryBudgets);
    
    updateBudget(budget.monthKey, {
      categoryBudgets: newCategoryBudgets
    });
  };

  // 予算基本項目更新ハンドラ
  const handleBudgetUpdate = (field: keyof typeof budget, value: string | number) => {
    const numValue = typeof value === 'string' ? parseInt(value) || 0 : value;
    updateBudget(budget.monthKey, { [field]: numValue });
    setBudget({ ...budget, [field]: numValue });
  };

  return (
    <div className="space-y-6">
      {/* 予算基本設定 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-blue-600" />
          {year}年{month}月 予算設定
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              収入計画
            </label>
            <input
              type="number"
              value={budget.incomePlan}
              onChange={(e) => handleBudgetUpdate('incomePlan', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              固定費計画
            </label>
            <input
              type="number"
              value={budget.fixedPlan}
              onChange={(e) => handleBudgetUpdate('fixedPlan', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              貯蓄目標
            </label>
            <input
              type="number"
              value={budget.savingsGoal}
              onChange={(e) => handleBudgetUpdate('savingsGoal', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            自由費設定
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="discretionaryMode"
                value="auto"
                checked={budget.discretionaryMode === 'auto'}
                onChange={() => handleBudgetUpdate('discretionaryMode', 'auto')}
                className="mr-2"
              />
              自動算出（収入-固定費-貯蓄）
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="discretionaryMode"
                value="manual"
                checked={budget.discretionaryMode === 'manual'}
                onChange={() => handleBudgetUpdate('discretionaryMode', 'manual')}
                className="mr-2"
              />
              手動設定
            </label>
          </div>
          
          {budget.discretionaryMode === 'manual' && (
            <input
              type="number"
              value={budget.discretionaryManual || 0}
              onChange={(e) => handleBudgetUpdate('discretionaryManual', e.target.value)}
              placeholder="手動設定額"
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>
      </div>

      {/* 自由費サマリー */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-green-600" />
          自由費サマリー
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-blue-600 mb-1">計画</div>
            <div className="text-2xl font-bold text-blue-800">
              {formatCurrency(discretionaryPlan)}
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-sm text-orange-600 mb-1">実績</div>
            <div className="text-2xl font-bold text-orange-800">
              {formatCurrency(discretionaryActual)}
            </div>
          </div>
          
          <div className={`p-4 rounded-lg ${
            discretionaryStatus === 'safe' ? 'bg-green-50' : 'bg-red-50'
          }`}>
            <div className={`text-sm mb-1 ${
              discretionaryStatus === 'safe' ? 'text-green-600' : 'text-red-600'
            }`}>
              残額
            </div>
            <div className={`text-2xl font-bold ${
              discretionaryStatus === 'safe' ? 'text-green-800' : 'text-red-800'
            }`}>
              {formatCurrency(Math.abs(discretionaryRemaining))}
              {discretionaryStatus === 'over' && '超過'}
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm text-purple-600 mb-1">達成率</div>
            <div className="text-2xl font-bold text-purple-800">
              {discretionaryAchievementRate.toFixed(1)}%
            </div>
            <div className="flex items-center mt-1">
              {discretionaryAchievementRate <= 100 ? (
                <TrendingDown className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingUp className="w-4 h-4 text-red-500" />
              )}
            </div>
          </div>
        </div>

        {/* 進捗バー */}
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className={`h-4 rounded-full transition-all duration-300 ${
                discretionaryAchievementRate <= 100 
                  ? 'bg-green-500' 
                  : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(discretionaryAchievementRate, 100)}%` }}
            />
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {discretionaryAchievementRate <= 100 
              ? '予算内で推移中' 
              : '予算を超過しています'
            }
          </div>
        </div>
      </div>

      {/* カテゴリ別予算 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-indigo-600" />
          カテゴリ別予算
        </h3>
        
        <div className="space-y-3">
          {categories
            .filter(cat => cat.type === 'expense')
            .map(category => {
              const budgetAmount = categoryBudgets[category.id] || 0;
              const actualAmount = categoryActuals[category.id] || 0;
              const remaining = budgetAmount - actualAmount;
              const achievementRate = budgetAmount > 0 ? (actualAmount / budgetAmount) * 100 : 0;
              const isVariable = category.kind === 'variable';

              return (
                <div key={category.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{category.name}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        category.kind === 'fixed' 
                          ? 'bg-gray-100 text-gray-600' 
                          : 'bg-blue-100 text-blue-600'
                      }`}>
                        {category.kind === 'fixed' ? '固定費' : '変動費'}
                      </span>
                    </div>
                    
                    {isVariable && (
                      <input
                        type="number"
                        value={budgetAmount}
                        onChange={(e) => handleCategoryBudgetChange(category.id, e.target.value)}
                        placeholder="予算額"
                        className="w-32 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">予算:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(budgetAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">実績:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(actualAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">残額:</span>
                      <span className={`ml-2 font-medium ${
                        remaining >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(Math.abs(remaining))}
                        {remaining < 0 && '超過'}
                      </span>
                    </div>
                  </div>
                  
                  {isVariable && budgetAmount > 0 && (
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            achievementRate <= 100 ? 'bg-green-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(achievementRate, 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        達成率: {achievementRate.toFixed(1)}%
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
