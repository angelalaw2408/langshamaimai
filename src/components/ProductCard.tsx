import React, { useState } from 'react';
import { Plus, Check, SlidersHorizontal, Camera, ShieldCheck, Gem } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { formatCurrency } from '../utils/orderMessaging';

interface ProductCardProps {
  product: Product;
  currencySymbol: string;
  cartQuantity: number;
  onAddToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onOpenDetails: (product: Product) => void;
  onEditProduct?: (product: Product) => void;
  isEditMode?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currencySymbol,
  cartQuantity,
  onAddToCart,
  onOpenDetails,
  onEditProduct,
  isEditMode = false,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const currentPrice = product.price;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, undefined, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  // 根据分类获取独特的视觉色彩
  const getCategoryTheme = () => {
    switch (product.category) {
      case '戒指':
        return {
          gradient: 'from-amber-950/80 via-stone-900 to-amber-900/60',
          accent: 'text-amber-400',
          tagBg: 'bg-amber-950/80 border-amber-500/30 text-amber-300',
        };
      case '信物':
        return {
          gradient: 'from-emerald-950/80 via-stone-900 to-emerald-900/60',
          accent: 'text-emerald-400',
          tagBg: 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300',
        };
      case '飘萍':
        return {
          gradient: 'from-sky-950/80 via-stone-900 to-cyan-900/60',
          accent: 'text-cyan-400',
          tagBg: 'bg-cyan-950/80 border-cyan-500/30 text-cyan-300',
        };
      default:
        return {
          gradient: 'from-stone-900 via-stone-850 to-stone-900',
          accent: 'text-emerald-400',
          tagBg: 'bg-stone-800 text-stone-200',
        };
    }
  };

  const theme = getCategoryTheme();

  return (
    <div
      onClick={() => onOpenDetails(product)}
      className="group flex flex-col bg-white rounded-xl border border-stone-200 overflow-hidden hover:border-emerald-500/80 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md"
    >
      {/* 货物图片或专属视觉头部 */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-900">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${theme.gradient} p-4 flex flex-col justify-between text-white relative`}
          >
            <div className="relative z-10 flex items-center justify-between">
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded border backdrop-blur-xs flex items-center gap-1 ${theme.tagBg}`}
              >
                <Gem className="w-3 h-3" />
                <span>{product.category}系列</span>
              </span>

              {product.badge && (
                <span className="bg-stone-900/90 text-white text-[11px] font-bold px-2 py-0.5 rounded">
                  {product.badge}
                </span>
              )}
            </div>

            <div className="relative z-10 my-auto py-2">
              <h4 className="font-display font-bold text-white text-base sm:text-lg leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
                {product.name}
              </h4>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[11px] text-stone-300 pt-1 border-t border-white/10">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>自动配发唯一卡密</span>
              </span>
              <span className="text-stone-300 font-mono">单位: {product.unit}</span>
            </div>
          </div>
        )}

        {/* 快捷上传/编辑照片浮动按钮 */}
        {onEditProduct && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditProduct(product);
            }}
            className="absolute top-2.5 left-2.5 z-20 px-2 py-1 rounded-lg bg-stone-900/85 hover:bg-stone-950 text-white backdrop-blur-xs text-[11px] font-semibold flex items-center gap-1 shadow-sm border border-white/20 transition-all cursor-pointer"
            title="添加或更改产品照片与货物属性"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            <span>传图/编辑</span>
          </button>
        )}

        {/* 购物车数量标记 */}
        {cartQuantity > 0 && (
          <span className="absolute top-2.5 right-2.5 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm tabular-nums flex items-center gap-1 z-20">
            <Check className="w-3 h-3 stroke-[2.5]" />
            已选 {cartQuantity} 件
          </span>
        )}
      </div>

      {/* 货物详细属性 */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium mb-1">
            <span className="font-bold text-stone-900">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>马币结算 (MYR)</span>
          </div>

          <h3
            onClick={(e) => {
              if (isEditMode && onEditProduct) {
                e.stopPropagation();
                onEditProduct(product);
              }
            }}
            className={`font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-1 group-hover:text-emerald-700 transition-colors flex items-center justify-between gap-1.5 ${
              isEditMode ? 'cursor-pointer hover:text-amber-600' : ''
            }`}
            title={isEditMode ? '点击编辑此货物标题与参数' : undefined}
          >
            <span className="truncate">{product.name}</span>
            {isEditMode && (
              <span className="text-[10px] text-amber-900 bg-amber-200/90 font-bold px-1.5 py-0.5 rounded-sm shrink-0 border border-amber-300">
                ✎ 改名/照片
              </span>
            )}
          </h3>

          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mt-1">
            {product.description}
          </p>
        </div>

        {/* 价格与加购按钮 */}
        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] text-stone-500 block leading-none">售价</span>
            <span className="text-base font-bold text-stone-900 tabular-nums">
              {formatCurrency(currentPrice, currencySymbol)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleQuickAdd}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all active:scale-95 shadow-2xs cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>已加购</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>加入清单</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetails(product);
              }}
              className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              title="查看详情规格"
              aria-label="查看商品详情"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {onEditProduct && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditProduct(product);
                }}
                className="p-1.5 text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                title="修改货物价格或上传照片"
                aria-label="修改商品或上传照片"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
