import React, { useState, useMemo } from 'react';
import {
  X,
  Store,
  MessageSquare,
  DollarSign,
  Plus,
  Trash2,
  Check,
  RotateCcw,
  QrCode,
  Upload,
  Edit2,
  Download,
  CreditCard,
  Layers,
  Image,
  Sliders,
  Type,
} from 'lucide-react';
import { StoreConfig, Product, PaymentPreference } from '../types';

interface MerchantConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: StoreConfig;
  onSaveConfig: (updated: StoreConfig) => void;
  products: Product[];
  onUpdateProducts: (products: Product[]) => void;
  onResetCatalog: () => void;
  onEditSingleProduct: (product: Product) => void;
}

export const MerchantConfigModal: React.FC<MerchantConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  products,
  onUpdateProducts,
  onResetCatalog,
  onEditSingleProduct,
}) => {
  const [formData, setFormData] = useState<StoreConfig>(() => ({
    ...config,
    categoriesList:
      config.categoriesList && Array.isArray(config.categoriesList) && config.categoriesList.length > 0
        ? config.categoriesList
        : ['戒指', '信物', '飘萍'],
  }));
  const [activeTab, setActiveTab] = useState<
    'categories' | 'goods' | 'funnelText' | 'payments' | 'wechat' | 'backup'
  >('categories');
  const [goodsCategoryFilter, setGoodsCategoryFilter] = useState<string>('全部');
  const [goodsSearchQuery, setGoodsSearchQuery] = useState('');
  const [saveToast, setSaveToast] = useState(false);

  // 分类编辑临时状态
  const [newCategoryInput, setNewCategoryInput] = useState('');

  // 新增货物表单状态
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<string>('戒指');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdKey, setNewProdKey] = useState('');
  const [newProdImage, setNewProdImage] = useState('');

  if (!isOpen) return null;

  // 保存所有全局设置
  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  // 处理新增货物本地图片上传
  const handleNewProdImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setNewProdImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // 处理商家微信二维码上传
  const handleWechatQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, wechatQrUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  // 分类重命名逻辑 (同时同步关联的商品)
  const handleRenameCategory = (oldName: string, newName: string) => {
    if (!newName.trim() || newName.trim() === oldName) return;
    const trimmed = newName.trim();
    const currentList = formData.categoriesList && formData.categoriesList.length > 0
      ? formData.categoriesList
      : ['戒指', '信物', '飘萍'];
    const updatedList = currentList.map((c) => (c === oldName ? trimmed : c));
    setFormData((prev) => ({ ...prev, categoriesList: updatedList }));

    // 同步更新所有现有货物中的分类字段
    const updatedProducts = products.map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );
    onUpdateProducts(updatedProducts);
  };

  // 新增分类
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryInput.trim()) return;
    const trimmed = newCategoryInput.trim();
    const currentList = formData.categoriesList && formData.categoriesList.length > 0
      ? formData.categoriesList
      : ['戒指', '信物', '飘萍'];
    if (currentList.includes(trimmed)) {
      alert('分类已存在！');
      return;
    }
    const updatedList = [...currentList, trimmed];
    setFormData((prev) => ({ ...prev, categoriesList: updatedList }));
    setNewCategoryInput('');
  };

  // 删除分类
  const handleDeleteCategory = (catToDelete: string) => {
    const currentList = formData.categoriesList && formData.categoriesList.length > 0
      ? formData.categoriesList
      : ['戒指', '信物', '飘萍'];
    if (currentList.length <= 1) {
      alert('请至少保留一个分类！');
      return;
    }
    if (!window.confirm(`确定要移除分类【${catToDelete}】吗？对应货物将保留并归入默认分类。`)) return;
    const updatedList = currentList.filter((c) => c !== catToDelete);
    setFormData((prev) => ({ ...prev, categoriesList: updatedList }));
  };

  // 添加新货物
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) return;

    const newProd: Product = {
      id: `custom-${Date.now()}`,
      name: newProdName.trim(),
      price: parseFloat(newProdPrice) || 38,
      category: newProdCategory,
      description: newProdDesc.trim() || `${newProdCategory}系列专属虚拟秘宝，支持微信秒发`,
      unit: '件',
      badge: '新上架',
      image: newProdImage || undefined,
      inStock: true,
      digitalType: 'card_key',
      sampleKey: newProdKey.trim() || `KEY-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      deliveryInstructions: `已分配唯一数字密匙，在微信中可凭此卡密核验兑换。`,
    };

    onUpdateProducts([newProd, ...products]);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdDesc('');
    setNewProdKey('');
    setNewProdImage('');
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  // 删除货物
  const handleRemoveProduct = (id: string) => {
    onUpdateProducts(products.filter((p) => p.id !== id));
  };

  // 筛选货物列表
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = goodsCategoryFilter === '全部' || p.category === goodsCategoryFilter;
      const matchQuery =
        p.name.toLowerCase().includes(goodsSearchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(goodsSearchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, goodsCategoryFilter, goodsSearchQuery]);

  // 导出全量 JSON 数据
  const handleExportData = () => {
    const dataStr = JSON.stringify({ config: formData, products }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wechat-funnel-full-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 导入 JSON 数据
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.config) {
          setFormData(parsed.config);
          onSaveConfig(parsed.config);
        }
        if (Array.isArray(parsed.products)) {
          onUpdateProducts(parsed.products);
        }
        alert('数据导入成功！');
      } catch (err) {
        alert('JSON 文件格式解析失败，请检查文件！');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-4xl bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部标题栏 */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-400" />
              <span>全漏斗全要素可调中心 (Everything is Editable)</span>
            </h2>
            <p className="text-xs text-stone-300">
              分类重命名与增减 · 货物150件管理与传图 · 漏斗文案与按钮文字 · 支付与微信配置
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 导航标签卡 */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-6 gap-2 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            🏷️ 分类管理 (修改戒指/信物/飘萍)
          </button>
          <button
            onClick={() => setActiveTab('goods')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'goods'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            📦 货物库 ({products.length}件·传照片)
          </button>
          <button
            onClick={() => setActiveTab('funnelText')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'funnelText'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            📝 漏斗全页面文案与按钮
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'payments'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            💳 支付方式与币种设置
          </button>
          <button
            onClick={() => setActiveTab('wechat')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'wechat'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            💬 商家微信与二维码
          </button>
          <button
            onClick={() => setActiveTab('backup')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'backup'
                ? 'bg-white border-t border-x border-stone-200 text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            💾 备份与导入导出
          </button>
        </div>

        {/* 选项卡内容 */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: 分类自定义 (修改戒指/信物/飘萍名称与增删) */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                <h3 className="font-bold text-xs text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-700" />
                  <span>核心分类更名与自定义管理</span>
                </h3>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  您可以随意修改【<strong>戒指</strong>】、【<strong>信物</strong>】、【<strong>飘萍</strong>】的分类名称，或者添加任何新分类。更名后，原属于该分类的货物将自动同步更新分类名称！
                </p>
              </div>

              {/* 现有分类编辑卡片 */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-stone-800 uppercase">当前启用的商品分类</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(formData.categoriesList || ['戒指', '信物', '飘萍']).map((cat, idx) => (
                    <div key={idx} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-stone-500 font-mono">分类 #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="text-stone-400 hover:text-rose-600 transition-colors p-0.5"
                          title="删除此分类"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={cat}
                          onChange={(e) => handleRenameCategory(cat, e.target.value)}
                          className="w-full text-xs font-bold px-3 py-1.5 rounded-lg border border-stone-300 bg-white"
                        />
                      </div>
                      <div className="text-[11px] text-stone-500">
                        当前拥有 {products.filter((p) => p.category === cat).length} 件商品
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 新增分类表单 */}
              <form onSubmit={handleAddCategory} className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex items-center gap-3">
                <input
                  type="text"
                  placeholder="输入新的分类名称 (例如: 灵宝 / 阵盘 / 秘典)..."
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-lg hover:bg-stone-800 cursor-pointer shrink-0"
                >
                  + 新增分类
                </button>
              </form>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveStore}
                  className="px-5 py-2.5 bg-[#07C160] hover:bg-[#06ad56] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  保存分类设置
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: 货物库全量管理 (戒指 50 / 信物 50 / 飘萍 50) */}
          {activeTab === 'goods' && (
            <div className="space-y-6">
              {/* 快速添加新货物模块 */}
              <form onSubmit={handleAddProduct} className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xs text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-emerald-600" />
                    <span>快速上架新货物 (可直接上传产品照片)</span>
                  </h3>
                  <span className="text-[11px] text-stone-500">支持上传本地照片转 DataURL</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="货物名称"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  />
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                  >
                    {formData.categoriesList.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.5"
                    required
                    placeholder="售价 (RM 马币)"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                  />
                  <input
                    type="text"
                    placeholder="卡密 (可留空自动生成)"
                    value={newProdKey}
                    onChange={(e) => setNewProdKey(e.target.value)}
                    className="text-xs font-mono px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="货物简短说明..."
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  />

                  {/* 快捷上传照片 */}
                  <div className="flex items-center gap-2">
                    <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer">
                      <Image className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{newProdImage ? '已选择产品照片 ✓' : '上传产品照片 (本地文件)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewProdImageUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-stone-900 text-white text-xs font-bold rounded-lg hover:bg-stone-800 cursor-pointer shadow-xs"
                    >
                      + 确认上架
                    </button>
                  </div>
                </div>
              </form>

              {/* 货物分类筛选与搜索 */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['全部', ...formData.categoriesList].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGoodsCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        goodsCategoryFilter === cat
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {cat} ({cat === '全部' ? products.length : products.filter((p) => p.category === cat).length})
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="在库中搜索货物名称..."
                  value={goodsSearchQuery}
                  onChange={(e) => setGoodsSearchQuery(e.target.value)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-stone-300 bg-white max-w-xs"
                />
              </div>

              {/* 货物列表 */}
              <div className="border border-stone-200 rounded-xl overflow-hidden">
                <div className="bg-stone-100 px-4 py-2 text-xs font-bold text-stone-600 flex items-center justify-between">
                  <span>货物基本信息 ({filteredProducts.length} 件)</span>
                  <span>操作</span>
                </div>

                <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
                  {filteredProducts.map((p) => (
                    <div key={p.id} className="p-3 flex items-center justify-between gap-3 text-xs hover:bg-stone-50">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-stone-200 border border-stone-300 overflow-hidden shrink-0 flex items-center justify-center">
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] text-stone-400 font-bold">{p.category}</span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="font-bold text-stone-900 truncate flex items-center gap-1.5">
                            <span className="text-emerald-800 font-semibold">[{p.category}]</span>
                            <span>{p.name}</span>
                            {p.image && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1 rounded">有照片</span>}
                          </div>
                          <div className="text-[11px] text-stone-500 font-mono truncate">
                            售价: RM {p.price.toFixed(2)} · 卡密: {p.sampleKey || '默认'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onEditSingleProduct(p);
                          }}
                          className="px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          title="修改属性与上传产品照片"
                        >
                          <Edit2 className="w-3 h-3 text-emerald-600" />
                          <span>编辑/传照片</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveProduct(p.id)}
                          className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          title="删除此货物"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 重置预设 */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onResetCatalog}
                  className="flex items-center gap-1 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>恢复预设 150 件货物 (戒指50/信物50/飘萍50)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: 漏斗全流程所有标题与按钮文案 (所有包括标题均可在此统一编辑) */}
          {activeTab === 'funnelText' && (
            <form onSubmit={handleSaveStore} className="space-y-6">
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 font-medium flex items-center justify-between">
                <div>
                  <strong>💡 全站所有标题与文案统一管理中心：</strong>
                  <span> 您不仅可以在前台点击直接修改，也可以在此集中调整所有标题、副标题、标签及按钮！</span>
                </div>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold shrink-0 cursor-pointer shadow-xs ml-2"
                >
                  立即保存修改
                </button>
              </div>

              {/* 1. 顶部品牌与店铺标题 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>1. 店铺与顶部栏标题</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">店铺主名称 (Header Title)</label>
                    <input
                      type="text"
                      value={formData.storeName}
                      onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">顶部徽标标题 (Badge Text)</label>
                    <input
                      type="text"
                      value={formData.headerBadgeText}
                      onChange={(e) => setFormData({ ...formData, headerBadgeText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">店铺副标语 (Tagline)</label>
                    <input
                      type="text"
                      value={formData.storeTagline}
                      onChange={(e) => setFormData({ ...formData, storeTagline: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 2. 步骤条导航标题 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>2. 漏斗 3 大步骤导航标题与副标题</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-2 p-2.5 bg-white rounded-lg border border-stone-200">
                    <span className="text-[11px] font-bold text-emerald-800">步骤 1 导航文案</span>
                    <input
                      type="text"
                      placeholder="步骤1主标题"
                      value={formData.step1NavLabel}
                      onChange={(e) => setFormData({ ...formData, step1NavLabel: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-white font-bold"
                    />
                    <input
                      type="text"
                      placeholder="步骤1副说明"
                      value={formData.step1NavSubtitle}
                      onChange={(e) => setFormData({ ...formData, step1NavSubtitle: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-stone-50"
                    />
                  </div>

                  <div className="space-y-2 p-2.5 bg-white rounded-lg border border-stone-200">
                    <span className="text-[11px] font-bold text-emerald-800">步骤 2 导航文案</span>
                    <input
                      type="text"
                      placeholder="步骤2主标题"
                      value={formData.step2NavLabel}
                      onChange={(e) => setFormData({ ...formData, step2NavLabel: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-white font-bold"
                    />
                    <input
                      type="text"
                      placeholder="步骤2副说明"
                      value={formData.step2NavSubtitle}
                      onChange={(e) => setFormData({ ...formData, step2NavSubtitle: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-stone-50"
                    />
                  </div>

                  <div className="space-y-2 p-2.5 bg-white rounded-lg border border-stone-200">
                    <span className="text-[11px] font-bold text-emerald-800">步骤 3 导航文案</span>
                    <input
                      type="text"
                      placeholder="步骤3主标题"
                      value={formData.step3NavLabel}
                      onChange={(e) => setFormData({ ...formData, step3NavLabel: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-white font-bold"
                    />
                    <input
                      type="text"
                      placeholder="步骤3副说明"
                      value={formData.step3NavSubtitle}
                      onChange={(e) => setFormData({ ...formData, step3NavSubtitle: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 rounded-md border border-stone-300 bg-stone-50"
                    />
                  </div>
                </div>
              </div>

              {/* 3. 步骤 1 选购页标题与按钮 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>3. 步骤 1 货物选购页标题与按钮</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">选购横幅大标题 (Hero Title)</label>
                    <input
                      type="text"
                      value={formData.step1HeroTitle}
                      onChange={(e) => setFormData({ ...formData, step1HeroTitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">选购横幅副标题 (Hero Subtitle)</label>
                    <input
                      type="text"
                      value={formData.step1HeroSubtitle}
                      onChange={(e) => setFormData({ ...formData, step1HeroSubtitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">商品选购区标题 (Catalog Title)</label>
                    <input
                      type="text"
                      value={formData.catalogSectionTitle || '现货虚拟货物选购清单'}
                      onChange={(e) => setFormData({ ...formData, catalogSectionTitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">搜索框提示词 (Search Placeholder)</label>
                    <input
                      type="text"
                      value={formData.searchPlaceholder}
                      onChange={(e) => setFormData({ ...formData, searchPlaceholder: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">加购按钮文字 (Add Button)</label>
                    <input
                      type="text"
                      value={formData.addToCartButtonText}
                      onChange={(e) => setFormData({ ...formData, addToCartButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">已加购成功文字 (Added Button)</label>
                    <input
                      type="text"
                      value={formData.addedToCartButtonText}
                      onChange={(e) => setFormData({ ...formData, addedToCartButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">底部浮条已选提示语 (Sticky Bar Text)</label>
                    <input
                      type="text"
                      value={formData.stickyBarText}
                      onChange={(e) => setFormData({ ...formData, stickyBarText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">底部浮条下一步按钮文字 (Sticky Button)</label>
                    <input
                      type="text"
                      value={formData.stickyBarButtonText}
                      onChange={(e) => setFormData({ ...formData, stickyBarButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* 4. 步骤 2 买家信息表单所有标题与输入框标签 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>4. 步骤 2 买家信息表单所有标题与字段标签</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">步骤 2 主标题 (Step 2 Title)</label>
                    <input
                      type="text"
                      value={formData.step2Title}
                      onChange={(e) => setFormData({ ...formData, step2Title: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">步骤 2 副标题 (Step 2 Subtitle)</label>
                    <input
                      type="text"
                      value={formData.step2Subtitle}
                      onChange={(e) => setFormData({ ...formData, step2Subtitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">买家微信号输入框标题 (WeChat ID Label)</label>
                    <input
                      type="text"
                      value={formData.customerWechatLabel}
                      onChange={(e) => setFormData({ ...formData, customerWechatLabel: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold text-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">买家微信号占位符 (Placeholder)</label>
                    <input
                      type="text"
                      value={formData.customerWechatPlaceholder}
                      onChange={(e) => setFormData({ ...formData, customerWechatPlaceholder: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">买家称呼标签 (Customer Name Label)</label>
                    <input
                      type="text"
                      value={formData.customerNameLabel}
                      onChange={(e) => setFormData({ ...formData, customerNameLabel: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">目标游戏账号/UID标签 (Target Account Label)</label>
                    <input
                      type="text"
                      value={formData.customerAccountLabel}
                      onChange={(e) => setFormData({ ...formData, customerAccountLabel: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">订单特别备注标签 (Notes Label)</label>
                    <input
                      type="text"
                      value={formData.notesLabel}
                      onChange={(e) => setFormData({ ...formData, notesLabel: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">支付方式区域标题 (Payment Title)</label>
                    <input
                      type="text"
                      value={formData.paymentSectionTitle}
                      onChange={(e) => setFormData({ ...formData, paymentSectionTitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">表单提交确认按钮文字 (Submit Button)</label>
                    <input
                      type="text"
                      value={formData.step2SubmitButtonText}
                      onChange={(e) => setFormData({ ...formData, step2SubmitButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold text-emerald-800"
                    />
                  </div>
                </div>
              </div>

              {/* 5. 步骤 3 微信发货清单页标题与按钮 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>5. 步骤 3 微信自动发货清单页标题与按钮</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">步骤 3 主标题 (Step 3 Title)</label>
                    <input
                      type="text"
                      value={formData.step3Title}
                      onChange={(e) => setFormData({ ...formData, step3Title: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">步骤 3 副标题 (Step 3 Subtitle)</label>
                    <input
                      type="text"
                      value={formData.step3Subtitle}
                      onChange={(e) => setFormData({ ...formData, step3Subtitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">发货状态通知提示词 (Notice)</label>
                    <input
                      type="text"
                      value={formData.dispatchNoticeText}
                      onChange={(e) => setFormData({ ...formData, dispatchNoticeText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">卡密/凭据区域标题 (Key Section Title)</label>
                    <input
                      type="text"
                      value={formData.keySectionTitle}
                      onChange={(e) => setFormData({ ...formData, keySectionTitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">一键打开微信按钮文案 (Launch WeChat)</label>
                    <input
                      type="text"
                      value={formData.launchWechatButtonText}
                      onChange={(e) => setFormData({ ...formData, launchWechatButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold text-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">一键复制清单按钮文案 (Copy Button)</label>
                    <input
                      type="text"
                      value={formData.copyMessageButtonText}
                      onChange={(e) => setFormData({ ...formData, copyMessageButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">复制商家微信按钮文案</label>
                    <input
                      type="text"
                      value={formData.copyWechatIdButtonText}
                      onChange={(e) => setFormData({ ...formData, copyWechatIdButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">扫一扫码按钮文案</label>
                    <input
                      type="text"
                      value={formData.scanQrButtonText}
                      onChange={(e) => setFormData({ ...formData, scanQrButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">微信发货单抬头行 (Header)</label>
                    <input
                      type="text"
                      value={formData.wechatMessageHeader}
                      onChange={(e) => setFormData({ ...formData, wechatMessageHeader: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">微信发货单底部寄语 (Footer)</label>
                    <input
                      type="text"
                      value={formData.wechatMessageFooter}
                      onChange={(e) => setFormData({ ...formData, wechatMessageFooter: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 6. 购物车抽屉标题与文案 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>6. 购物车抽屉标题与文案</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">购物车抽屉主标题 (Cart Title)</label>
                    <input
                      type="text"
                      value={formData.cartDrawerTitle}
                      onChange={(e) => setFormData({ ...formData, cartDrawerTitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">购物车副标题单位文案</label>
                    <input
                      type="text"
                      value={formData.cartDrawerSubtitle}
                      onChange={(e) => setFormData({ ...formData, cartDrawerSubtitle: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">免运费/自动发货通知文案</label>
                    <input
                      type="text"
                      value={formData.cartFreeShippingText}
                      onChange={(e) => setFormData({ ...formData, cartFreeShippingText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">空购物车提示文案</label>
                    <input
                      type="text"
                      value={formData.cartEmptyText}
                      onChange={(e) => setFormData({ ...formData, cartEmptyText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">购物车前往结算按钮文案</label>
                    <input
                      type="text"
                      value={formData.cartCheckoutButtonText}
                      onChange={(e) => setFormData({ ...formData, cartCheckoutButtonText: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold cursor-pointer shadow-md"
                >
                  保存所有标题与文案设置
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: 支付方式与收款 */}
          {activeTab === 'payments' && (
            <form onSubmit={handleSaveStore} className="space-y-4">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase">结算货币与收款凭据</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">货币符号 (Currency Symbol)</label>
                    <input
                      type="text"
                      value={formData.currencySymbol}
                      onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
                      className="w-full text-xs font-bold px-3 py-2 rounded-lg border border-stone-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">DuitNow / 收款信息展示</label>
                    <input
                      type="text"
                      value={formData.duitnowInfo || ''}
                      onChange={(e) => setFormData({ ...formData, duitnowInfo: e.target.value })}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* 逐个编辑支付方式标签 */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-stone-900 uppercase">付款方式展示与开关</h4>
                {formData.paymentMethods?.map((pm, idx) => (
                  <div key={pm.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={pm.enabled}
                      onChange={(e) => {
                        const updated = [...formData.paymentMethods];
                        updated[idx].enabled = e.target.checked;
                        setFormData({ ...formData, paymentMethods: updated });
                      }}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={pm.label}
                        onChange={(e) => {
                          const updated = [...formData.paymentMethods];
                          updated[idx].label = e.target.value;
                          setFormData({ ...formData, paymentMethods: updated });
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg border border-stone-300 bg-white"
                      />
                      <input
                        type="text"
                        value={pm.subtext}
                        onChange={(e) => {
                          const updated = [...formData.paymentMethods];
                          updated[idx].subtext = e.target.value;
                          setFormData({ ...formData, paymentMethods: updated });
                        }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-600"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#07C160] hover:bg-[#06ad56] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  保存支付设置
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: 商家微信与二维码 */}
          {activeTab === 'wechat' && (
            <form onSubmit={handleSaveStore} className="space-y-4">
              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-3">
                <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#07C160]" />
                  <span>商家接收微信号 (WeChat ID)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.merchantWechatId}
                  onChange={(e) => setFormData({ ...formData, merchantWechatId: e.target.value })}
                  placeholder="例如: angelalaw2408"
                  className="w-full text-sm font-mono px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white font-bold text-stone-900"
                />
                <p className="text-[11px] text-stone-600">
                  当前绑定微信号为 <strong>{formData.merchantWechatId}</strong>。
                </p>
              </div>

              {/* 微信二维码上传 */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <label className="block text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>商家微信联系二维码 (支持本地直接上传照片)</span>
                </label>

                <div className="flex items-center gap-3">
                  {formData.wechatQrUrl && (
                    <img
                      src={formData.wechatQrUrl}
                      alt="商家二维码"
                      className="w-16 h-16 rounded-lg object-cover border border-stone-300"
                    />
                  )}
                  <label className="flex items-center gap-1.5 px-4 py-2 bg-white border border-stone-300 rounded-lg text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>上传我的微信二维码照片</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleWechatQrUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* 店铺名与宣传语 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">店铺名称</label>
                  <input
                    type="text"
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-stone-300 bg-stone-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">店铺标语</label>
                  <input
                    type="text"
                    value={formData.storeTagline}
                    onChange={(e) => setFormData({ ...formData, storeTagline: e.target.value })}
                    className="w-full text-xs px-3.5 py-2 rounded-lg border border-stone-300 bg-stone-50"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#07C160] hover:bg-[#06ad56] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  保存微信设置
                </button>
              </div>
            </form>
          )}

          {/* TAB 6: 备份与导入导出 */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>导出全量数据 (含所有分类、货物照片、卡密与自定义文案)</span>
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  将当前整个漏斗的所有设置一键下载为 JSON 文件保存至本地，随时可恢复。
                </p>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-lg hover:bg-stone-800 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>立即导出全量 JSON 备份</span>
                </button>
              </div>

              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <h4 className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>导入恢复 JSON 数据</span>
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  选择备份文件，一键恢复全部设置。
                </p>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>选择 JSON 备份文件导入</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
