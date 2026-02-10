/**
 * 月選択コンポーネント
 * 月単位での表示切り替え機能
 */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthSelectorProps {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({
  year,
  month,
  onChange,
}) => {
  const goToPreviousMonth = () => {
    if (month === 1) {
      onChange(year - 1, 12);
    } else {
      onChange(year, month - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      onChange(year + 1, 1);
    } else {
      onChange(year, month + 1);
    }
  };

  const goToCurrentMonth = () => {
    const now = new Date();
    onChange(now.getFullYear(), now.getMonth() + 1);
  };

  return (
    <div className="flex items-center justify-center gap-4 mb-6">
      <button
        onClick={goToPreviousMonth}
        className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        title="前月"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      
      <div className="text-center">
        <h2 className="text-2xl font-bold">
          {year}年{month}月
        </h2>
        <button
          onClick={goToCurrentMonth}
          className="text-sm text-blue-600 hover:text-blue-800 mt-1"
        >
          今月
        </button>
      </div>
      
      <button
        onClick={goToNextMonth}
        className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        title="次月"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
