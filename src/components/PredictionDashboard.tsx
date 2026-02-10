/**
 * 予測ダッシュボードコンポーネント
 * 平均・予測画面のメイン実装
 */

import React from 'react';
import { TrendingUp, TrendingDown, BarChart3, Brain, AlertCircle, Target } from 'lucide-react';
import { useTransactionStore } from '@/stores/useTransactionStore';
import { generatePredictions, PredictionResult } from '@/lib/predictions';
import { formatCurrency } from '@/lib/utils';

interface PredictionDashboardProps {
  className?: string;
}

export const PredictionDashboard: React.FC<PredictionDashboardProps> = ({ className = '' }) => {
  const { transactions } = useTransactionStore();
  
  // 予測データを生成
  const predictionData: PredictionResult = generatePredictions(transactions);
  
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'decreasing':
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing':
      case 'improving':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'decreasing':
      case 'declining':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return '高';
    if (confidence >= 0.6) return '中';
    return '低';
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-center gap-2 mb-6">
        <Brain className="w-5 h-5 text-purple-600" />
        <h2 className="text-xl font-bold">予測・統計分析</h2>
        <div className={`ml-auto px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(predictionData.currentMonthPrediction.confidence)}`}>
          信頼度: {getConfidenceText(predictionData.currentMonthPrediction.confidence)}
        </div>
      </div>

      {/* 平均値セクション */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          平均値統計
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-sm text-blue-600 font-medium mb-1">日次平均支出</div>
            <div className="text-2xl font-bold text-blue-800">
              {formatCurrency(predictionData.dailyAverageExpense)}
            </div>
            <div className="text-xs text-blue-600 mt-1">1日あたりの平均支出額</div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-sm text-green-600 font-medium mb-1">月次平均支出</div>
            <div className="text-2xl font-bold text-green-800">
              {formatCurrency(predictionData.monthlyAverageExpense)}
            </div>
            <div className="text-xs text-green-600 mt-1">1ヶ月あたりの平均支出額</div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="text-sm text-purple-600 font-medium mb-1">月次平均収入</div>
            <div className="text-2xl font-bold text-purple-800">
              {formatCurrency(predictionData.monthlyAverageIncome)}
            </div>
            <div className="text-xs text-purple-600 mt-1">1ヶ月あたりの平均収入額</div>
          </div>
        </div>
      </div>

      {/* 今月予測セクション */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-orange-600" />
          今月の予測
        </h3>
        <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg border border-orange-200 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-orange-600 font-medium mb-1">予測支出</div>
              <div className="text-xl font-bold text-orange-800">
                {formatCurrency(predictionData.currentMonthPrediction.predictedExpense)}
              </div>
            </div>
            <div>
              <div className="text-sm text-green-600 font-medium mb-1">予測収入</div>
              <div className="text-xl font-bold text-green-800">
                {formatCurrency(predictionData.currentMonthPrediction.predictedIncome)}
              </div>
            </div>
            <div>
              <div className="text-sm text-blue-600 font-medium mb-1">予測収支</div>
              <div className={`text-xl font-bold ${
                predictionData.currentMonthPrediction.predictedBalance >= 0 
                  ? 'text-blue-800' 
                  : 'text-red-800'
              }`}>
                {formatCurrency(predictionData.currentMonthPrediction.predictedBalance)}
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-orange-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-orange-700">
                {predictionData.currentMonthPrediction.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 年間予測セクション */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          年間予測
        </h3>
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-indigo-600 font-medium mb-1">年間予測支出</div>
              <div className="text-xl font-bold text-indigo-800">
                {formatCurrency(predictionData.yearlyPrediction.predictedExpense)}
              </div>
            </div>
            <div>
              <div className="text-sm text-green-600 font-medium mb-1">年間予測収入</div>
              <div className="text-xl font-bold text-green-800">
                {formatCurrency(predictionData.yearlyPrediction.predictedIncome)}
              </div>
            </div>
            <div>
              <div className="text-sm text-blue-600 font-medium mb-1">年間予測収支</div>
              <div className={`text-xl font-bold ${
                predictionData.yearlyPrediction.predictedBalance >= 0 
                  ? 'text-blue-800' 
                  : 'text-red-800'
              }`}>
                {formatCurrency(predictionData.yearlyPrediction.predictedBalance)}
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-indigo-200">
            <p className="text-sm text-indigo-700">
              {predictionData.yearlyPrediction.explanation}
            </p>
          </div>
        </div>
      </div>

      {/* トレンド分析セクション */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-teal-600" />
          トレンド分析
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border flex items-center gap-3 ${getTrendColor(predictionData.trends.expenseTrend)}`}>
            {getTrendIcon(predictionData.trends.expenseTrend)}
            <div>
              <div className="text-sm font-medium">支出トレンド</div>
              <div className="text-xs opacity-75">
                {predictionData.trends.expenseTrend === 'increasing' && '増加傾向'}
                {predictionData.trends.expenseTrend === 'decreasing' && '減少傾向'}
                {predictionData.trends.expenseTrend === 'stable' && '安定'}
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg border flex items-center gap-3 ${getTrendColor(predictionData.trends.incomeTrend)}`}>
            {getTrendIcon(predictionData.trends.incomeTrend)}
            <div>
              <div className="text-sm font-medium">収入トレンド</div>
              <div className="text-xs opacity-75">
                {predictionData.trends.incomeTrend === 'increasing' && '増加傾向'}
                {predictionData.trends.incomeTrend === 'decreasing' && '減少傾向'}
                {predictionData.trends.incomeTrend === 'stable' && '安定'}
              </div>
            </div>
          </div>
          
          <div className={`p-4 rounded-lg border flex items-center gap-3 ${getTrendColor(predictionData.trends.balanceTrend)}`}>
            {getTrendIcon(predictionData.trends.balanceTrend)}
            <div>
              <div className="text-sm font-medium">収支トレンド</div>
              <div className="text-xs opacity-75">
                {predictionData.trends.balanceTrend === 'improving' && '改善傾向'}
                {predictionData.trends.balanceTrend === 'declining' && '悪化傾向'}
                {predictionData.trends.balanceTrend === 'stable' && '安定'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* データに関する注意事項 */}
      {transactions.length < 10 && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-yellow-800 font-medium mb-1">データが少ないです</p>
              <p className="text-xs text-yellow-700">
                現在{transactions.length}件の取引データがあります。より正確な予測のためには、
                最低3ヶ月分のデータ（約30件以上）が必要です。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
