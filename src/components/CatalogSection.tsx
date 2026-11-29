import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  Plus,
  Gem,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
} from 'lucide-react';
import { Product, ProductVariant, StoreConfig } from '../types';
import { ProductCard } from './ProductCard';
import { EditableText } from './EditableText';

interface CatalogSectionProps {
  products: Product[];
  storeConfig: StoreConfig;
  cartQuantitiesMap: Record<string, number>;
  isEditMode: boolean;
  onAddToCart: (product: Product, variant?: ProductVariant, quantity?: number, targetAccount?: string) => void;
  onOpenDetails: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onOpenMerchantSettings: () => void;
  onUpdateCategories: (categories: string[]) => void;
  onUpdateStoreConfig: (updated: Partial<StoreConfig>) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  storeConfig,
  cartQuantitiesMap,
  isEditMode,
  onAddToCart,
  onOpenDetails,
  onEditProduct,
  onOpenMerchantSettings,
  onUpdateCategories,
  onUpdateStoreConfig,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(50);

  // 动态读取分类列表，确保全量可调并具备兜底安全性
  const activeCategoriesList = useMemo(() => {
    return storeConfig.categoriesList && Array.isArray(storeConfig.categoriesList) && storeConfig.categoriesList.length > 0
      ? storeConfig.categoriesList
      : ['戒指', '信物', '飘萍'];
  }, [storeConfig.categoriesList]);

  const categories = useMemo(() => {
    return ['全部', ...activeCategoriesList];
  }, [activeCategoriesList]);

