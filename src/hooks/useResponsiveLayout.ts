/**
 * レスポンシブレイアウト管理フック
 * PC表示/モバイル表示の切り替えと画面幅検知
 */

import { useState, useEffect } from 'react';

export type LayoutMode = 'mobile' | 'desktop' | 'auto';

export const useResponsiveLayout = () => {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('auto');
  const [isDesktop, setIsDesktop] = useState(false);

  // ブレークポイント（1024px以上をデスクトップとする）
  const DESKTOP_BREAKPOINT = 1024;

  useEffect(() => {
    const updateLayout = () => {
      const width = window.innerWidth;
      const shouldBeDesktop = width >= DESKTOP_BREAKPOINT;
      
      // autoモードの場合は画面幅で自動判定
      if (layoutMode === 'auto') {
        setIsDesktop(shouldBeDesktop);
      } else {
        // 手動モードの場合は設定を維持
        setIsDesktop(layoutMode === 'desktop');
      }
    };

    // 初期判定
    updateLayout();

    // リサイズイベントリスナー
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, [layoutMode]);

  const toggleLayoutMode = () => {
    setLayoutMode(prev => {
      if (prev === 'auto') return 'desktop';
      if (prev === 'desktop') return 'mobile';
      return 'auto';
    });
  };

  return {
    isDesktop,
    layoutMode,
    toggleLayoutMode,
    setLayoutMode,
  };
};
