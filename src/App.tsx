/**
 * メインアプリケーションコンポーネント
 * Phase 1の基本的な機能を統合
 */

import { useState } from 'react';
import { Plus, Wallet } from 'lucide-react';
import { Transaction } from '@/types';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { MonthSelector } from '@/components/MonthSelector';
import { DashboardSummary } from '@/components/DashboardSummary';
import { PredictionDashboard } from '@/components/PredictionDashboard';
import { BudgetDashboard } from '@/components/BudgetDashboard';
import { TabNavigation, TabType } from '@/components/TabNavigation';
import { LayoutToggle } from '@/components/LayoutToggle';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

function App() {
  const [currentYear, setCurrentYear] = useState(() => {
    const today = new Date();
    return today.getFullYear();
  });
  
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return today.getMonth() + 1; // JavaScriptの月は0-11なので+1
  });

  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('transactions');
  
  const { isDesktop } = useResponsiveLayout();

  const handleMonthChange = (year: number, month: number) => {
    setCurrentYear(year);
    setCurrentMonth(month);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    // 編集機能は将来実装
    console.log('Edit transaction:', transaction);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">家計簿</h1>
            </div>
            <div className="flex items-center gap-3">
              <LayoutToggle />
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                取引を登録
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ${
        isDesktop ? 'grid grid-cols-12 gap-4 lg:gap-6' : ''
      }`}>
        {/* PC表示の場合：上部にダッシュボードを横並びで配置 */}
        {isDesktop && (
          <div className="col-span-12 mb-6">
            <DashboardSummary />
          </div>
        )}
        
        {/* メインコンテンツエリア */}
        <div className={`${
          isDesktop ? 'col-span-8' : ''
        } space-y-4 lg:space-y-6`}>
          {/* モバイル表示の場合のダッシュボード */}
          {!isDesktop && <DashboardSummary />}
          
          {/* タブナビゲーション */}
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          
          {/* タブコンテンツ */}
          {activeTab === 'transactions' && (
            <>
              {/* 月選択 */}
              <MonthSelector
                year={currentYear}
                month={currentMonth}
                onChange={handleMonthChange}
              />

              {/* 取引一覧 */}
              <TransactionList
                year={currentYear}
                month={currentMonth}
                onEditTransaction={handleEditTransaction}
              />
            </>
          )}

          {activeTab === 'budget' && (
            <>
              {/* 月選択 */}
              <MonthSelector
                year={currentYear}
                month={currentMonth}
                onChange={handleMonthChange}
              />

              {/* 予算ダッシュボード */}
              <BudgetDashboard
                year={currentYear}
                month={currentMonth}
              />
            </>
          )}

          {activeTab === 'predictions' && (
            <PredictionDashboard />
          )}
        </div>
        
        {/* PC表示の場合：右側サイドバー（将来用） */}
        {isDesktop && (
          <div className="col-span-4">
            {/* 今後の機能追加用スペース */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-700">クイック操作</h3>
              <div className="space-y-3">
                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                  <span className="text-sm text-gray-700">月次レポート</span>
                </button>
                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                  <span className="text-sm text-gray-700">カテゴリ管理</span>
                </button>
                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                  <span className="text-sm text-gray-700">データエクスポート</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 取引フォームモーダル */}
      {showForm && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            // 背景クリックで閉じる
            if (e.target === e.currentTarget) {
              handleCloseForm();
            }
          }}
        >
          <div 
            className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <TransactionForm onClose={handleCloseForm} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
