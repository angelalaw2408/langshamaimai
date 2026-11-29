import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Zap,
  CheckCircle2,
  ListOrdered,
} from 'lucide-react';
import { CustomerDetails, CartItem, StoreConfig } from '../types';
import { formatCurrency, calculateOrderTotals } from '../utils/orderMessaging';
import { EditableText } from './EditableText';

interface CustomerDetailsStepProps {
  customer: CustomerDetails;
  onChangeCustomer: (updates: Partial<CustomerDetails>) => void;
  cart: CartItem[];
  storeConfig: StoreConfig;
  onBack: () => void;
  onProceed: () => void;
  isEditMode?: boolean;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const CustomerDetailsStep: React.FC<CustomerDetailsStepProps> = ({
  customer,
  onChangeCustomer,
  cart,
  storeConfig,
  onBack,
  onProceed,
  isEditMode = false,
  onUpdateStoreConfig,
}) => {
  const { total, totalItemsCount } = calculateOrderTotals(cart);

  // 用户可以直接到清单，或者输入微信号前往
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceed();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* 步骤面包屑 */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回修改已选货物</span>
        </button>
        <div className="flex items-center gap-2">
          <EditableText
            value={storeConfig.step2Title}
            onSave={(val) => onUpdateStoreConfig?.({ step2Title: val })}
            isEditMode={isEditMode}
            tag="h1"
            className="font-display text-2xl sm:text-3xl font-bold text-stone-900 cursor-pointer"
            titleTip="点击修改步骤2主标题"
          />
        </div>
        <div className="mt-1">
          <EditableText
            value={storeConfig.step2Subtitle}
            onSave={(val) => onUpdateStoreConfig?.({ step2Subtitle: val })}
            isEditMode={isEditMode}
            multiline
            tag="p"
            className="text-sm text-stone-600 cursor-pointer"
            titleTip="点击修改步骤2副标题"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 左侧表单 (7列): 根据要求只保留微信ID选项 */}
        <div className="lg:col-span-7 space-y-5">
          {/* 核心且唯一的选项：买家微信号 */}
          <div className="bg-white rounded-2xl border-2 border-emerald-500/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="customer-wechat" className="text-sm font-bold text-emerald-950 uppercase tracking-wide flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#07C160]" />
                <EditableText
                  value={storeConfig.customerWechatLabel}
                  onSave={(val) => onUpdateStoreConfig?.({ customerWechatLabel: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改买家微信号标题"
                />
              </label>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                微信接收凭据
              </span>
            </div>

            <div className="space-y-2">
              <input
                id="customer-wechat"
                type="text"
                autoFocus
                placeholder={storeConfig.customerWechatPlaceholder}
                value={customer.wechatId}
                onChange={(e) => onChangeCustomer({ wechatId: e.target.value })}
                className="w-full text-base font-mono px-4 py-3 rounded-xl border border-stone-300 bg-stone-50/80 text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold transition-all shadow-2xs"
              />
              <p className="text-xs text-stone-500 leading-relaxed">
                无需填写任何邮寄地址、称呼或繁琐资料。填入微信号即可关联自动发货，亦可直接点击下方按钮直达清单。
              </p>
            </div>

            {/* 极速直达清单提示卡片 */}
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-950 space-y-1">
                <span className="font-bold block">直通清单模式已启用</span>
                <p className="text-emerald-800/90 leading-relaxed text-[11px]">
                  无需填写邮寄或多余发送资料，点击即可生成完整货物明细清单并直接发送给微信客服。
                </p>
              </div>
            </div>

            {/* 快捷跳转按钮 */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#07C160] hover:bg-[#06ad56] text-white font-bold text-sm transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white shrink-0" />
                <EditableText
                  value={storeConfig.step2SubmitButtonText}
                  onSave={(val) => onUpdateStoreConfig?.({ step2SubmitButtonText: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改提交按钮文案"
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onProceed}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors cursor-pointer border border-stone-200"
              >
                <ListOrdered className="w-4 h-4 text-stone-600" />
                <span>直接前往清单 (免填)</span>
              </button>
            </div>
          </div>
        </div>

        {/* 右侧订单总览与触发按钮 (5列) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs sticky top-20">
            <h3 className="font-display font-bold text-stone-900 text-base mb-3 pb-2 border-b border-stone-100 flex items-center justify-between">
              <span>发货清单明细</span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                {totalItemsCount} 件货物
              </span>
            </h3>

            {/* 清单迷你列表 */}
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 text-xs divide-y divide-stone-100">
              {cart.map((item) => {
                const itemTotal = item.product.price * item.quantity;
                return (
                  <div key={item.cartItemId} className="pt-2 first:pt-0 flex justify-between gap-2">
                    <div className="truncate flex-1">
                      <span className="font-semibold text-stone-800">
                        {item.quantity}× [{item.product.category}] {item.product.name}
                      </span>
                    </div>
                    <span className="tabular-nums font-bold text-stone-900 shrink-0">
                      {formatCurrency(itemTotal, storeConfig.currencySymbol)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 计算汇总 */}
            <div className="pt-3 mt-3 border-t border-stone-100 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>货物总额 ({storeConfig.currencySymbol})</span>
                <span className="tabular-nums font-semibold text-stone-900">
                  {formatCurrency(total, storeConfig.currencySymbol)}
                </span>
              </div>

              <div className="flex justify-between text-stone-600">
                <span>发货手续费</span>
                <span className="font-bold text-emerald-700">0.00 (免费秒出清单)</span>
              </div>

              <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline text-sm font-bold text-stone-900">
                <span>订单应付总计</span>
                <span className="text-lg text-emerald-700 tabular-nums">
                  {formatCurrency(total, storeConfig.currencySymbol)}
                </span>
              </div>
            </div>

            {/* 提交按钮区 */}
            <div className="pt-4 mt-4 border-t border-stone-100 space-y-2.5">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 cursor-pointer bg-[#07C160] hover:bg-[#06ad56] text-white shadow-emerald-500/20"
              >
                <Zap className="w-4 h-4 fill-white shrink-0" />
                <EditableText
                  value={storeConfig.step2SubmitButtonText}
                  onSave={(val) => onUpdateStoreConfig?.({ step2SubmitButtonText: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改提交按钮文案"
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-500 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  商家微信号: <strong>{storeConfig.merchantWechatId}</strong> 已就绪
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
