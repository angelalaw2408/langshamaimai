export interface ProductVariant {
  id: string;
  name: string;
  priceDelta?: number;
}

export type DigitalGoodType = 'card_key' | 'account_upgrade' | 'download_link' | 'license_code' | 'service';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string; // 支持戒指、信物、飘萍或任意自定义分类
  image?: string; // 本地上传 Base64 DataURL 或网络图片地址
  unit: string;
  badge?: string;
  inStock: boolean;
  digitalType: DigitalGoodType;
  sampleKey?: string;
  deliveryInstructions?: string;
  variants?: {
    label: string;
    options: ProductVariant[];
  };
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedVariant?: ProductVariant;
  targetAccount?: string;
  notes?: string;
  generatedKey?: string;
}

export type PaymentPreference = 'duitnow' | 'tng' | 'wechat_pay' | 'online_banking';
export type MessagingPlatform = 'wechat' | 'whatsapp';

export interface PaymentMethodOption {
  id: PaymentPreference;
  label: string;
  subtext: string;
  enabled: boolean;
}

export interface CustomerDetails {
  name: string;
  wechatId: string;
  phone: string;
  countryCode: string;
  email: string;
  targetAccount: string;
  notes: string;
  paymentMethod: PaymentPreference;
  preferredPlatform: MessagingPlatform;
}

// 全漏斗所有文案、参数与逻辑配置
export interface StoreConfig {
  // 基础店铺与微信
  storeName: string;
  storeTagline: string;
  headerBadgeText: string;
  merchantWechatId: string; // 商家微信号 (如 angelalaw2408)
  merchantWhatsapp: string;
  wechatQrUrl?: string;
  currencySymbol: string; // 如 RM
  currencyCode: string; // 如 MYR
  autoDeliveryEnabled: boolean;
  webhookUrl?: string;
  duitnowInfo?: string;
  noticeBanner?: string;

  // 分类体系 (支持自由修改戒指、信物、飘萍名称或新增分类)
  categoriesList: string[];

  // 步骤导航条文案
  step1NavLabel: string;
  step1NavSubtitle: string;
  step2NavLabel: string;
  step2NavSubtitle: string;
  step3NavLabel: string;
  step3NavSubtitle: string;

  // 步骤 1: 选购界面所有文案
  step1HeroTitle: string;
  step1HeroSubtitle: string;
  catalogSectionTitle?: string;
  catalogSectionSubtitle?: string;
  searchPlaceholder: string;
  addToCartButtonText: string;
  addedToCartButtonText: string;
  stickyBarText: string;
  stickyBarButtonText: string;

  // 步骤 2: 买家信息界面所有文案
  step2Title: string;
  step2Subtitle: string;
  customerWechatLabel: string;
  customerWechatPlaceholder: string;
  customerNameLabel: string;
  customerNamePlaceholder: string;
  customerAccountLabel: string;
  customerAccountPlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  paymentSectionTitle: string;
  paymentMethods: PaymentMethodOption[];
  step2SubmitButtonText: string;

  // 步骤 3: 微信自动化发货界面所有文案
  step3Title: string;
  step3Subtitle: string;
  dispatchNoticeText: string;
  launchWechatButtonText: string;
  copyMessageButtonText: string;
  copyWechatIdButtonText: string;
  scanQrButtonText: string;
  keySectionTitle: string;
  wechatMessageHeader: string;
  wechatMessageFooter: string;
  receiptNotice: string;

  // 购物车抽屉文案
  cartDrawerTitle: string;
  cartDrawerSubtitle: string;
  cartFreeShippingText: string;
  cartEmptyText: string;
  cartCheckoutButtonText: string;
}
