import QRCode from 'qrcode';
import { CartItem, CustomerDetails, StoreConfig } from '../types';

export function formatCurrency(amount: number, symbol: string = 'RM'): string {
  return `${symbol} ${amount.toFixed(2)}`;
}

export function cleanPhoneNumber(rawPhone: string): string {
  const digitsOnly = rawPhone.replace(/\D/g, '');
  if (!digitsOnly) return '';
  if (digitsOnly.startsWith('01') && digitsOnly.length >= 10) {
    return '60' + digitsOnly.slice(1);
  }
  return digitsOnly;
}

export function calculateOrderTotals(cart: CartItem[]) {
  const subtotal = cart.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return {
    subtotal,
    total: subtotal,
    totalItemsCount,
  };
}

export function generateKeyForProduct(productName: string, category: string, index: number): string {
  const randCode = Math.random().toString(36).substring(2, 6).toUpperCase();
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const prefix = category === '戒指' ? 'RING' : category === '信物' ? 'TOKEN' : 'DRIFT';

  return `${prefix}-${randCode}-${randNum}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

/**
 * 核心功能：生成发送给客户本人的微信自动化清单与发货消息 (文案全量可调)
 */
export function generateCustomerWechatMessage(
  cart: CartItem[],
  customer: CustomerDetails,
  store: StoreConfig,
  orderId: string
): string {
  const { total, totalItemsCount } = calculateOrderTotals(cart);
  const sym = store.currencySymbol || 'RM';
  const now = new Date();
  const timeStr = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const lines: string[] = [];

  // 商家自定义头部
  lines.push(store.wechatMessageHeader || `🎉【微信自动发货清单 · 虚拟商品订单已确认】`);
  lines.push(`🏪 销售方: ${store.storeName}`);
  lines.push(`📅 时间: ${timeStr}`);
  lines.push(`📋 订单编号: #${orderId}`);
  lines.push(`────────────────────────────`);

  lines.push(`👤【买家接收信息】`);
  lines.push(`• 客户微信号: ${customer.wechatId ? `*${customer.wechatId}*` : '微信客服直通 / 在线发送'}`);
  lines.push(`────────────────────────────`);

  lines.push(`📦【已选购货物清单 (共 ${totalItemsCount} 件)】:`);

  cart.forEach((item, index) => {
    const itemTotal = item.product.price * item.quantity;

    lines.push(
      `${index + 1}. ✨ [${item.product.category}] ${item.product.name} × ${item.quantity} 件`
    );
    lines.push(`   单价: ${formatCurrency(item.product.price, sym)} | 小计: ${formatCurrency(itemTotal, sym)}`);

    const key = item.generatedKey || item.product.sampleKey || '系统已自动生成分配中...';
    lines.push(`   🔑 卡密/密匙: 【${key}】`);

    if (item.product.deliveryInstructions) {
      lines.push(`   💡 兑换指引: ${item.product.deliveryInstructions}`);
    }
  });

  lines.push(`────────────────────────────`);

  lines.push(`💰【应付与结算汇总 (马币 MYR)】`);
  lines.push(`• 货物总计: ${formatCurrency(total, sym)}`);
  lines.push(`• 运费/手续费: RM 0.00 (数字虚拟货物秒发无需运费)`);
  lines.push(`• 实际支付: *${formatCurrency(total, sym)}*`);

  const paymentMethodMap: Record<string, string> = {
    duitnow: 'DuitNow QR / 快速银行转账 (Malaysia Instant Pay)',
    tng: 'Touch n Go 电子钱包 (TNG eWallet)',
    wechat_pay: '微信支付 (WeChat Pay)',
    online_banking: '在线网银转账 (FPX Online Banking)',
  };

  lines.push(`• 支付途径: ${paymentMethodMap[customer.paymentMethod] || 'DuitNow'}`);
  if (store.duitnowInfo) {
    lines.push(`• 收款凭据: ${store.duitnowInfo}`);
  }

  lines.push(`────────────────────────────`);
  lines.push(`📲 商家官方微信号: *${store.merchantWechatId || 'angelalaw2408'}*`);
  lines.push(store.wechatMessageFooter || `💬 商品卡密与专属凭据已自动锁定！如有任何疑问请随时在微信中联系客服为您核验。`);

  return lines.join('\n');
}

/**
 * 触发微信/企业微信/自定义 Webhook 自动化推送
 */
export async function triggerWebhookAutomation(
  webhookUrl: string,
  messageText: string,
  orderId: string,
  customerWechat: string
): Promise<{ success: boolean; message: string }> {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return {
      success: true,
      message: '自动化消息引擎已就绪：已本地封装并准备就绪，点击即可唤起微信直接发送！',
    };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        msgtype: 'text',
        text: {
          content: messageText,
        },
        orderId,
        customerWechat,
        timestamp: Date.now(),
      }),
    });

    if (response.ok) {
      return { success: true, message: '已成功通过 Webhook 自动化推送到微信接收端！' };
    } else {
      return { success: false, message: `Webhook 推送响应: ${response.statusText}` };
    }
  } catch (err: any) {
    console.error('Webhook error:', err);
    return { success: false, message: `推送响应: ${err?.message || '网络连接异常'}` };
  }
}

/**
 * 生成二维码图片 Data URL
 */
export async function generateQrCodeDataUrl(content: string): Promise<string> {
  try {
    return await QRCode.toDataURL(content, {
      margin: 1,
      width: 280,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    });
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    return '';
  }
}
