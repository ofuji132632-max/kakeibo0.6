/**
 * レイアウト切り替えトグルコンポーネント
 * PC表示/モバイル表示/自動の切り替え
 */

import React from 'react';
import { Monitor, Smartphone, RotateCcw } from 'lucide-react';
import { useResponsiveLayout, LayoutMode } from '@/hooks/useResponsiveLayout';

export const LayoutToggle: React.FC = () => {
  const { layoutMode, toggleLayoutMode } = useResponsiveLayout();

  const getModeIcon = (mode: LayoutMode) => {
    switch (mode) {
      case 'desktop':
        return <Monitor className="w-4 h-4" />;
      case 'mobile':
        return <Smartphone className="w-4 h-4" />;
      case 'auto':
      default:
        return <RotateCcw className="w-4 h-4" />;
    }
  };

  const getModeText = (mode: LayoutMode) => {
    switch (mode) {
      case 'desktop':
        return 'PC表示';
      case 'mobile':
        return 'モバイル表示';
      case 'auto':
      default:
        return '自動';
    }
  };

  const getModeColor = (mode: LayoutMode) => {
    switch (mode) {
      case 'desktop':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'mobile':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'auto':
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <button
      onClick={toggleLayoutMode}
      className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-colors hover:opacity-80 ${getModeColor(layoutMode)}`}
      title={`現在: ${getModeText(layoutMode)} (クリックで切り替え)`}
    >
      {getModeIcon(layoutMode)}
      <span className="text-sm font-medium">{getModeText(layoutMode)}</span>
    </button>
  );
};
