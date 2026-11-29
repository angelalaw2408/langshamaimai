import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem, StoreConfig } from '../types';
import { formatCurrency, calculateOrderTotals } from '../utils/orderMessaging';
import { EditableText } from './EditableText';

interface CartSummaryBarProps {
  cart: CartItem[];
  storeConfig: StoreConfig;
  onOpenCartDrawer: () => void;
  onProceedToDelivery: () => void;
  onDirectToSummary?: () => void;
  isEditMode?: boolean;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const CartSummaryBar: React.FC<CartSummaryBarProps> = ({
  cart,
  storeConfig,
  onOpenCartDrawer,
  onProceedToDelivery,
  onDirectToSummary,
  isEditMode = false,
  onUpdateStoreConfig,
}) => {
  if (cart.length === 0) return null;

  const { subtotal, totalItemsCount } = calculateOrderTotals(cart);

  return (
    <div className="fixed bottom-0 inset-x-0 z-20 bg-stone-900/95 text-white backdrop-blur-md border-t border-stone-800 shadow-xl py-2.5 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {/* 左侧：清单与总价 */}
        <button
          type="button"
          onClick={onOpenCartDrawer}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-stone-800 flex items-center justify-center text-emerald-400 group-hover:bg-stone-700 transition-colors">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-white flex items-center gap-1">
                已选 {totalItemsCount}
                <EditableText
                  value={storeConfig.stickyBarText}
                  onSave={(val) => onUpdateStoreConfig?.({ stickyBarText: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改底部已选提示文案"
                />
              </span>
              <span className="text-emerald-400 font-semibold hidden sm:inline">· 微信秒发发货单</span>
            </div>
            <div className="text-sm font-bold text-emerald-400 tabular-nums">
              {formatCurrency(subtotal, storeConfig.currencySymbol)}
            </div>
          </div>
        </button>

        {/* 右侧：前往微信步骤或直达清单 */}
        <div className="flex items-center gap-2">
          {onDirectToSummary && (
            <button
              type="button"
              onClick={onDirectToSummary}
              className="px-3 sm:px-4 py-2 sm:py-2.5 bg-stone-800 hover:bg-stone-700 text-emerald-400 font-bold text-xs sm:text-sm rounded-xl transition-all border border-emerald-500/30 cursor-pointer shadow-sm active:scale-95 flex items-center gap-1.5"
            >
              <span>直达清单 (免填)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onProceedToDelivery}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <EditableText
              value={storeConfig.stickyBarButtonText}
              onSave={(val) => onUpdateStoreConfig?.({ stickyBarButtonText: val })}
              isEditMode={isEditMode}
              titleTip="点击修改底栏下一步按钮文案"
            />
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
