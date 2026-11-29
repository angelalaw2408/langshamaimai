import React from 'react';
import { ShoppingBag, Settings2, Sparkles, MessageSquare, Edit3, Check } from 'lucide-react';
import { StoreConfig } from '../types';
import { EditableText } from './EditableText';

interface HeaderProps {
  storeConfig: StoreConfig;
  cartCount: number;
  activeStep: 1 | 2 | 3;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onStepChange: (step: 1 | 2 | 3) => void;
  onOpenMerchantSettings: () => void;
  onOpenCartDrawer: () => void;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  storeConfig,
  cartCount,
  activeStep,
  isEditMode,
  onToggleEditMode,
  onStepChange,
  onOpenMerchantSettings,
  onOpenCartDrawer,
  onUpdateStoreConfig,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-stone-900/95 backdrop-blur-md border-b border-stone-800 text-stone-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: 品牌与标语 */}
        <div className="flex items-center gap-2.5 min-w-0">
          <EditableText
            value={storeConfig.storeName}
            onSave={(val) => onUpdateStoreConfig?.({ storeName: val })}
            isEditMode={isEditMode}
            className="text-left font-display font-bold text-base sm:text-lg tracking-tight text-white hover:text-emerald-400 transition-colors truncate max-w-[200px] sm:max-w-xs cursor-pointer"
            titleTip="点击修改店铺主标题"
          />
          {storeConfig.headerBadgeText && (
            <span className="hidden sm:inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <EditableText
                value={storeConfig.headerBadgeText}
                onSave={(val) => onUpdateStoreConfig?.({ headerBadgeText: val })}
                isEditMode={isEditMode}
                className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded cursor-pointer"
                titleTip="点击修改顶部徽标标题"
              />
            </span>
          )}
        </div>

        {/* Zone 2: 导航步骤 */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-stone-300">
          <button
            onClick={() => onStepChange(1)}
            className={`transition-colors hover:text-white cursor-pointer ${
              activeStep === 1 ? 'text-white border-b-2 border-emerald-500 pb-0.5 font-bold' : 'text-stone-400'
            }`}
          >
            <EditableText
              value={storeConfig.step1NavLabel}
              onSave={(val) => onUpdateStoreConfig?.({ step1NavLabel: val })}
              isEditMode={isEditMode}
              titleTip="点击修改步骤1导航标题"
            />
          </button>
          <button
            onClick={() => onStepChange(2)}
            className={`transition-colors hover:text-white cursor-pointer ${
              activeStep === 2 ? 'text-white border-b-2 border-emerald-500 pb-0.5 font-bold' : 'text-stone-400'
            }`}
          >
            <EditableText
              value={storeConfig.step2NavLabel}
              onSave={(val) => onUpdateStoreConfig?.({ step2NavLabel: val })}
              isEditMode={isEditMode}
              titleTip="点击修改步骤2导航标题"
            />
          </button>
          <button
            onClick={() => onStepChange(3)}
            className={`transition-colors hover:text-white flex items-center gap-1 cursor-pointer ${
              activeStep === 3 ? 'text-white border-b-2 border-emerald-500 pb-0.5 font-bold' : 'text-stone-400'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <EditableText
              value={storeConfig.step3NavLabel}
              onSave={(val) => onUpdateStoreConfig?.({ step3NavLabel: val })}
              isEditMode={isEditMode}
              titleTip="点击修改步骤3导航标题"
            />
          </button>
        </nav>

        {/* Zone 3: 动作栏与随时编辑开关 */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* 全站即时可编辑模式开关 */}
          <button
            onClick={onToggleEditMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer border ${
              isEditMode
                ? 'bg-amber-400 text-stone-950 border-amber-300 shadow-xs ring-2 ring-amber-400/30 animate-pulse'
                : 'bg-stone-800/80 text-stone-300 border-stone-700 hover:bg-stone-700 hover:text-white'
            }`}
            title="开启后前台所有文案、分类、商品均有显眼的快速修改按钮"
          >
            {isEditMode ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Edit3 className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden sm:inline">{isEditMode ? '编辑模式: 已开启' : '全站快捷编辑'}</span>
          </button>

          {/* 全要素控制中心 */}
          <button
            onClick={onOpenMerchantSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-200 bg-stone-800 hover:bg-stone-700 hover:text-white rounded-lg transition-colors border border-stone-700 cursor-pointer"
            title="修改商品、分类、文案与微信收款"
          >
            <Settings2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">漏斗控制中心</span>
          </button>

          {/* 购物车 */}
          <button
            onClick={onOpenCartDrawer}
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors shadow-sm active:scale-95 cursor-pointer"
            aria-label="查看已选商品清单"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-stone-950" />
            <span className="tabular-nums">{cartCount}</span>
            <span className="hidden sm:inline">已选</span>
          </button>
        </div>
      </div>
    </header>
  );
};
