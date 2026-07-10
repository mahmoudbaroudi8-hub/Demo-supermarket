import React, { useState, useEffect, useRef } from 'react';
import { Product, CartItem, Transaction, PurchaseOrder, Supplier, Customer, TransactionItem, StoreSettings, OfferItem } from './types';
import { INITIAL_PRODUCTS, INITIAL_SUPPLIERS, INITIAL_STORE_SETTINGS, INITIAL_CUSTOMERS } from './data';
import Header from './components/Header';
import TrialBanner from './components/TrialBanner';
import POSView from './components/POSView';
import InventoryView from './components/InventoryView';
import PurchasesView from './components/PurchasesView';
import AccountingView from './components/AccountingView';
import SuppliersView from './components/SuppliersView';
import CustomersView from './components/CustomersView';
import SettingsView from './components/SettingsView';
import InvoiceModal from './components/InvoiceModal';
import Login from './components/Login';
import { Sparkles, Zap, CheckCircle2, AlertTriangle, Monitor, Smartphone, Volume2, ShoppingBag, Database, CloudLightning, LogOut, Check, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { syncNetworkTime, getSecureNetworkTime } from './lib/networkTime';

export default function App() {
  // --- PWA Installation states ---
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA installation outcome: ${outcome}`);
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  // --- 0. Authentication & Local Tenant States ---
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string } | null>(() => {
    const saved = localStorage.getItem('tazaj_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isLoadingLocal, setIsLoadingLocal] = useState<boolean>(false);
  const [isSessionLoaded, setIsSessionLoaded] = useState<boolean>(false);

  // Demo Trial & Isolated Workspace States
  const [startCleanMode, setStartCleanMode] = useState<boolean>(true);
  const [trialStartedAt, setTrialStartedAt] = useState<number | null>(null);
  const [isTrialExpired, setIsTrialExpired] = useState<boolean>(false);

  // --- 1. Persistent State Management ---
  const [products, setProducts] = useState<Product[]>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_products`);
      return saved ? JSON.parse(saved) : [];
    }
    return INITIAL_PRODUCTS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_suppliers`);
      return saved ? JSON.parse(saved) : [];
    }
    return INITIAL_SUPPLIERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_customers`);
      return saved ? JSON.parse(saved) : [];
    }
    return INITIAL_CUSTOMERS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_transactions`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_purchases`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const savedUser = localStorage.getItem('tazaj_current_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      const saved = localStorage.getItem(`tazaj_tenant_${user.uid}_store_settings`);
      return saved ? JSON.parse(saved) : { ...INITIAL_STORE_SETTINGS, storeNameAr: user.email };
    }
    return INITIAL_STORE_SETTINGS;
  });

  // --- 2. Local Tenant Database Mappings & Auto-saving ---

  // Load and initialize tenant session locally
  useEffect(() => {
    if (!currentUser) {
      setIsSessionLoaded(false);
      return;
    }

    const loadSession = async () => {
      setIsLoadingLocal(true);
      try {
        const prefix = `tazaj_tenant_${currentUser.uid}_`;
        const storedStartedAt = localStorage.getItem(prefix + 'trial_started_at');
        const networkNow = await syncNetworkTime();

        if (!storedStartedAt) {
          // New local tenant registration
          localStorage.setItem(prefix + 'trial_started_at', networkNow.toString());
          localStorage.setItem(prefix + 'start_mode', startCleanMode ? 'clean' : 'demo');
          setTrialStartedAt(networkNow);

          if (startCleanMode) {
            setProducts([]);
            setSuppliers([]);
            setCustomers([]);
            setTransactions([]);
            setPurchaseOrders([]);
            const emptySettings = {
              ...INITIAL_STORE_SETTINGS,
              storeNameAr: currentUser.email,
              storeNameEn: 'Tazaj Mart Client'
            };
            setStoreSettings(emptySettings);

            localStorage.setItem(prefix + 'products', JSON.stringify([]));
            localStorage.setItem(prefix + 'suppliers', JSON.stringify([]));
            localStorage.setItem(prefix + 'customers', JSON.stringify([]));
            localStorage.setItem(prefix + 'transactions', JSON.stringify([]));
            localStorage.setItem(prefix + 'purchases', JSON.stringify([]));
            localStorage.setItem(prefix + 'store_settings', JSON.stringify(emptySettings));
          } else {
            setProducts(INITIAL_PRODUCTS);
            setSuppliers(INITIAL_SUPPLIERS);
            setCustomers(INITIAL_CUSTOMERS);
            setTransactions([]);
            setPurchaseOrders([]);
            const demoSettings = {
              ...INITIAL_STORE_SETTINGS,
              storeNameAr: currentUser.email
            };
            setStoreSettings(demoSettings);

            localStorage.setItem(prefix + 'products', JSON.stringify(INITIAL_PRODUCTS));
            localStorage.setItem(prefix + 'suppliers', JSON.stringify(INITIAL_SUPPLIERS));
            localStorage.setItem(prefix + 'customers', JSON.stringify(INITIAL_CUSTOMERS));
            localStorage.setItem(prefix + 'transactions', JSON.stringify([]));
            localStorage.setItem(prefix + 'purchases', JSON.stringify([]));
            localStorage.setItem(prefix + 'store_settings', JSON.stringify(demoSettings));
          }
          showToast(`📦 تم تأسيس داتا بيس محلية معزولة لمتجر [${currentUser.email}] بنجاح!`, 'success');
        } else {
          // Returning local tenant
          const startedAt = parseInt(storedStartedAt, 10);
          setTrialStartedAt(startedAt);

          const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
          if (networkNow >= startedAt + threeDaysMs) {
            setIsTrialExpired(true);
            setIsLoadingLocal(false);
            return;
          }

          const localProducts = localStorage.getItem(prefix + 'products');
          const localSuppliers = localStorage.getItem(prefix + 'suppliers');
          const localCustomers = localStorage.getItem(prefix + 'customers');
          const localTransactions = localStorage.getItem(prefix + 'transactions');
          const localPurchases = localStorage.getItem(prefix + 'purchases');
          const localSettings = localStorage.getItem(prefix + 'store_settings');

          if (localProducts) setProducts(JSON.parse(localProducts));
          else setProducts([]);

          if (localSuppliers) setSuppliers(JSON.parse(localSuppliers));
          else setSuppliers([]);

          if (localCustomers) setCustomers(JSON.parse(localCustomers));
          else setCustomers([]);

          if (localTransactions) setTransactions(JSON.parse(localTransactions));
          else setTransactions([]);

          if (localPurchases) setPurchaseOrders(JSON.parse(localPurchases));
          else setPurchaseOrders([]);

          if (localSettings) setStoreSettings(JSON.parse(localSettings));
          else {
            setStoreSettings({
              ...INITIAL_STORE_SETTINGS,
              storeNameAr: currentUser.email
            });
          }
          
          showToast(`📂 تم تحميل داتا بيس متجر [${currentUser.email}] بنجاح!`, 'success');
        }
        setIsSessionLoaded(true);
      } catch (err) {
        console.error('Local session init failed:', err);
        showToast('⚠️ فشل تهيئة البيانات المحلية. تحقق من اتصال الإنترنت وتوقيت جهازك.', 'warning');
      } finally {
        setIsLoadingLocal(false);
      }
    };

    loadSession();
  }, [currentUser]);

  // Save states to local tenant database on change
  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'products', JSON.stringify(products));
  }, [products, currentUser, isSessionLoaded]);

  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'suppliers', JSON.stringify(suppliers));
  }, [suppliers, currentUser, isSessionLoaded]);

  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'customers', JSON.stringify(customers));
  }, [customers, currentUser, isSessionLoaded]);

  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'transactions', JSON.stringify(transactions));
  }, [transactions, currentUser, isSessionLoaded]);

  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'purchases', JSON.stringify(purchaseOrders));
  }, [purchaseOrders, currentUser, isSessionLoaded]);

  useEffect(() => {
    if (!currentUser || !isSessionLoaded) return;
    const prefix = `tazaj_tenant_${currentUser.uid}_`;
    localStorage.setItem(prefix + 'store_settings', JSON.stringify(storeSettings));
  }, [storeSettings, currentUser, isSessionLoaded]);

  // Periodic dynamic global-clock verification (Anti-Tampering)
  useEffect(() => {
    if (!trialStartedAt) return;

    const checkExpiration = async () => {
      try {
        const networkNow = await syncNetworkTime();
        const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
        if (networkNow >= trialStartedAt + threeDaysMs) {
          setIsTrialExpired(true);
        }
      } catch (err) {
        console.error("Anti-Cheat network sync failed: ", err);
      }
    };

    // Check immediately and then every 30 seconds
    checkExpiration();
    const interval = setInterval(checkExpiration, 30000);
    return () => clearInterval(interval);
  }, [trialStartedAt]);

  // Automatically adjust active tab when user changes to respect role permissions
  useEffect(() => {
    if (currentUser) {
      if (currentUser.email === 'accountant@tazaj.com') {
        setActiveTab('accounting');
      } else if (currentUser.email === 'cashier@tazaj.com') {
        setActiveTab('pos');
      }
    }
  }, [currentUser]);

  // --- 3. Transient UI State ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'purchases' | 'accounting' | 'suppliers' | 'customers' | 'settings'>('pos');

  const [searchQuery, setSearchQuery] = useState('');
  
  // viewMode allows simulating desktop layout, mobile layout, or standard responsive CSS layout
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile' | 'responsive'>('responsive');
  
  // Selected transaction to view/print in InvoiceModal
  const [activeInvoice, setActiveInvoice] = useState<Transaction | null>(null);

  // Success Flash Toast Notification State (specifically optimized for rapid sales workflows)
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'warning' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'warning' | 'info' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const [isLoadingReset, setIsLoadingReset] = useState(false);

  const resetDemoData = async () => {
    if (!currentUser) return;
    setIsLoadingReset(true);
    try {
      const targetProducts = startCleanMode ? [] : INITIAL_PRODUCTS;
      const targetSuppliers = startCleanMode ? [] : INITIAL_SUPPLIERS;
      const targetCustomers = startCleanMode ? [] : INITIAL_CUSTOMERS;
      const targetSettings = {
        ...INITIAL_STORE_SETTINGS,
        storeNameAr: currentUser.email || INITIAL_STORE_SETTINGS.storeNameAr
      };

      const prefix = `tazaj_tenant_${currentUser.uid}_`;

      // 1. Reset local storage for the tenant
      localStorage.setItem(prefix + 'products', JSON.stringify(targetProducts));
      localStorage.setItem(prefix + 'suppliers', JSON.stringify(targetSuppliers));
      localStorage.setItem(prefix + 'customers', JSON.stringify(targetCustomers));
      localStorage.setItem(prefix + 'transactions', JSON.stringify([]));
      localStorage.setItem(prefix + 'purchases', JSON.stringify([]));
      localStorage.setItem(prefix + 'store_settings', JSON.stringify(targetSettings));

      // 2. Reset React states
      setProducts(targetProducts);
      setSuppliers(targetSuppliers);
      setCustomers(targetCustomers);
      setTransactions([]);
      setPurchaseOrders([]);
      setStoreSettings(targetSettings);

      showToast('🔄 تم إعادة تهيئة وتصفير قاعدة البيانات المحلية للديمو بنجاح!', 'success');
    } catch (err) {
      console.error('Reset database failed:', err);
      showToast('⚠️ تعذر إعادة ضبط البيانات المحلية.', 'warning');
    } finally {
      setIsLoadingReset(false);
    }
  };

  // --- 3. Core ERP Business Operations ---

  // Add product to the cart
  const addToCart = (product: Product) => {
    if (product.stock === 0) {
      showToast(`⚠️ عذراً، المنتج "${product.nameAr}" نفذ من المخزن بالكامل!`, 'warning');
      return;
    }

    const existingCartItem = cart.find((item) => item.product.id === product.id);
    if (existingCartItem) {
      if (existingCartItem.quantity >= product.stock) {
        showToast(`⚠️ الكمية المحددة بالسلة وصلت للحد الأقصى للرصيد المتاح بالمحل (${product.stock} وحدة)`, 'warning');
        return;
      }
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    showToast(`🛒 أضيف بنجاح: ${product.nameAr}`);
  };

  // Remove from cart
  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  // Update quantity inside the cart
  const updateCartQuantity = (productId: string, quantity: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (quantity > item.product.stock) {
      showToast(`⚠️ الحد الأقصى للمخزون المتوفر هو ${item.product.stock} وحدات`, 'warning');
      return;
    }

    setCart(
      cart.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
  };

  // QUICK SALE: Bypasses checkout entirely! (بيع سريع فوري بدون فاتورة)
  // Deducts 1 unit from stock, creates an instant cash transaction, shows success toast
  const triggerQuickSale = (product: Product) => {
    if (product.stock <= 0) {
      showToast(`❌ تعذر البيع السريع! المنتج "${product.nameAr}" نفذ تماماً من المخزن.`, 'warning');
      return;
    }

    // 1. Deduct stock by 1
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === product.id ? { ...p, stock: p.stock - 1 } : p
      )
    );

    // 2. Formulate quick transaction item
    const txItem: TransactionItem = {
      productId: product.id,
      nameAr: product.nameAr,
      quantity: 1,
      salePrice: product.price,
      costPrice: product.costPrice
    };

    // 3. Formulate the instant cash Transaction
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      invoiceNumber: 'Q-INV-' + Math.floor(100000 + Math.random() * 900000),
      type: 'quick',
      items: [txItem],
      subtotal: product.price,
      vat: 0, // Quick sales are generally tax-exempt/not logged with VAT
      discount: 0,
      total: product.price,
      paymentMethod: 'cash',
      customerName: 'عميل سريع بنقرة واحدة',
      timestamp: new Date().toISOString()
    };

    setTransactions(prevTxs => [newTx, ...prevTxs]);
    showToast(`⚡ بيع سريع فوري ناجح! تم بيع (1 ${product.unit}) كاش من [${product.nameAr}] وتحديث المخازن تلقائياً.`, 'success');
  };

  // CART QUICK CASH CHECKOUT (بيع السلة كاش فوري سريع بدون فاتورة)
  const triggerCartQuickSale = (paymentMethod: 'cash' | 'card', customerName?: string) => {
    if (cart.length === 0) return;

    // 1. Deduct stock for all items
    setProducts(prevProducts =>
      prevProducts.map(p => {
        const cartItem = cart.find(item => item.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      })
    );

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    const txItems: TransactionItem[] = cart.map(item => ({
      productId: item.product.id,
      nameAr: item.product.nameAr,
      quantity: item.quantity,
      salePrice: item.product.price,
      costPrice: item.product.costPrice
    }));

    // 2. Record quick checkout transaction
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      invoiceNumber: 'Q-CART-' + Math.floor(100000 + Math.random() * 900000),
      type: 'quick',
      items: txItems,
      subtotal: subtotal,
      vat: 0,
      discount: 0,
      total: subtotal,
      paymentMethod: paymentMethod,
      customerName: customerName || 'عميل سريع للسلة',
      timestamp: new Date().toISOString()
    };

    setTransactions(prevTxs => [newTx, ...prevTxs]);
    setCart([]);
    showToast(`⚡ تم تصفية حساب السلة بالكامل كاش سريع وتخطي الفاتورة بنجاح!`, 'success');
  };

  // FULL REGULAR CHECKOUT (حساب مع إصدار فاتورة ضريبية رسمية)
  const checkoutCart = (
    paymentMethod: 'cash' | 'card' | 'deferred',
    discount: number,
    includeVat: boolean,
    customerName: string,
    customerId?: string,
    paidAmount?: number,
    deferredAmount?: number
  ) => {
    if (cart.length === 0) return;

    // 1. Reduce stock for all items
    setProducts(prevProducts =>
      prevProducts.map(p => {
        const cartItem = cart.find(item => item.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      })
    );

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const vatRateVal = storeSettings?.vatRate ?? 14;
    const vat = includeVat ? subtotal * (vatRateVal / 100) : 0;
    const finalTotal = Math.max(0, subtotal + vat - discount);

    const txItems: TransactionItem[] = cart.map(item => ({
      productId: item.product.id,
      nameAr: item.product.nameAr,
      quantity: item.quantity,
      salePrice: item.product.price,
      costPrice: item.product.costPrice
    }));

    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      invoiceNumber: 'INV-2026-' + Math.floor(10000 + Math.random() * 90000),
      type: 'regular',
      items: txItems,
      subtotal: subtotal,
      vat: vat,
      discount: discount,
      total: finalTotal,
      paymentMethod: paymentMethod,
      customerName: customerName,
      customerId: customerId,
      paidAmount: paidAmount,
      deferredAmount: deferredAmount,
      timestamp: new Date().toISOString()
    };

    // Update customer dueAmount if deferred payment is used
    if (customerId && deferredAmount && deferredAmount > 0) {
      setCustomers(prevCusts =>
        prevCusts.map(c => {
          if (c.id === customerId) {
            return { ...c, dueAmount: Number((c.dueAmount + deferredAmount).toFixed(2)) };
          }
          return c;
        })
      );
    }

    // 2. Save transaction and trigger Invoice modal view for printing
    setTransactions(prevTxs => [newTx, ...prevTxs]);
    setActiveInvoice(newTx);
    setCart([]);
    showToast(`📄 تم إصدار الفاتورة الضريبية رقم (${newTx.invoiceNumber}) بنجاح!`, 'success');
  };

  // REPRINT PREVIOUS INVOICE
  const reprintInvoice = (tx: Transaction) => {
    setActiveInvoice(tx);
  };

  // INVENTORY: Add brand new product
  const addNewProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
    showToast(`✨ تم تسجيل وإدراج السلعة الجديدة [${newProduct.nameAr}] في قاعدة بيانات المحل!`);
  };

  // INVENTORY: Inline quick stock editing (+ / -)
  const updateProductStock = (productId: string, newStock: number) => {
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, stock: newStock } : p))
    );
    showToast(`📦 تم تحديث مخزون السلعة بنجاح!`);
  };

  // INVENTORY: Inline quick price editing (Cost vs Sale)
  const updateProductPrices = (productId: string, costPrice: number, price: number) => {
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, costPrice, price } : p))
    );
    showToast(`💰 تم تعديل أسعار التكلفة والمستهلك بنجاح!`);
  };

  // INVENTORY: Full product details update (Including names, barcode, prices, category, unit, image)
  const updateProductFull = (updatedProduct: Product) => {
    setProducts(prev =>
      prev.map(p => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    showToast(`💾 تم حفظ تعديلات السلعة [${updatedProduct.nameAr}] بنجاح!`, 'success');
  };

  // INVENTORY: Delete product completely
  const deleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    showToast(`🗑️ تم حذف السلعة بالكامل من قاعدة البيانات والرفوف!`, 'warning');
  };

  // PURCHASING: Register new supplier purchase invoice (Update stock and cost price)
  const addPurchaseOrder = (order: PurchaseOrder) => {
    // 1. Update quantities & cost prices of products in this order
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const itemOrdered = order.items.find((item) => item.productId === p.id);
        if (itemOrdered) {
          return {
            ...p,
            stock: p.stock + itemOrdered.quantity,
            costPrice: itemOrdered.buyPrice // Update cost price to the latest purchase cost
          };
        }
        return p;
      })
    );

    setPurchaseOrders((prev) => [order, ...prev]);
    showToast(`📥 تم توريد شحنة المورد (${order.supplierName}) وزيادة المخزون!`);
  };

  // SUPPLIERS: Add brand new supply vendor contact
  const addNewSupplier = (newSupplier: Supplier) => {
    setSuppliers(prev => [newSupplier, ...prev]);
    showToast(`👥 تم تسجيل جهة اتصال المورد (${newSupplier.company}) بنجاح!`);
  };

  if (isTrialExpired) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-right select-none" dir="rtl" id="trial-expired-screen">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-500/5 blur-[120px]"></div>
        </div>

        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-rose-900/30 overflow-hidden z-10 p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto border border-rose-500/20 text-rose-500 animate-pulse">
            <ShieldAlert size={36} />
          </div>

          <div className="space-y-2">
            <span className="bg-rose-500/20 text-rose-300 font-black px-3 py-1 rounded-full text-xs border border-rose-500/30">
              ⚠️ انتهت فترة التجربة والديمو المحددة
            </span>
            <h2 className="text-xl font-black text-white mt-3">لقد انتهت صلاحية الديمو (3 أيام)</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              نشكرك على استخدام سوبر ماركت تازه مارت. لقد انتهت فترة الديمو المجانية الممنوحة لهذا المتجر لحماية الموارد السحابية المعزولة ومنع التلاعب بالتاريخ.
            </p>
          </div>

          {/* Client Details */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 text-right space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">اسم المتجر المسجل:</span>
              <span className="text-slate-200 font-bold">{currentUser?.email || 'غير معروف'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">مستودع البيانات:</span>
              <span className="font-mono text-emerald-400 font-bold">{currentUser ? `workspace_${currentUser.uid.substring(0, 8)}` : 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">نوع الترخيص المجرّب:</span>
              <span className="text-amber-400 font-bold">ديمو تجاري معزول</span>
            </div>
          </div>

          <div className="p-4 bg-emerald-950/20 rounded-2xl border border-emerald-900/30 space-y-1 text-right">
            <p className="text-xs font-black text-emerald-400">💬 لشراء الترخيص الدائم أو تمديد التجربة:</p>
            <p className="text-[11px] text-emerald-200/90 leading-relaxed">
              يرجى التواصل الفوري مع <strong>البشمهندس المحاسب والتقني</strong> لتسجيل النظام باسمك وتفعيل خطة التشغيل غير المحدودة والنسخ الاحتياطي التلقائي لفرعك.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                localStorage.removeItem('tazaj_current_user');
                window.location.reload();
              }}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>تسجيل الخروج والبدء بمتجر آخر</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Login
        onSuccess={(uid, email, startClean) => {
          setStartCleanMode(startClean);
          const user = { uid, email };
          localStorage.setItem('tazaj_current_user', JSON.stringify(user));
          setCurrentUser(user);
        }}
        isInstallable={isInstallable}
        onInstall={handleInstallPWA}
      />
    );
  }

  const handleLogout = () => {
    setCurrentUser(null);
    setIsSessionLoaded(false);
    setTrialStartedAt(null);
    localStorage.removeItem('tazaj_current_user');
    showToast('👋 تم تسجيل الخروج من المحل بنجاح.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans antialiased" id="tazaj-app-root">
      
      {/* Trial and independent database banner */}
      <TrialBanner onResetData={resetDemoData} isLoadingReset={isLoadingReset} currentUser={currentUser} trialStartedAt={trialStartedAt} />

      {/* 1. Brand Header with responsive emulator switcher */}
      <Header
        viewMode={viewMode}
        setViewMode={setViewMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cart.length}
        currentUser={currentUser}
        onLogout={handleLogout}
        isLoadingLocal={isLoadingLocal}
        storeSettings={storeSettings}
        isInstallable={isInstallable}
        onInstall={handleInstallPWA}
      />

      {/* 2. Success/Warning interactive Flash Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-4 right-4 md:left-auto md:right-4 z-50 max-w-sm"
            id="global-interactive-toast"
          >
            <div className={`p-4 rounded-xl shadow-xl border flex items-center gap-3 ${
              toastType === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : toastType === 'info'
                ? 'bg-sky-50 border-sky-200 text-sky-800'
                : 'bg-emerald-50 border-emerald-200 text-brand-green'
            }`}>
              <div className="flex-shrink-0">
                {toastType === 'warning' ? (
                  <AlertTriangle size={20} className="text-amber-500" />
                ) : (
                  <CheckCircle2 size={20} className="text-emerald-500" />
                )}
              </div>
              <div className="flex-grow text-xs font-bold leading-relaxed">
                {toastMessage}
              </div>
              <button onClick={() => setToastMessage(null)} className="text-gray-400 hover:text-gray-600 font-black text-sm">
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Main ERP Navigation Screens Wrapper */}
      <main className="pb-16 pt-2" id="main-screens-viewport">
        {activeTab === 'pos' && (
          <POSView
            products={products}
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            updateCartQuantity={updateCartQuantity}
            clearCart={clearCart}
            triggerQuickSale={triggerQuickSale}
            triggerCartQuickSale={triggerCartQuickSale}
            checkoutCart={checkoutCart}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            viewMode={viewMode}
            storeSettings={storeSettings}
            customers={customers}
          />
        )}

          {activeTab === 'inventory' && (
          <InventoryView
            products={products}
            setProducts={setProducts}
            addNewProduct={addNewProduct}
            updateProductStock={updateProductStock}
            updateProductPrices={updateProductPrices}
            updateProductFull={updateProductFull}
            deleteProduct={deleteProduct}
            suppliers={suppliers}
            setSuppliers={setSuppliers}
            transactions={transactions}
            setTransactions={setTransactions}
            purchaseOrders={purchaseOrders}
            setPurchaseOrders={setPurchaseOrders}
          />
        )}

        {activeTab === 'purchases' && (
          <PurchasesView
            products={products}
            suppliers={suppliers}
            purchaseOrders={purchaseOrders}
            addPurchaseOrder={addPurchaseOrder}
            addNewSupplier={addNewSupplier}
          />
        )}

        {activeTab === 'accounting' && (
          <AccountingView
            transactions={transactions}
            purchaseOrders={purchaseOrders}
            suppliers={suppliers}
            products={products}
            reprintInvoice={reprintInvoice}
          />
        )}

        {activeTab === 'suppliers' && (
          <SuppliersView
            suppliers={suppliers}
            purchaseOrders={purchaseOrders}
            addNewSupplier={addNewSupplier}
            setSuppliers={setSuppliers}
            showToast={showToast}
            storeSettings={storeSettings}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersView
            customers={customers}
            setCustomers={setCustomers}
            transactions={transactions}
            showToast={showToast}
            storeSettings={storeSettings}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            storeSettings={storeSettings}
            setStoreSettings={setStoreSettings}
            showToast={showToast}
          />
        )}
      </main>

      {/* 4. Overlay Invoice / Printable Supermarket Receipt Dialog */}
      <InvoiceModal
        transaction={activeInvoice}
        onClose={() => setActiveInvoice(null)}
        storeSettings={storeSettings}
      />

      {/* Bottom status helper bar */}
      <footer className="bg-slate-800 text-slate-400 py-3.5 px-6 border-t border-slate-700 text-[11px] font-medium flex flex-col sm:flex-row items-center justify-between gap-2 print:hidden">
        <div>
          <span>© 2026 تازه مارت (Tazaj Mart) - نظام المحاسبة والـ ERP الشامل.</span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          <span>المخزن: مستقر (٩٨٪ ممتلئ)</span>
          <span className="hidden sm:inline">|</span>
          <div className="flex items-center gap-1.5 text-white font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>قاعدة البيانات: نشطة ومحفوظة محلياً بالكامل</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
