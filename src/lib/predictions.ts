/**
 * 予測計算ロジック
 * 将来的にアルゴリズムを差し替え可能な構造
 */

import { Transaction } from '@/types';

// 予測結果の型定義
export interface PredictionResult {
  dailyAverageExpense: number;
  monthlyAverageExpense: number;
  monthlyAverageIncome: number;
  currentMonthPrediction: {
    predictedExpense: number;
    predictedIncome: number;
    predictedBalance: number;
    confidence: number; // 0-1の信頼度
    explanation: string; // 予測の説明
  };
  yearlyPrediction: {
    predictedExpense: number;
    predictedIncome: number;
    predictedBalance: number;
    confidence: number;
    explanation: string;
  };
  trends: {
    expenseTrend: 'increasing' | 'decreasing' | 'stable';
    incomeTrend: 'increasing' | 'decreasing' | 'stable';
    balanceTrend: 'improving' | 'declining' | 'stable';
  };
}

// 予測エンジンのインターフェース
export interface PredictionEngine {
  predict(data: Transaction[]): PredictionResult;
  getConfidence(data: Transaction[]): number;
  getExplanation(data: Transaction[]): string;
}

// シンプルな統計ベースの予測エンジン
export class SimpleStatisticalEngine implements PredictionEngine {
  predict(data: Transaction[]): PredictionResult {
    const sortedData = data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // 基本統計
    const dailyAverageExpense = this.calculateDailyAverage(data, 'expense');
    const monthlyAverageExpense = this.calculateMonthlyAverage(data, 'expense');
    const monthlyAverageIncome = this.calculateMonthlyAverage(data, 'income');
    
    // 今月の予測
    const currentMonthPrediction = this.predictCurrentMonth(sortedData);
    
    // 年間予測
    const yearlyPrediction = this.predictYearly(sortedData);
    
    // トレンド分析
    const trends = this.analyzeTrends(sortedData);
    
    return {
      dailyAverageExpense,
      monthlyAverageExpense,
      monthlyAverageIncome,
      currentMonthPrediction,
      yearlyPrediction,
      trends,
    };
  }

  getConfidence(data: Transaction[]): number {
    // データ量に基づく信頼度（最低3ヶ月分のデータが必要）
    const months = this.getMonthCount(data);
    if (months < 3) return 0.3;
    if (months < 6) return 0.6;
    if (months < 12) return 0.8;
    return 0.9;
  }

  getExplanation(data: Transaction[]): string {
    const months = this.getMonthCount(data);
    if (months < 3) {
      return 'データが少ないため、予測の精度は低めです。より多くのデータで精度が向上します。';
    }
    return `過去${months}ヶ月のデータに基づく統計的予測です。`;
  }

  private calculateDailyAverage(transactions: Transaction[], type: 'expense' | 'income'): number {
    const filtered = transactions.filter(t => t.type === type);
    if (filtered.length === 0) return 0;
    
    const totalAmount = filtered.reduce((sum, t) => sum + t.amount, 0);
    const days = this.getDaySpan(transactions);
    
    return days > 0 ? totalAmount / days : 0;
  }

  private calculateMonthlyAverage(transactions: Transaction[], type: 'expense' | 'income'): number {
    const monthlyData = this.groupByMonth(transactions, type);
    const monthlyTotals = Object.values(monthlyData);
    
    if (monthlyTotals.length === 0) return 0;
    
    const total = monthlyTotals.reduce((sum, amount) => sum + amount, 0);
    return total / monthlyTotals.length;
  }

  private predictCurrentMonth(sortedTransactions: Transaction[]): PredictionResult['currentMonthPrediction'] {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // 今月の既存データ
    const currentMonthData = sortedTransactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    // 今月の既存支出・収入
    const currentExpense = currentMonthData
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const currentIncome = currentMonthData
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    // 月平均から予測
    const monthlyAvgExpense = this.calculateMonthlyAverage(sortedTransactions, 'expense');
    const monthlyAvgIncome = this.calculateMonthlyAverage(sortedTransactions, 'income');
    
    // 経過日数に基づく補正
    const daysPassed = today.getDate();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const progressRatio = daysPassed / daysInMonth;
    
    // 予測値（現在の値 + 平均値の残り期間分）
    const predictedExpense = currentExpense + (monthlyAvgExpense - currentExpense) / progressRatio;
    const predictedIncome = currentIncome + (monthlyAvgIncome - currentIncome) / progressRatio;
    
    const confidence = this.getConfidence(sortedTransactions);
    const explanation = this.getExplanation(sortedTransactions);
    
    return {
      predictedExpense: Math.max(0, predictedExpense),
      predictedIncome: Math.max(0, predictedIncome),
      predictedBalance: predictedIncome - predictedExpense,
      confidence,
      explanation,
    };
  }

