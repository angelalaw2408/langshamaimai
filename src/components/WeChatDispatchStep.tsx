import React, { useState, useEffect } from 'react';
import {
  Send,
  Copy,
  Check,
  QrCode,
  ArrowLeft,
  Edit3,
  Printer,
  Sparkles,
  MessageSquare,
  Key,
  ShieldCheck,
  Zap,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { CartItem, CustomerDetails, StoreConfig } from '../types';
import {
  generateCustomerWechatMessage,
  generateQrCodeDataUrl,
  triggerWebhookAutomation,
} from '../utils/orderMessaging';
import { EditableText } from './EditableText';

interface WeChatDispatchStepProps {
  cart: CartItem[];
  customer: CustomerDetails;
  storeConfig: StoreConfig;
  orderId: string;
  onBackToEdit: () => void;
  onStartNewOrder: () => void;
  isEditMode?: boolean;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const WeChatDispatchStep: React.FC<WeChatDispatchStepProps> = ({
  cart,
  customer,
  storeConfig,
  orderId,
  onBackToEdit,
  onStartNewOrder,
  isEditMode = false,
  onUpdateStoreConfig,
}) => {
  const [defaultMessage, setDefaultMessage] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wechatIdCopied, setWechatIdCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [currentTime, setCurrentTime] = useState('');
  const [copiedKeyIndex, setCopiedKeyIndex] = useState<number | null>(null);

  // 自动化推送状态
  const [dispatchStatus, setDispatchStatus] = useState<{
    running: boolean;
    sent: boolean;
    message: string;
  }>({
    running: false,
    sent: true,
    message: storeConfig.dispatchNoticeText || '自动化消息引擎已成功组装买家发货单！',
  });

  useEffect(() => {
    const msg = generateCustomerWechatMessage(cart, customer, storeConfig, orderId);
    setDefaultMessage(msg);
    setCustomMessage(msg);

    const now = new Date();
    setCurrentTime(
      now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    );

    const qrContent = storeConfig.wechatQrUrl || `weixin://dl/chat?${storeConfig.merchantWechatId || 'angelalaw2408'}`;
    generateQrCodeDataUrl(qrContent).then(setQrCodeDataUrl);
  }, [cart, customer, storeConfig, orderId]);

  const activeMessage = isEditing ? customMessage : defaultMessage;

  // 复制完整自动化发货消息
  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(activeMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  // 复制商家微信号
  const handleCopyWeChatId = async () => {
    const textToCopy = storeConfig.merchantWechatId || 'angelalaw2408';
    try {
      await navigator.clipboard.writeText(textToCopy);
      setWechatIdCopied(true);
      setTimeout(() => setWechatIdCopied(false), 2000);
    } catch {
      setWechatIdCopied(true);
      setTimeout(() => setWechatIdCopied(false), 2000);
    }
  };

  // 复制单项卡密
  const handleCopySingleKey = async (keyText: string, index: number) => {
    try {
      await navigator.clipboard.writeText(keyText);
      setCopiedKeyIndex(index);
      setTimeout(() => setCopiedKeyIndex(null), 2000);
    } catch {
      setCopiedKeyIndex(index);
      setTimeout(() => setCopiedKeyIndex(null), 2000);
    }
  };

  // 打开微信客户端并自动准备发送给客户
  const handleLaunchWeChat = async () => {
    await handleCopyMessage();
    window.location.href = 'weixin://';
  };

  // 触发自动化推送
  const handleTriggerAutomation = async () => {
    setDispatchStatus({ running: true, sent: false, message: '正在通过微信自动化引擎投递发货消息...' });
    const res = await triggerWebhookAutomation(
      storeConfig.webhookUrl || '',
      activeMessage,
      orderId,
      customer.wechatId
    );
    setDispatchStatus({ running: false, sent: res.success, message: res.message });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* 顶部标题与操作栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <button
            onClick={onBackToEdit}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回修改买家微信号或货物</span>
          </button>
          <div className="flex items-center gap-2">
            <EditableText
              value={storeConfig.step3Title}
              onSave={(val) => onUpdateStoreConfig?.({ step3Title: val })}
              isEditMode={isEditMode}
              tag="h1"
              className="font-display text-2xl sm:text-3xl font-bold text-stone-900 cursor-pointer"
              titleTip="点击修改步骤3主标题"
            />
            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0">
              已自动生成
            </span>
          </div>
          <div className="mt-1">
            <EditableText
              value={storeConfig.step3Subtitle}
              onSave={(val) => onUpdateStoreConfig?.({ step3Subtitle: val })}
              isEditMode={isEditMode}
              multiline
              tag="p"
              className="text-xs sm:text-sm text-stone-600 cursor-pointer"
              titleTip="点击修改步骤3副标题"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onStartNewOrder}
            className="text-xs font-semibold text-stone-600 hover:text-stone-900 px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            开启新订单
          </button>
        </div>
      </div>

      {/* 自动化状态高亮横幅 */}
      <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#07C160] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-950">
              <EditableText
                value={storeConfig.dispatchNoticeText || '自动化消息引擎已成功组装买家发货单！'}
                onSave={(val) => onUpdateStoreConfig?.({ dispatchNoticeText: val })}
                isEditMode={isEditMode}
                titleTip="点击修改发货状态通知提示"
              />
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">
              目标买家微信: <span className="font-mono font-bold text-stone-800">{customer.wechatId || '未填写'}</span> · 商家微信: <span className="font-mono font-bold text-stone-800">{storeConfig.merchantWechatId}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTriggerAutomation}
          disabled={dispatchStatus.running}
          className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 hover:text-stone-900 text-xs font-bold shadow-2xs hover:bg-stone-50 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${dispatchStatus.running ? 'animate-spin' : ''}`} />
          <span>重新同步自动化</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 左侧：微信手机真机仿真预览 (7列) */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-md bg-stone-900 rounded-3xl p-3 shadow-2xl border-4 border-stone-800">
            {/* 手机屏幕容器 */}
            <div className="w-full bg-[#EDEDED] rounded-2xl overflow-hidden flex flex-col h-[600px] shadow-inner relative">
              {/* 微信深色顶部操作栏 */}
              <div className="bg-[#2E2E2E] text-white px-3.5 py-2.5 flex items-center justify-between shadow-xs z-10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#07C160] border border-white/20 flex items-center justify-center font-bold text-xs text-white shrink-0">
                    微信
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-xs sm:text-sm truncate leading-tight text-white">
                        {storeConfig.storeName}
                      </h3>
                    </div>
                    <p className="text-[10px] text-stone-300 truncate leading-tight font-mono">
                      商家: {storeConfig.merchantWechatId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-stone-300 text-xs font-mono">
                  <span className="bg-[#07C160]/30 text-emerald-300 px-1.5 py-0.5 rounded text-[10px] font-bold">
                    自动发货中
                  </span>
                </div>
              </div>

              {/* 聊天内容区域 */}
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-[#EDEDED]">
                {/* 时间戳气泡 */}
                <div className="flex justify-center">
                  <span className="bg-[#00000018] text-stone-600 text-[10px] font-medium px-2.5 py-0.5 rounded-md">
                    {currentTime} · 自动化发货消息
                  </span>
                </div>

                {/* 微信原生绿底对话气泡 */}
                <div className="flex justify-end">
                  <div className="max-w-[90%] bg-[#95EC69] text-stone-900 rounded-xl rounded-tr-xs p-3 text-xs shadow-xs border border-emerald-800/20 space-y-1.5 leading-relaxed">
                    <div className="whitespace-pre-wrap font-sans text-xs break-words">
                      {activeMessage.split('\n').map((line, idx) => {
                        if (line.startsWith('──')) {
                          return (
                            <div key={idx} className="my-1 border-b border-black/10" />
                          );
                        }
                        if (line.startsWith('🎉') || line.startsWith('🏪')) {
                          return (
                            <div key={idx} className="font-bold text-stone-950 text-xs">
                              {line}
                            </div>
                          );
                        }
                        if (line.startsWith('👤') || line.startsWith('📦') || line.startsWith('💰') || line.startsWith('📲')) {
                          return (
                            <div key={idx} className="font-bold text-emerald-950 text-[11px] tracking-wide mt-1">
                              {line}
                            </div>
                          );
                        }
                        if (line.includes('卡密/密匙:')) {
                          return (
                            <div key={idx} className="font-mono font-bold bg-white/70 px-2 py-1 rounded text-stone-900 border border-emerald-900/10 my-0.5 select-all">
                              {line}
                            </div>
                          );
                        }
                        if (line.startsWith('• 实际支付:')) {
                          return (
                            <div key={idx} className="font-bold text-emerald-950 bg-white/60 px-1.5 py-0.5 rounded text-xs mt-1">
                              {line}
                            </div>
                          );
                        }
                        return (
                          <div key={idx} className="text-stone-900 text-[11px] leading-relaxed">
                            {line}
                          </div>
                        );
                      })}
                    </div>

                    {/* 消息底部状态 */}
                    <div className="flex items-center justify-end gap-1 pt-1 text-[10px] text-stone-600">
                      <span>{currentTime}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部微信输入框仿真 */}
              <div className="bg-[#F7F7F7] px-3 py-2 border-t border-stone-200 flex items-center justify-between gap-2">
                <div className="flex-1 bg-white rounded-md px-3 py-1.5 text-xs text-stone-500 border border-stone-300 flex items-center justify-between">
                  <span className="truncate">货物清单与卡密已就绪，发送给客户...</span>
                  <Sparkles className="w-3.5 h-3.5 text-stone-400" />
                </div>
                <div
                  onClick={handleLaunchWeChat}
                  className="w-8 h-8 rounded-full bg-[#07C160] flex items-center justify-center text-white shrink-0 shadow-2xs cursor-pointer hover:bg-[#06ad56] transition-colors"
                  title="唤起微信发送"
                >
                  <Send className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：操作中心与卡密管理 (5列) */}
        <div className="lg:col-span-5 space-y-4">
          {/* 主动作面板 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <span className="text-xs font-bold text-[#07C160] uppercase tracking-wide flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>微信自动化发送通道已就绪</span>
              </span>
              <h2 className="font-display text-xl font-bold text-stone-900 mt-0.5">
                向客户微信发送已选货物清单
              </h2>
              <p className="text-xs text-stone-600 mt-1">
                点击下方按钮可一键唤起微信客户端，或将清单与卡密直接复制发送给买家微信号【<strong>{customer.wechatId || '客户微信'}</strong>】！
              </p>
            </div>

            {/* 核心主按钮 */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleLaunchWeChat}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 bg-[#07C160] hover:bg-[#06ad56] active:scale-98 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <Send className="w-4 h-4 fill-white shrink-0" />
                <EditableText
                  value={storeConfig.launchWechatButtonText}
                  onSave={(val) => onUpdateStoreConfig?.({ launchWechatButtonText: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改打开微信按钮文案"
                />
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-900 text-xs font-bold transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span className="text-emerald-700">发货清单已复制！可直接在微信粘贴发送</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-stone-500 shrink-0" />
                    <EditableText
                      value={storeConfig.copyMessageButtonText}
                      onSave={(val) => onUpdateStoreConfig?.({ copyMessageButtonText: val })}
                      isEditMode={isEditMode}
                      titleTip="点击修改复制清单按钮文案"
                    />
                  </>
                )}
              </button>
            </div>

            {/* 辅助操作按钮 */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyWeChatId}
                className="py-2.5 px-3 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {wechatIdCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">商家微信已复制</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5 text-[#07C160] shrink-0" />
                    <EditableText
                      value={storeConfig.copyWechatIdButtonText}
                      onSave={(val) => onUpdateStoreConfig?.({ copyWechatIdButtonText: val })}
                      isEditMode={isEditMode}
                      titleTip="点击修改复制商家微信按钮文案"
                    />
                    <span className="text-[10px] text-stone-400 font-mono">({storeConfig.merchantWechatId})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="py-2.5 px-3 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <EditableText
                  value={storeConfig.scanQrButtonText}
                  onSave={(val) => onUpdateStoreConfig?.({ scanQrButtonText: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改扫一扫按钮文案"
                />
              </button>
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-stone-400" />
                <span>{isEditing ? '收起自定义编辑' : '自定义编辑清单文案'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-stone-400" />
                <span>打印电子凭证 ({storeConfig.currencySymbol})</span>
              </button>
            </div>

            {/* 可展开的清单文本编辑器 */}
            {isEditing && (
              <div className="pt-2 animate-in fade-in duration-150 space-y-2">
                <label className="block text-[11px] font-bold text-stone-700 uppercase">
                  编辑微信清单发货内容:
                </label>
                <textarea
                  rows={8}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full text-xs font-mono p-3 rounded-lg border border-stone-300 bg-stone-50 text-stone-800 leading-normal focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setCustomMessage(defaultMessage)}
                  className="text-[11px] text-stone-500 hover:text-stone-800 underline cursor-pointer"
                >
                  恢复系统默认自动模版
                </button>
              </div>
            )}
          </div>

          {/* 现场卡密/授权凭据速查卡 */}
          <div className="bg-white rounded-xl border border-stone-200 p-4 text-xs space-y-3">
            <h3 className="font-bold text-stone-900 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Key className="w-4 h-4 text-amber-500 shrink-0" />
                <EditableText
                  value={storeConfig.keySectionTitle}
                  onSave={(val) => onUpdateStoreConfig?.({ keySectionTitle: val })}
                  isEditMode={isEditMode}
                  titleTip="点击修改卡密凭证标题"
                />
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold">支持单独复制</span>
            </h3>

            <div className="space-y-2">
              {cart.map((item, index) => {
                const key = item.generatedKey || item.product.sampleKey || 'RING-2026-KEY-READY';
                const isCopied = copiedKeyIndex === index;

                return (
                  <div
                    key={item.cartItemId}
                    className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-stone-900 truncate">
                        [{item.product.category}] {item.product.name} (×{item.quantity})
                      </div>
                      <div className="font-mono text-[11px] text-emerald-800 font-semibold truncate select-all mt-0.5">
                        {key}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopySingleKey(key, index)}
                      className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded text-[11px] font-semibold text-stone-700 shrink-0 transition-colors cursor-pointer"
                    >
                      {isCopied ? '已复制' : '复制卡密'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 商家联系与支付凭证 */}
          <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 text-xs space-y-2">
            <h4 className="font-bold text-stone-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>商家微信官方核验</span>
            </h4>
            <div className="text-[11px] text-stone-600 space-y-1 leading-relaxed">
              <div>• 商家微信号: <strong className="text-stone-900 font-mono">{storeConfig.merchantWechatId}</strong></div>
              <div>• 马来西亚付款: <strong>{storeConfig.duitnowInfo}</strong></div>
              <div>• {storeConfig.receiptNotice}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 微信二维码弹窗 */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 p-6 text-center space-y-4 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-2 border-b border-stone-100">
              <h3 className="font-display font-bold text-stone-900 text-base">
                微信扫码添加商家与接收发货
              </h3>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-600">
              使用微信【扫一扫】，可快速添加商家微信号【<strong>{storeConfig.merchantWechatId}</strong>】并接收虚拟货物清单发货单！
            </p>

            <div className="flex justify-center p-3 bg-stone-50 rounded-xl border border-stone-200">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="微信联系二维码"
                  className="w-56 h-56 rounded-lg"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-stone-400">
                  正在生成二维码...
                </div>
              )}
            </div>

            <div className="text-[11px] text-stone-600 font-mono">
              微信号: {storeConfig.merchantWechatId}
            </div>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 bg-stone-900 text-white rounded-lg text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer"
            >
              完成
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
