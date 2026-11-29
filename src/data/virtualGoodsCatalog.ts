import { Product, StoreConfig } from '../types';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  // 基础店铺与微信
  storeName: '灵境阁 · 虚拟信物与戒灵微信自动发货中心',
  storeTagline: '戒指 · 信物 · 飘萍 三大秘藏数字资产 · 微信全自动生成清单与卡密秒发',
  headerBadgeText: '微信自动秒发',
  merchantWechatId: 'angelalaw2408',
  merchantWhatsapp: '60123456789',
  currencySymbol: 'RM',
  currencyCode: 'MYR',
  autoDeliveryEnabled: true,
  webhookUrl: '',
  duitnowInfo: 'DuitNow / Touch n Go: 012-3456789 (Angela Law / LingJing MY)',
  noticeBanner: '⚡ 戒指、信物、飘萍三大类虚拟秘物已全部就绪：选择商品并填写微信账号，系统即时生成发货清单并直推微信！',

  // 3 大核心分类 (完全可自由修改更名、增删分类)
  categoriesList: ['戒指', '信物', '飘萍'],

  // 步骤条文案
  step1NavLabel: '1. 选购虚拟货物',
  step1NavSubtitle: '戒指/信物/飘萍 (马币 RM)',
  step2NavLabel: '2. 填写买家微信',
  step2NavSubtitle: '接收微信号与充值账号',
  step3NavLabel: '3. 微信自动发货清单',
  step3NavSubtitle: '自动生成清单并微信发送',

  // 步骤 1 文案
  step1HeroTitle: '挑选虚拟物品 · 即刻生成清单并发送至微信',
  step1HeroSubtitle: '戒指 · 信物 · 飘萍 各类虚拟数字藏品，单选或多选组合，系统全自动配单发货。',
  catalogSectionTitle: '现货虚拟货物选购清单',
  catalogSectionSubtitle: '三大核心类目现货 · 随时支持调整内容、上传商品照片与自定义信息',
  searchPlaceholder: '搜索货物名称、描述、价格...',
  addToCartButtonText: '加入清单',
  addedToCartButtonText: '已加购 ✓',
  stickyBarText: '件虚拟货物已选',
  stickyBarButtonText: '下一步：输入接收微信号',

  // 步骤 2 文案
  step2Title: '填写买家微信账号 (可选直达清单)',
  step2Subtitle: '仅需提供您的微信号，无需填写任何繁琐邮寄或个人发送资料，亦可直接查看完整清单！',
  customerWechatLabel: '买家微信号 (唯一接收凭据)',
  customerWechatPlaceholder: '请输入微信号 (例如: my_wechat 或 手机号，亦可直接前往清单)',
  customerNameLabel: '买家称呼 / 微信昵称',
  customerNamePlaceholder: '例如: Angela / 陈先生',
  customerAccountLabel: '目标账号 / 游戏 UID / 平台账号 (如适用)',
  customerAccountPlaceholder: '如戒指/信物需指定角色ID或接收人账号，请在此填写',
  notesLabel: '买家特别要求 / 订单备注 (选填)',
  notesPlaceholder: '例如: 急需兑换 / 请微信尽快核验',
  paymentSectionTitle: '付款方式 (马来西亚 MYR 结算)',
  paymentMethods: [
    {
      id: 'duitnow',
      label: 'DuitNow QR / 即时银行转账',
      subtext: '支持各大马银行 App 扫码',
      enabled: true,
    },
    {
      id: 'tng',
      label: "Touch 'n Go 电子钱包 (TNG)",
      subtext: 'TNG eWallet 极速转账',
      enabled: true,
    },
    {
      id: 'wechat_pay',
      label: '微信支付 (WeChat Pay)',
      subtext: '微信内直接扫码或向商家转账',
      enabled: true,
    },
    {
      id: 'online_banking',
      label: '在线网银转账 / FPX',
      subtext: 'Maybank / CIMB / Public Bank 等',
      enabled: true,
    },
  ],
  step2SubmitButtonText: '生成清单并在微信中自动发货',

  // 步骤 3 文案
  step3Title: '微信自动化发货清单',
  step3Subtitle: '系统已依据买家微信号自动汇总已选货物清单并生成对应卡密与回执！',
  dispatchNoticeText: '自动化消息引擎已成功组装买家发货单！',
  launchWechatButtonText: '一键打开微信发送给客户 (Launch WeChat)',
  copyMessageButtonText: '一键复制微信发货清单消息 (Copy Message)',
  copyWechatIdButtonText: '复制商家微信',
  scanQrButtonText: '微信扫一扫码',
  keySectionTitle: '已配发的数字卡密 / 密匙明细',
  wechatMessageHeader: '🎉【微信自动发货清单 · 虚拟商品订单已确认】',
  wechatMessageFooter: '💬 商品卡密与专属凭据已自动锁定！如有任何疑问请随时在微信中联系客服为您核验。',
  receiptNotice: '商家微信号已绑定核验，支持 DuitNow / TNG 快速支付核销。',

  // 购物车抽屉文案
  cartDrawerTitle: '已选虚拟商品清单',
  cartDrawerSubtitle: '件 · 自动发货核验',
  cartFreeShippingText: '虚拟数字货物 · 系统24小时全自动秒发 (免运费)',
  cartEmptyText: '您尚未选择任何商品，浏览目录点击加购即可汇总清单。',
  cartCheckoutButtonText: '下一步：填写接收微信号',
};