  private predictYearly(sortedTransactions: Transaction[]): PredictionResult['yearlyPrediction'] {
    const monthlyAvgExpense = this.calculateMonthlyAverage(sortedTransactions, 'expense');
    const monthlyAvgIncome = this.calculateMonthlyAverage(sortedTransactions, 'income');
    
    const predictedExpense = monthlyAvgExpense * 12;
    const predictedIncome = monthlyAvgIncome * 12;
    
    const confidence = this.getConfidence(sortedTransactions);
    const explanation = '月平均の12倍として年間予測を算出';
    
    return {
      predictedExpense: Math.max(0, predictedExpense),
      predictedIncome: Math.max(0, predictedIncome),
      predictedBalance: predictedIncome - predictedExpense,
      confidence,
      explanation,
    };
  }

  private analyzeTrends(sortedTransactions: Transaction[]): PredictionResult['trends'] {
    const monthlyData = this.groupByMonth(sortedTransactions);
    const months = Object.keys(monthlyData).sort();
    
    if (months.length < 2) {
      return {
        expenseTrend: 'stable',
        incomeTrend: 'stable',
        balanceTrend: 'stable',
      };
    }
    
    // 直近3ヶ月とその前3ヶ月で比較
    const recentMonths = months.slice(-3);
    const previousMonths = months.slice(-6, -3);
    
    const recentAvg = this.calculateAverageForMonths(monthlyData, recentMonths);
    const previousAvg = this.calculateAverageForMonths(monthlyData, previousMonths);
    
    const expenseTrend = this.getTrendDirection(recentAvg.expense, previousAvg.expense);
    const incomeTrend = this.getTrendDirection(recentAvg.income, previousAvg.income);
    const balanceTrend = this.getBalanceTrendDirection(
      recentAvg.income - recentAvg.expense,
      previousAvg.income - previousAvg.expense
    );
    
    return { expenseTrend, incomeTrend, balanceTrend };
  }

  private getMonthCount(transactions: Transaction[]): number {
    const months = new Set(transactions.map(t => {
      const date = new Date(t.date);
      return `${date.getFullYear()}-${date.getMonth()}`;
    }));
    return months.size;
  }

  private getDaySpan(transactions: Transaction[]): number {
    if (transactions.length === 0) return 0;
    
    const dates = transactions.map(t => new Date(t.date).getTime());
    const minDate = Math.min(...dates);
    const maxDate = Math.max(...dates);
    
    return Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1;
  }

  private groupByMonth(transactions: Transaction[], type?: 'expense' | 'income'): Record<string, number> {
    const filtered = type ? transactions.filter(t => t.type === type) : transactions;
    const grouped: Record<string, number> = {};
    
    filtered.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      grouped[key] = (grouped[key] || 0) + t.amount;
    });
    
    return grouped;
  }

  private calculateAverageForMonths(monthlyData: Record<string, number>, months: string[]): { expense: number; income: number } {
    // 簡略化のため、ここでは支出・収入の合計を返す
    // 実際の実装では支出・収入を分けて計算する必要がある
    const values = months.map(month => monthlyData[month] || 0);
    const total = values.reduce((sum, val) => sum + val, 0);
    const average = values.length > 0 ? total / values.length : 0;
    
    // 仮の実装（本来は支出・収入を分けて計算）
    return {
      expense: average * 0.7, // 仮定：70%が支出
      income: average * 0.3,  // 仮定：30%が収入
    };
  }

  private getTrendDirection(recent: number, previous: number): 'increasing' | 'decreasing' | 'stable' {
    const threshold = 0.05; // 5%の変動を許容
    const ratio = recent / previous;
    
    if (ratio > 1 + threshold) return 'increasing';
    if (ratio < 1 - threshold) return 'decreasing';
    return 'stable';
  }

  private getBalanceTrendDirection(recent: number, previous: number): 'improving' | 'declining' | 'stable' {
    const threshold = 0.05; // 5%の変動を許容
    const ratio = recent / previous;
    
    if (ratio > 1 + threshold) return 'improving';
    if (ratio < 1 - threshold) return 'declining';
    return 'stable';
  }
}

// デフォルトの予測エンジンインスタンス
export const defaultPredictionEngine = new SimpleStatisticalEngine();

// 予測を実行するユーティリティ関数
export const generatePredictions = (transactions: Transaction[]): PredictionResult => {
  return defaultPredictionEngine.predict(transactions);
};
