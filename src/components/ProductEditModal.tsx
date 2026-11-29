import React, { useState, useEffect } from 'react';
import { X, Upload, Image, Trash2, Check, Sparkles } from 'lucide-react';
import { Product } from '../types';

interface ProductEditModalProps {
  product: Product | null;
  isOpen: boolean;
  categoriesList?: string[];
  onClose: () => void;
  onSave: (updatedProduct: Product) => void;
}

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  product,
  isOpen,
  categoriesList,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<Product | null>(product);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (product) {
      setFormData({ ...product });
      setImagePreview(product.image || '');
    }
  }, [product]);

  if (!isOpen || !formData) return null;

  // 处理本地图片文件上传
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setFormData((prev) => (prev ? { ...prev, image: result } : null));
    };
    reader.readAsDataURL(file);
  };

  // 清除图片
  const handleRemoveImage = () => {
    setImagePreview('');
    setFormData((prev) => (prev ? { ...prev, image: '' } : null));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onSave(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题栏 */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>编辑货物属性与上传产品照片</span>
            </h2>
            <p className="text-xs text-stone-300">
              支持直接上传本地实物/效果照片，调整价格与卡密说明
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 表单内容 */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* 照片上传专区 */}
          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
            <label className="block text-xs font-bold text-stone-900 uppercase tracking-wide flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Image className="w-4 h-4 text-emerald-600" />
                <span>产品照片管理 (添加/更换照片)</span>
              </span>
              <span className="text-[11px] text-stone-500 font-normal">支持手机相册/本地文件</span>
            </label>

            {/* 预览与上传按钮组合 */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* 图片预览窗口 */}
              <div className="relative w-28 h-28 rounded-xl bg-stone-200 border border-stone-300 overflow-hidden flex items-center justify-center shrink-0">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt={formData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2 text-stone-400">
                    <Image className="w-8 h-8 mx-auto stroke-[1.5]" />
                    <span className="text-[10px] block mt-1">暂无照片</span>
                  </div>
                )}

                {imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors shadow-xs"
                    title="移除照片"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* 上传操作 */}
              <div className="flex-1 w-full space-y-2">
                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>上传本地产品照片 (选择相册/电脑文件)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="text-[11px] text-stone-500 text-center">或者粘贴网络图片链接:</div>
                <input
                  type="text"
                  placeholder="https://...图片链接"
                  value={imagePreview.startsWith('data:') ? '(已上传本地图片)' : imagePreview}
                  onChange={(e) => {
                    if (!e.target.value.includes('(已上传')) {
                      setImagePreview(e.target.value);
                      setFormData((prev) => (prev ? { ...prev, image: e.target.value } : null));
                    }
                  }}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-300 bg-white"
                />
              </div>
            </div>
          </div>

          {/* 货物基础属性 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                货物名称
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                所属分类
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 font-bold"
              >
                {(categoriesList || ['戒指', '信物', '飘萍']).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                售价 (RM 马币)
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                }
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                徽章标签 (如: 热销珍品)
              </label>
              <input
                type="text"
                value={formData.badge || ''}
                onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                上架库存状态
              </label>
              <select
                value={formData.inStock ? 'true' : 'false'}
                onChange={(e) =>
                  setFormData({ ...formData, inStock: e.target.value === 'true' })
                }
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50"
              >
                <option value="true">在售 (有库存)</option>
                <option value="false">已售罄 (下架)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              商品描述说明
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              默认分配卡密 / 授权代码 (支持自动发货)
            </label>
            <input
              type="text"
              value={formData.sampleKey || ''}
              onChange={(e) => setFormData({ ...formData, sampleKey: e.target.value })}
              className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-stone-300 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              兑换与发货指引
            </label>
            <input
              type="text"
              value={formData.deliveryInstructions || ''}
              onChange={(e) =>
                setFormData({ ...formData, deliveryInstructions: e.target.value })
              }
              className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300 bg-stone-50"
            />
          </div>

          {/* 底部按钮 */}
          <div className="pt-4 border-t border-stone-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>保存货物修改</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