// 预设 50 款【戒指】
const RING_NAMES = [
  '幻灵隐匿之戒', '玄霜星轨戒', '龙吟赤金戒', '碧落琉璃戒', '虚空蚀刻戒',
  '月魄冰晶戒', '天枢耀芒戒', '紫薇帝星戒', '归藏玄冥戒', '朱雀焚天戒',
  '白虎断魂戒', '青龙探爪戒', '沧溟浮生戒', '无尽永恒戒', '风语灵犀戒',
  '幽夜独行戒', '晨曦微露戒', '炽阳破晓戒', '流光岁序戒', '九幽定海戒',
  '昆仑问道戒', '蓬莱仙客戒', '太极阴阳戒', '纯阳乾坤戒', '寂灭虚妄戒',
  '彼岸往生戒', '忘川渡魂戒', '梵音禅心戒', '菩提清明戒', '星罗棋布戒',
  '浮屠镇狱戒', '万象归一戒', '千机变幻戒', '百草长生戒', '灵狐魅惑戒',
  '鸣凤和鸣戒', '麒麟踏瑞戒', '云海游龙戒', '雷霆万钧戒', '极光幻境戒',
  '霜华凝结戒', '赤练炎魔戒', '幽兰空谷戒', '金石结盟戒', '木叶飞花戒',
  '玄铁重锋戒', '银蛇吞珠戒', '碧海潮生戒', '天火燎原戒', '至尊乾元戒'
];

// 预设 50 款【信物】
const TOKEN_NAMES = [
  '连理双思玉符', '天枢传音金令', '归墟定魂玉珏', '青鸟传书玉笺', '太阴照骨印',
  '同心同德誓契', '七星北斗密匙', '九龙破障玉佩', '金兰结义竹简', '山海盟约金书',
  '朱砂点血誓卷', '寒梅傲雪信牌', '幽竹劲节令符', '空谷兰幽香佩', '傲骨凌霜铜牌',
  '百花争艳锦囊', '千峰竞秀石印', '万水朝东海螺', '星月交辉玉璧', '日月同天宝鉴',
  '昆仑古道通牒', '蓬莱仙岛引书', '方丈灵山法牒', '瀛洲云海玉符', '蜀山御剑铁令',
  '武当真武木剑', '峨眉金顶明镜', '少林达摩禅杖', '逍遥踏浪羽扇', '移花接木飞花',
  '天山折梅令', '天机神算铜钱', '地煞伏魔金砖', '玄冥护体银锁', '长生不老仙丹',
  '九转回魂残篇', '太虚无极阵盘', '乾坤一气宝葫', '阴阳两仪太极图', '混元金斗残片',
  '定海神珠仿佩', '量天神尺木牌', '打神灵鞭短节', '捆仙玄索丝绦', '照妖宝镜青铜',
  '落魂灵钟金铃', '化血神刀虚影', '杏黄护体锦旗', '素色云界罗帕', '山河社稷图卷'
];

