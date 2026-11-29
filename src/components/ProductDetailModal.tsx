import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, ShieldCheck, Key, Zap, CheckCircle2, Camera } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { formatCurrency } from '../utils/orderMessaging';

interface ProductDetailModalProps {
  product: Product | null;
  currencySymbol: string;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variant?: ProductVariant,
    quantity?: number,
    notes?: string
  ) => void;
  onEditProduct?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  currencySymbol,
  onClose,
  onAddToCart,
  onEditProduct,
}) => {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const currentUnitPrice = product.price;
  const lineTotal = currentUnitPrice * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddToCart(product, undefined, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/65 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部操作条：编辑货物 & 关闭按钮 */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
          {onEditProduct ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditProduct(product);
              }}
              className="pointer-events-auto px-3 py-1.5 rounded-lg bg-stone-900/85 hover:bg-stone-950 text-white text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 shadow-sm border border-white/20 transition-all cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              <span>上传照片 / 编辑属性</span>
            </button>
          ) : <div />}

          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto w-8 h-8 rounded-full bg-stone-800/80 text-white hover:bg-stone-900 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            aria-label="关闭窗口"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 可滚动区域 */}
        <div className="overflow-y-auto flex-1">
          {/* 产品照片或虚拟商品头部横幅 */}
          {product.image ? (
            <div className="relative aspect-16/9 w-full bg-stone-950 overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent flex flex-col justify-end p-5 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-emerald-500/80 text-white text-xs px-2.5 py-0.5 rounded font-semibold flex items-center gap-1">
                    <Key className="w-3 h-3" />
                    <span>{product.category}系列</span>
                  </span>
                  {product.badge && (
                    <span className="bg-stone-900/90 text-white text-xs px-2 py-0.5 rounded font-bold">
                      {product.badge}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                  {product.name}
                </h2>
              </div>
            </div>
          ) : (
            <div className="relative bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 p-6 pt-12 text-white space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded font-semibold flex items-center gap-1">
                  <Key className="w-3 h-3" />
                  <span>自动发货虚拟商品 · {product.category}</span>
                </span>
                {product.badge && (
                  <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded font-bold">
                    {product.badge}
                  </span>
                )}
              </div>

              <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                {product.name}
              </h2>

              <p className="text-xs text-stone-300 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-5">
            {/* 发货与兑换指引 */}
            {product.deliveryInstructions && (
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 text-xs space-y-1.5">
                <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>自动发货与兑换说明:</span>
                </div>
                <p className="text-stone-700 leading-relaxed text-[11px]">
                  {product.deliveryInstructions}
                </p>
              </div>
            )}



            {/* 数量选择器 */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <span className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                购买份数
              </span>
              <div className="flex items-center gap-3 bg-stone-100 rounded-lg p-1 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded bg-white text-stone-800 hover:bg-stone-200 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                  aria-label="减少份数"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold text-stone-900 tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded bg-white text-stone-800 hover:bg-stone-200 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                  aria-label="增加份数"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 底部结算按钮 */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-stone-500 block uppercase tracking-wider font-semibold">
              商品小计 (MYR)
            </span>
            <span className="text-lg font-bold text-stone-900 tabular-nums">
              {formatCurrency(lineTotal, currencySymbol)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            <span>加入微信发货清单</span>
          </button>
        </div>
      </div>
    </div>
  );
};