  // 计算各分类数量
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 全部: products.length };
    activeCategoriesList.forEach((c) => {
      counts[c] = 0;
    });
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products, activeCategoriesList]);

  // 筛选与排序
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory =
          selectedCategory === '全部' || p.category === selectedCategory;
        const matchesQuery =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return 0;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  // 分页数据
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  // 分类增删改的优雅内联状态 (杜绝 window.prompt / alert)
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);

  // 即时更名分类
  const handleStartRename = (oldCat: string) => {
    setEditingCategory(oldCat);
    setEditingCategoryName(oldCat);
  };

  const handleConfirmRename = () => {
    if (!editingCategory) return;
    const trimmed = editingCategoryName.trim();
    if (!trimmed || trimmed === editingCategory) {
      setEditingCategory(null);
      return;
    }
    const updatedList = activeCategoriesList.map((c) => (c === editingCategory ? trimmed : c));
    onUpdateCategories(updatedList);
    if (selectedCategory === editingCategory) {
      setSelectedCategory(trimmed);
    }
    setEditingCategory(null);
  };

  // 即时添加新分类
  const handleConfirmAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setIsAddingCategory(false);
      return;
    }
    if (activeCategoriesList.includes(trimmed)) {
      setNewCategoryName('');
      setIsAddingCategory(false);
      return;
    }
    onUpdateCategories([...activeCategoriesList, trimmed]);
    setSelectedCategory(trimmed);
    setNewCategoryName('');
    setIsAddingCategory(false);
  };

  // 即时删除分类
  const handleConfirmDelete = (catToDelete: string) => {
    const updatedList = activeCategoriesList.filter((c) => c !== catToDelete);
    onUpdateCategories(updatedList);
    if (selectedCategory === catToDelete) {
      setSelectedCategory('全部');
    }
    setDeletingCategory(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* 虚拟商品专营店横幅 */}
      <div className="relative rounded-2xl bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 text-stone-100 p-6 sm:p-10 overflow-hidden border border-stone-800 shadow-md">
        <div className="absolute -right-16 -bottom-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest flex-wrap">
            <Gem className="w-4 h-4 shrink-0" />
            <span>{activeCategoriesList.join(' · ')} · 微信全自动发货漏斗</span>
            {isEditMode && (
              <span className="bg-amber-400 text-stone-950 font-bold px-2 py-0.5 rounded text-[10px] animate-pulse">
                全站标题与货物可随时编辑
              </span>
            )}
          </div>

          <div className="group relative">
            <EditableText
              value={storeConfig.step1HeroTitle}
              onSave={(val) => onUpdateStoreConfig({ step1HeroTitle: val })}
              isEditMode={isEditMode}
              tag="h1"
              className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight cursor-pointer"
              titleTip="点击直接修改选购大标题"
            />
          </div>

          <div className="group relative">
            <EditableText
              value={storeConfig.step1HeroSubtitle}
              onSave={(val) => onUpdateStoreConfig({ step1HeroSubtitle: val })}
              isEditMode={isEditMode}
              multiline
              tag="p"
              className="text-stone-300 text-xs sm:text-sm leading-relaxed cursor-pointer"
              titleTip="点击直接修改选购副标题"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>全量 150 件货物支持随时微调与上传照片</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>商家微信: <strong className="text-white font-mono">{storeConfig.merchantWechatId}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>结算币种: {storeConfig.currencySymbol}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 分类体系栏 (支持在页面上直接更名与增删分类) */}
      <div className="space-y-4">
        {/* 分类标题栏 */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <EditableText
              value={storeConfig.catalogSectionTitle || '现货虚拟货物选购清单'}
              onSave={(val) => onUpdateStoreConfig({ catalogSectionTitle: val })}
              isEditMode={isEditMode}
              tag="h2"
              className="text-base sm:text-lg font-bold text-stone-900 cursor-pointer"
              titleTip="点击修改商品区标题"
            />
            <span className="text-xs text-stone-400 font-medium hidden md:inline">
              (三大类目各50件 · 现货齐全)
            </span>
          </div>

          {/* 快捷管理按钮 */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              onClick={onOpenMerchantSettings}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>全量管理 150 货物 / 加新货</span>
            </button>
          </div>
        </div>

        {/* 分类选项卡 */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-wrap">
          {categories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const isSelected = selectedCategory === cat;
            return (
              <div key={cat} className="relative group/tab flex items-center">
                <button
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                    isSelected
                      ? 'bg-stone-900 text-white shadow-xs ring-1 ring-stone-900'
                      : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>

                {/* 编辑模式下的分类更名与删除操作 */}
                {isEditMode && cat !== '全部' && (
                  <div className="flex items-center gap-0.5 ml-1 bg-white border border-stone-300 rounded-lg p-0.5 shadow-2xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartRename(cat);
                      }}
                      className="p-1 text-stone-600 hover:text-amber-600 transition-colors cursor-pointer"
                      title={`更名分类【${cat}】`}
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingCategory(cat);
                      }}
                      className="p-1 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title={`删除分类【${cat}】`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* 编辑模式下允许直接添加分类 */}
          {isEditMode && !isAddingCategory && (
            <button
              type="button"
              onClick={() => setIsAddingCategory(true)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增分类</span>
            </button>
          )}

          {/* 新增分类内联输入框 */}
          {isAddingCategory && (
            <div className="flex items-center gap-1.5 p-1 bg-amber-50 border border-amber-300 rounded-xl">
              <input
                type="text"
                autoFocus
                placeholder="新分类名..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmAddCategory();
                  if (e.key === 'Escape') setIsAddingCategory(false);
                }}
                className="px-2 py-1 text-xs bg-white border border-stone-300 rounded-lg w-28 text-stone-900 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={handleConfirmAddCategory}
                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                添加
              </button>
              <button
                type="button"
                onClick={() => setIsAddingCategory(false)}
                className="px-2 py-1 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg text-xs cursor-pointer"
              >
                取消
              </button>
            </div>
          )}
        </div>

        {/* 分类更名弹出层 */}
        {editingCategory && (
          <div className="p-3 bg-amber-50 border-2 border-amber-400 rounded-xl flex items-center justify-between gap-3 text-xs shadow-sm">
            <div className="flex items-center gap-2 flex-1">
              <span className="font-bold text-amber-950">更名分类【{editingCategory}】为：</span>
              <input
                type="text"
                autoFocus
                value={editingCategoryName}
                onChange={(e) => setEditingCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmRename();
                  if (e.key === 'Escape') setEditingCategory(null);
                }}
                className="px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-stone-900 font-bold max-w-xs focus:outline-hidden"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmRename}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
              >
                保存更名
              </button>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg cursor-pointer"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 分类删除确认弹出层 */}
        {deletingCategory && (
          <div className="p-3 bg-rose-50 border-2 border-rose-300 rounded-xl flex items-center justify-between gap-3 text-xs shadow-sm">
            <span className="text-rose-900 font-bold">
              确定要移除分类【{deletingCategory}】吗？(该分类下的货物仍将保留)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleConfirmDelete(deletingCategory)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg cursor-pointer"
              >
                确认删除
              </button>
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg cursor-pointer"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 搜索与排序 */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder={storeConfig.searchPlaceholder || '搜索货物名称、描述、价格...'}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-white shadow-2xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs text-stone-500 font-semibold">
              <span className="hidden sm:inline">每页:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="text-xs font-semibold bg-white border border-stone-200 rounded-lg px-2.5 py-2 text-stone-800 shadow-2xs focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                <option value={24}>每页 24 件</option>
                <option value={50}>每页 50 件 (单类全显)</option>
                <option value={150}>全部 150 件</option>
              </select>
            </div>

            <label htmlFor="sort-by" className="text-xs text-stone-500 font-semibold flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>排序:</span>
            </label>
            <select
              id="sort-by"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              className="text-xs font-semibold bg-white border border-stone-200 rounded-lg px-2.5 py-2 text-stone-800 shadow-2xs focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="featured">默认次序</option>
              <option value="price-asc">价格: 低至高</option>
              <option value="price-desc">价格: 高至低</option>
            </select>
          </div>
        </div>
      </div>

      {/* 货物展示网格 */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-stone-200 p-8 space-y-3">
          <Sparkles className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-bold text-stone-800 text-base">未找到匹配的货物</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            请尝试调整搜索关键词或重置分类筛选。
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('全部');
            }}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-4 cursor-pointer"
          >
            重置筛选
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginatedProducts.map((product) => {
              const qty = cartQuantitiesMap[product.id] || 0;
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencySymbol={storeConfig.currencySymbol}
                  cartQuantity={qty}
                  isEditMode={isEditMode}
                  onAddToCart={(prod, variant, quantity) =>
                    onAddToCart(prod, variant, quantity)
                  }
                  onOpenDetails={onOpenDetails}
                  onEditProduct={onEditProduct}
                />
              );
            })}
          </div>

          {/* 分页控制器 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-stone-200 pt-5 mt-6 text-xs text-stone-600">
              <div>
                显示第 <strong>{(currentPage - 1) * pageSize + 1}</strong> 至{' '}
                <strong>{Math.min(currentPage * pageSize, filteredProducts.length)}</strong> 件，共{' '}
                <strong>{filteredProducts.length}</strong> 件商品
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white disabled:opacity-40 hover:bg-stone-50 flex items-center gap-1 font-semibold cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>上一页</span>
                </button>

                <span className="px-3 py-1.5 font-bold text-stone-900">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white disabled:opacity-40 hover:bg-stone-50 flex items-center gap-1 font-semibold cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>下一页</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
