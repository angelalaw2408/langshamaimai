import { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { FunnelStepper } from './components/FunnelStepper';
import { CatalogSection } from './components/CatalogSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductEditModal } from './components/ProductEditModal';
import { CartDrawer } from './components/CartDrawer';
import { CartSummaryBar } from './components/CartSummaryBar';
import { CustomerDetailsStep } from './components/CustomerDetailsStep';
import { WeChatDispatchStep } from './components/WeChatDispatchStep';
import { MerchantConfigModal } from './components/MerchantConfigModal';
import {
  Product,
  CartItem,
  CustomerDetails,
  StoreConfig,
  ProductVariant,
} from './types';
import { DEFAULT_STORE_CONFIG, INITIAL_VIRTUAL_PRODUCTS } from './data/virtualGoodsCatalog';
import { generateKeyForProduct } from './utils/orderMessaging';

function generateRandomOrderId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'WX-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${result}${Math.floor(100 + Math.random() * 900)}`;
}

export default function App() {
  // 商家微信与全漏斗配置 (默认微信号 angelalaw2408，结算马币 RM)
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem('virt_funnel_store_config_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_STORE_CONFIG,
          ...parsed,
          categoriesList:
            parsed.categoriesList && Array.isArray(parsed.categoriesList) && parsed.categoriesList.length > 0
              ? parsed.categoriesList
              : DEFAULT_STORE_CONFIG.categoriesList,
        };
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_STORE_CONFIG;
  });

  // 150 个虚拟货物 (50 戒指, 50 信物, 50 飘萍)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('virt_funnel_products_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 100) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_VIRTUAL_PRODUCTS;
  });

  // 步骤进度: 1 = 挑选货物, 2 = 填写微信号, 3 = 微信自动发货
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // 全站可编辑模式开关 (一键开启随时编辑所有文案与商品)
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // 购物车清单
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('virt_funnel_cart_v4');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        cartItemId: 'init-virt-1',
        product: INITIAL_VIRTUAL_PRODUCTS[0],
        quantity: 1,
        selectedVariant: INITIAL_VIRTUAL_PRODUCTS[0].variants?.options[0],
        generatedKey: INITIAL_VIRTUAL_PRODUCTS[0].sampleKey || 'RING-2026-001-DEMO',
      },
    ];
  });

  // 买家信息
  const [customer, setCustomer] = useState<CustomerDetails>(() => {
    return {
      name: '',
      wechatId: '',
      phone: '',
      countryCode: '+60',
      email: '',
      targetAccount: '',
      notes: '',
      paymentMethod: 'duitnow',
      preferredPlatform: 'wechat',
    };
  });

  // 订单编号
  const [orderId, setOrderId] = useState<string>(() => generateRandomOrderId());

  // 弹窗状态
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isMerchantModalOpen, setIsMerchantModalOpen] = useState(false);

  // 本地存储持久化
  useEffect(() => {
    try {
      localStorage.setItem('virt_funnel_store_config_v4', JSON.stringify(storeConfig));
    } catch (e) {
      console.error(e);
    }
  }, [storeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('virt_funnel_products_v4', JSON.stringify(products));
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('virt_funnel_cart_v4', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // 已选货物数量统计
  const cartQuantitiesMap = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      map[item.product.id] = (map[item.product.id] || 0) + item.quantity;
    });
    return map;
  }, [cart]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // 加购操作
  const handleAddToCart = (
    product: Product,
    variant?: ProductVariant,
    quantity: number = 1,
    targetAccount?: string
  ) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedVariant?.id === variant?.id &&
          (item.targetAccount || '') === (targetAccount || '')
      );

      if (existingIndex >= 0) {
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      const generatedKey = generateKeyForProduct(product.name, product.category, prevCart.length);
      const newItem: CartItem = {
        cartItemId: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        product,
        quantity,
        selectedVariant: variant,
        targetAccount,
        generatedKey,
      };
      return [...prevCart, newItem];
    });
  };

  // 保存单项商品修改 (含照片更新)
  const handleSaveEditedProduct = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    // 同步更新购物车中对应的商品数据
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === updatedProduct.id
          ? { ...item, product: updatedProduct }
          : item
      )
    );
  };

  // 修改数量
  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item
      )
    );
  };

  // 移除单品
  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  // 清空清单
  const handleClearCart = () => {
    setCart([]);
  };

  // 开启新订单
  const handleStartNewOrder = () => {
    setCart([]);
    setOrderId(generateRandomOrderId());
    setCurrentStep(1);
  };

  // 重置 150 个货物目录与默认配置
  const handleResetCatalog = () => {
    setProducts(INITIAL_VIRTUAL_PRODUCTS);
    setStoreConfig(DEFAULT_STORE_CONFIG);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 pb-16 sm:pb-20">
      {/* 顶部导航栏 */}
      <Header
        storeConfig={storeConfig}
        cartCount={totalCartCount}
        activeStep={currentStep}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode(!isEditMode)}
        onStepChange={(step) => {
          if ((step === 2 || step === 3) && cart.length === 0) {
            setIsCartDrawerOpen(true);
            return;
          }
          setCurrentStep(step);
        }}
        onOpenMerchantSettings={() => setIsMerchantModalOpen(true)}
        onOpenCartDrawer={() => setIsCartDrawerOpen(true)}
        onUpdateStoreConfig={(updated) => {
          setStoreConfig((prev) => ({ ...prev, ...updated }));
        }}
      />

      {/* 步骤条指示器 */}
      <FunnelStepper
        currentStep={currentStep}
        storeConfig={storeConfig}
        onStepClick={(step) => setCurrentStep(step)}
        canProceedToStep2={cart.length > 0}
        canProceedToStep3={cart.length > 0}
        isEditMode={isEditMode}
        onUpdateStoreConfig={(updated) => {
          setStoreConfig((prev) => ({ ...prev, ...updated }));
        }}
      />

      {/* 主界面内容区 */}
      <main className="flex-1">
        {currentStep === 1 && (
          <CatalogSection
            products={products}
            storeConfig={storeConfig}
            cartQuantitiesMap={cartQuantitiesMap}
            isEditMode={isEditMode}
            onAddToCart={handleAddToCart}
            onOpenDetails={(p) => setDetailModalProduct(p)}
            onEditProduct={(p) => setEditingProduct(p)}
            onOpenMerchantSettings={() => setIsMerchantModalOpen(true)}
            onUpdateCategories={(newCats) => {
              setStoreConfig((prev) => ({ ...prev, categoriesList: newCats }));
            }}
            onUpdateStoreConfig={(updated) => {
              setStoreConfig((prev) => ({ ...prev, ...updated }));
            }}
          />
        )}

        {currentStep === 2 && (
          <CustomerDetailsStep
            customer={customer}
            onChangeCustomer={(updates) =>
              setCustomer((prev) => ({ ...prev, ...updates }))
            }
            cart={cart}
            storeConfig={storeConfig}
            onBack={() => setCurrentStep(1)}
            onProceed={() => setCurrentStep(3)}
            isEditMode={isEditMode}
            onUpdateStoreConfig={(updated) => {
              setStoreConfig((prev) => ({ ...prev, ...updated }));
            }}
          />
        )}

        {currentStep === 3 && (
          <WeChatDispatchStep
            cart={cart}
            customer={customer}
            storeConfig={storeConfig}
            orderId={orderId}
            onBackToEdit={() => setCurrentStep(2)}
            onStartNewOrder={handleStartNewOrder}
            isEditMode={isEditMode}
            onUpdateStoreConfig={(updated) => {
              setStoreConfig((prev) => ({ ...prev, ...updated }));
            }}
          />
        )}
      </main>

      {/* 第 1 步底部悬浮清单提示条 */}
      {currentStep === 1 && (
        <CartSummaryBar
          cart={cart}
          storeConfig={storeConfig}
          onOpenCartDrawer={() => setIsCartDrawerOpen(true)}
          onProceedToDelivery={() => setCurrentStep(2)}
          onDirectToSummary={() => setCurrentStep(3)}
          isEditMode={isEditMode}
          onUpdateStoreConfig={(updated) => {
            setStoreConfig((prev) => ({ ...prev, ...updated }));
          }}
        />
      )}

      {/* 快捷编辑模式浮动提示指示器 */}
      {isEditMode && (
        <aside
          aria-label="快捷编辑模式提示"
          className="fixed bottom-14 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 bg-stone-900/95 text-white border-2 border-amber-400 px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="font-bold text-amber-300">编辑模式开启中：</span>
            <span className="text-stone-200 hidden sm:inline">页面上所有标题、副标题、文案均可点击直接修改</span>
          </div>
          <button
            type="button"
            onClick={() => setIsMerchantModalOpen(true)}
            className="text-xs px-2.5 py-1 bg-amber-400 text-stone-950 font-bold rounded-full hover:bg-amber-300 transition-colors cursor-pointer"
          >
            打开全量设置
          </button>
          <button
            type="button"
            onClick={() => setIsEditMode(false)}
            className="text-xs px-2.5 py-1 bg-stone-800 text-stone-300 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            退出编辑
          </button>
        </aside>
      )}

      {/* 货物详情弹窗 */}
      <ProductDetailModal
        product={detailModalProduct}
        currencySymbol={storeConfig.currencySymbol}
        onClose={() => setDetailModalProduct(null)}
        onAddToCart={handleAddToCart}
        onEditProduct={(p) => setEditingProduct(p)}
      />

      {/* 单件货物编辑与照片上传弹窗 */}
      <ProductEditModal
        product={editingProduct}
        isOpen={!!editingProduct}
        categoriesList={storeConfig.categoriesList}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveEditedProduct}
      />

      {/* 购物车抽屉 */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        storeConfig={storeConfig}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartDrawerOpen(false);
          setCurrentStep(2);
        }}
        onDirectToSummary={() => {
          setIsCartDrawerOpen(false);
          setCurrentStep(3);
        }}
        isEditMode={isEditMode}
        onUpdateStoreConfig={(updated) => {
          setStoreConfig((prev) => ({ ...prev, ...updated }));
        }}
      />

      {/* 商家全漏斗设置中心 */}
      <MerchantConfigModal
        isOpen={isMerchantModalOpen}
        onClose={() => setIsMerchantModalOpen(false)}
        config={storeConfig}
        onSaveConfig={setStoreConfig}
        products={products}
        onUpdateProducts={setProducts}
        onResetCatalog={handleResetCatalog}
        onEditSingleProduct={(p) => setEditingProduct(p)}
      />
    </div>
  );
}
