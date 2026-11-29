import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Zap, ShieldCheck } from 'lucide-react';
import { CartItem, StoreConfig } from '../types';
import { formatCurrency, calculateOrderTotals } from '../utils/orderMessaging';
import { EditableText } from './EditableText';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  storeConfig: StoreConfig;
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onDirectToSummary?: () => void;
  isEditMode?: boolean;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  storeConfig,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onDirectToSummary,
  isEditMode = false,
  onUpdateStoreConfig,
}) => {
  if (!isOpen) return null;

  const { subtotal, totalItemsCount } = calculateOrderTotals(cart);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-stone-200 flex flex-col">
          {/* 抽屉头部 */}
          <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <EditableText
                  value={storeConfig.cartDrawerTitle}
                  onSave={(val) => onUpdateStoreConfig?.({ cartDrawerTitle: val })}
                  isEditMode={isEditMode}
                  tag="h2"
                  className="font-display font-bold text-stone-900 text-base cursor-pointer"
                  titleTip="点击修改购物车标题"
                />
                <div className="text-xs text-stone-500">
                  共选购 {totalItemsCount}{' '}
                  <EditableText
                    value={storeConfig.cartDrawerSubtitle}
                    onSave={(val) => onUpdateStoreConfig?.({ cartDrawerSubtitle: val })}
                    isEditMode={isEditMode}
                    titleTip="点击修改购物车副标题"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
              aria-label="关闭清单"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 免运费说明 */}
          <div className="px-5 py-2.5 bg-emerald-50/70 border-b border-emerald-100 text-xs flex items-center justify-between text-emerald-950 font-semibold">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
              <EditableText
                value={storeConfig.cartFreeShippingText}
                onSave={(val) => onUpdateStoreConfig?.({ cartFreeShippingText: val })}
                isEditMode={isEditMode}
                titleTip="点击修改数字发货文案"
              />
            </div>
            <span className="text-[11px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
              无需运费
            </span>
          </div>

          {/* 商品列表 */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 divide-y divide-stone-100">
            {cart.length === 0 ? (
              <div className="py-16 text-center text-stone-500 space-y-3">
                <ShoppingBag className="w-12 h-12 mx-auto text-stone-300 stroke-[1.5]" />
                <div className="text-sm font-bold text-stone-700">
                  <EditableText
                    value={storeConfig.cartEmptyText}
                    onSave={(val) => onUpdateStoreConfig?.({ cartEmptyText: val })}
                    isEditMode={isEditMode}
                    titleTip="点击修改空购物车提示文案"
                  />
                </div>
                <button
                  onClick={onClose}
                  className="mt-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 underline underline-offset-4 cursor-pointer"
                >
                  去挑选货物
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const unitPrice = item.product.price;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <div key={item.cartItemId} className="pt-3.5 first:pt-0 flex gap-3">
                    <div className="w-12 h-12 rounded-lg bg-stone-900 text-white flex items-center justify-center font-bold text-xs shrink-0 border border-stone-800 overflow-hidden">
                      {item.product.image ? (
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Zap className="w-5 h-5 text-emerald-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(item.cartItemId)}
                            className="text-stone-400 hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                            title="删除此项"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[11px] text-stone-500 font-medium">
                          单价: {formatCurrency(unitPrice, storeConfig.currencySymbol)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="flex items-center gap-2 bg-stone-100 rounded-md p-0.5 border border-stone-200">
                          <button
                            onClick={() =>
                              onUpdateQuantity(item.cartItemId, item.quantity - 1)
                            }
                            className="w-6 h-6 rounded bg-white text-stone-700 flex items-center justify-center hover:bg-stone-200 transition-colors cursor-pointer"
                            aria-label="减少份数"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-stone-900 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              onUpdateQuantity(item.cartItemId, item.quantity + 1)
                            }
                            className="w-6 h-6 rounded bg-white text-stone-700 flex items-center justify-center hover:bg-stone-200 transition-colors cursor-pointer"
                            aria-label="增加份数"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-xs sm:text-sm font-bold text-stone-900 tabular-nums">
                            {formatCurrency(lineTotal, storeConfig.currencySymbol)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* 结算底栏 */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-stone-600">
                <span>虚拟货物汇总 ({totalItemsCount} 份)</span>
                <span className="text-base font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(subtotal, storeConfig.currencySymbol)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>结算后将自动组装清单，并即刻发送至买家微信</span>
              </div>

              <div className="space-y-2 pt-1">
                {onDirectToSummary && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDirectToSummary();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-white shrink-0" />
                    <span>直接生成清单 (免填资料)</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="px-3 py-2 text-xs font-semibold text-stone-500 hover:text-stone-900 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                  >
                    清空清单
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onProceedToCheckout();
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <EditableText
                      value={storeConfig.cartCheckoutButtonText}
                      onSave={(val) => onUpdateStoreConfig?.({ cartCheckoutButtonText: val })}
                      isEditMode={isEditMode}
                      titleTip="点击修改结算按钮文案"
                    />
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