// 预设 50 款【飘萍】
const DRIFT_NAMES = [
  '沧浪浮萍羽', '清风逐水令', '流云残影签', '孤鸿落雪札', '尘缘浮世笺',
  '断梗飘萍佩', '一蓑烟雨斗笠', '孤舟蓑笠玉坠', '扁舟横渡木偶', '浪迹天涯指南',
  '四海为家草鞋', '浮生半日茶引', '微醺醉梦酒葫', '踏歌而行竹杖', '落叶归根泥塑',
  '春水东流折扇', '秋风萧瑟残荷', '残月晓星明灯', '孤星伴月铜铃', '野渡无人小舟',
  '古道西风瘦马', '天涯倦客行囊', '断桥残雪拓片', '长亭送别青柳', '阳关三叠曲谱',
  '枫桥夜泊钟响', '姑苏城外画轴', '乌衣巷口旧燕', '朱雀桥边野草', '赤壁怀古羽毛',
  '滕王阁序墨迹', '黄鹤楼头白云', '岳阳楼下波涛', '岳飞满江红印', '苏轼水调歌词',
  '辛弃疾破阵旗', '李白行路难笔', '杜甫登高草堂', '白居易琵琶弦', '陶渊明五柳枝',
  '王维辋川图影', '孟浩然春眠枕', '柳宗元江雪网', '韩愈蓝关飞雪', '欧阳修醉翁瓢',
  '陆游钗头凤钗', '唐婉世情薄泪', '李清照点绛唇', '晏殊无可奈何花', '纳兰性德若初见'
];

function generateCategoryGoods(
  category: string,
  names: string[],
  baseCode: string
): Product[] {
  const badges = ['热销珍品', '秒发卡密', '正版独享', '限定典藏', '灵韵充沛', '24H秒发', '稀有秘宝', '高玩推荐'];

  return names.map((name, index) => {
    const id = `${baseCode.toLowerCase()}-${index + 1}`;
    const price = Math.round(18 + ((index * 7.3 + (index % 5) * 11) % 360));
    const badge = badges[index % badges.length];

    let desc = '';
    if (category === '戒指') {
      desc = `灵力铭刻饰品系列第 ${index + 1} 款，蕴含纯净虚拟属性与独特数字编码，支持微信自动发货核销。`;
    } else if (category === '信物') {
      desc = `结缘认证与身份信物系列第 ${index + 1} 席，附带唯一身份哈希与防伪凭据，可用于特权核验。`;
    } else {
      desc = `飘萍漫游与随风而往的羁旅灵物第 ${index + 1} 席，象征无拘无束的数字情怀，下单即刻推送凭据。`;
    }

    return {
      id,
      name,
      description: desc,
      price,
      category,
      unit: '件',
      badge,
      inStock: true,
      digitalType: 'card_key',
      sampleKey: `${baseCode}-2026-${String(index + 1).padStart(3, '0')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      deliveryInstructions: `已分配唯一数字密匙。凭此卡密可在微信客服处兑换特权或直接录入绑定。`,
    };
  });
}

export const INITIAL_VIRTUAL_PRODUCTS: Product[] = [
  ...generateCategoryGoods('戒指', RING_NAMES, 'RING'),
  ...generateCategoryGoods('信物', TOKEN_NAMES, 'TOKEN'),
  ...generateCategoryGoods('飘萍', DRIFT_NAMES, 'DRIFT'),
];
