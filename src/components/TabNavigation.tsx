/**
 * タブナビゲーションコンポーネント
 * 取引一覧と予測ダッシュボードの切り替え
 */

import React from 'react';
import { ListTodo, Brain, PieChart } from 'lucide-react';

export type TabType = 'transactions' | 'predictions' | 'budget';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    {
      id: 'transactions' as TabType,
      label: '取引一覧',
      icon: <ListTodo className="w-4 h-4" />,
      description: '日々の取引を管理',
    },
    {
      id: 'budget' as TabType,
      label: '予算',
      icon: <PieChart className="w-4 h-4" />,
      description: '自由費とカテゴリ予算の管理',
    },
    {
      id: 'predictions' as TabType,
      label: '予測・分析',
      icon: <Brain className="w-4 h-4" />,
      description: '統計と将来予測',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-1 mb-6">
      <div className="flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab.icon}
            <div className="text-left">
              <div className="font-medium text-sm">{tab.label}</div>
              <div className={`text-xs ${
                activeTab === tab.id ? 'text-blue-100' : 'text-gray-500'
              }`}>
                {tab.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
