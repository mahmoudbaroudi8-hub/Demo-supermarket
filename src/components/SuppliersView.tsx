import React, { useState } from 'react';
import { Supplier, PurchaseOrder, StoreSettings } from '../types';
import { Users, Plus, Phone, Award, Truck, Briefcase, Search, Trash2, DollarSign, ArrowDownLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface SuppliersViewProps {
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  addNewSupplier: (supplier: Supplier) => void;
  setSuppliers: (suppliers: Supplier[]) => void;
  showToast: (message: string, type: 'success' | 'warning' | 'info') => void;
  storeSettings: StoreSettings;
}

export default function SuppliersView({
  suppliers,
  purchaseOrders,
  addNewSupplier,
  setSuppliers,
  showToast,
  storeSettings
}: SuppliersViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [supName, setSupName] = useState('');
  const [supCompany, setSupCompany] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supInitialDue, setSupInitialDue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Repayment / Credit Adjustment State
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [repayAmount, setRepayAmount] = useState<number | ''>('');
  const [repayType, setRepayType] = useState<'pay' | 'add'>('pay'); // 'pay' (we pay them) or 'add' (we defer payment / receive more debt)

  const handleCreateSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supCompany.trim()) {
      showToast('⚠️ يرجى إدخال اسم المندوب واسم الشركة على الأقل', 'warning');
      return;
    }

    const newSup: Supplier = {
      id: 'sup-' + Date.now(),
      nameAr: supName.trim(),
      company: supCompany.trim(),
      contact: supContact || 'غير مسجل',
      dueAmount: Number(supInitialDue) || 0
    };

    addNewSupplier(newSup);

    // Reset Form
    setSupName('');
    setSupCompany('');
    setSupContact('');
    setSupInitialDue(0);
    setShowAddForm(false);
    showToast(`✅ تم تسجيل المورد "${newSup.company}" بسجل الحسابات!`, 'success');
  };

  // Handle debt payment or manually adding debt
  const handleRepaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId || Number(repayAmount) <= 0) {
      showToast('⚠️ يرجى إدخال مبلغ صحيح أكبر من صفر', 'warning');
      return;
    }

    const amount = Number(repayAmount);
    const updated = suppliers.map((s) => {
      if (s.id === selectedSupplierId) {
        const currentDue = s.dueAmount ?? 0;
        const newDue = repayType === 'pay' ? Math.max(0, currentDue - amount) : currentDue + amount;
        return { ...s, dueAmount: Number(newDue.toFixed(2)) };
      }
      return s;
    });

    setSuppliers(updated);
    const targetSup = suppliers.find(s => s.id === selectedSupplierId);

    if (repayType === 'pay') {
      showToast(`💵 تم سداد مبلغ ${amount} ${storeSettings.currency || 'ج.م'} للمورد "${targetSup?.company}" بنجاح!`, 'success');
    } else {
      showToast(`📝 تم إضافة التزام مالي آجل بقيمة ${amount} ${storeSettings.currency || 'ج.م'} لحساب المورد "${targetSup?.company}"`, 'success');
    }

    setRepayAmount('');
    setSelectedSupplierId(null);
  };

  // Delete Supplier
  const handleDeleteSupplier = (id: string) => {
    const sup = suppliers.find(s => s.id === id);
    const due = sup?.dueAmount ?? 0;
    if (due > 0) {
      if (!window.confirm(`⚠️ المورد "${sup?.company}" لديه مديونية مستحقة له بقيمة ${due} ${storeSettings.currency || 'ج.م'}. هل تريد حذفه من سجل الموردين؟`)) {
        return;
      }
    } else {
      if (!window.confirm(`هل أنت متأكد من حذف هذا المورد نهائياً؟`)) {
        return;
      }
    }

    setSuppliers(suppliers.filter(s => s.id !== id));
    showToast('🗑️ تم حذف المورد وسجله من النظام', 'success');
  };

  // Helper to count purchase invoices per supplier
  const getOrdersCountForSupplier = (supplierName: string) => {
    return purchaseOrders.filter(
      (order) => order.supplierName.toLowerCase() === supplierName.toLowerCase()
    ).length;
  };

  // Helper to calculate total business/purchases value per supplier
  const getPurchasesTotalForSupplier = (supplierName: string) => {
    return purchaseOrders
      .filter((order) => order.supplierName.toLowerCase() === supplierName.toLowerCase())
      .reduce((sum, order) => sum + order.total, 0);
  };

  // Filtered Suppliers
  const filteredSuppliers = suppliers.filter(s => 
    s.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.contact.includes(searchQuery)
  );

  // Total Outstanding dues we owe to all suppliers
  const totalOutstandingWeOwe = suppliers.reduce((sum, s) => sum + (s.dueAmount ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6" id="suppliers-root-view">
      
      {/* Page Title & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-l from-slate-800 to-slate-750 text-white rounded-2xl p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Truck className="text-emerald-400" />
            <span>إدارة الموردين والآجل المالي للشركات 👥</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            بيانات جهات الاتصال لمندوبي شركات الأغذية والمشروبات، ومراجعة حجم التوريد المالي ومستحقاتهم الآجلة.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-2 transition-all self-stretch md:self-auto justify-center"
          id="btn-toggle-supplier-form"
        >
          <Plus size={16} />
          <span>تسجيل مورد جديد</span>
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Suppliers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">إجمالي الموردين المسجلين</span>
            <span className="text-2xl font-black text-slate-800">{suppliers.length} موردين</span>
          </div>
        </div>

        {/* Total We Owe */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">المستحقات والديون المترتبة علينا للموردين</span>
            <span className="text-2xl font-black text-amber-600">
              {totalOutstandingWeOwe.toFixed(2)} {storeSettings.currency || 'ج.م'}
            </span>
          </div>
        </div>

        {/* Active Creditors Count */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <Briefcase size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">موردين نطالب بتسديدهم</span>
            <span className="text-2xl font-black text-rose-600">
              {suppliers.filter(s => (s.dueAmount ?? 0) > 0).length} شركات
            </span>
          </div>
        </div>
      </div>

      {/* Supplier Register Form Drawer */}
      {showAddForm && (
        <form onSubmit={handleCreateSupplierSubmit} className="bg-white border-2 border-emerald-500 rounded-2xl p-6 shadow-lg max-w-xl mx-auto space-y-4 text-xs transition-all" id="supplier-form-container">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-brand-green text-sm">➕ تسجيل مورد جديد في قاعدة البيانات</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-gray-400 hover:text-red-500 font-black text-base"
            >
              إغلاق ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">اسم المندوب المسؤول *</label>
              <input
                type="text"
                required
                placeholder="مثال: أ/ حسام البدر"
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">اسم الشركة / المصنع المورد *</label>
              <input
                type="text"
                required
                placeholder="مثال: شركة المراعي مصر"
                value={supCompany}
                onChange={(e) => setSupCompany(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">رقم الهاتف للاتصال والمطالبات المالية</label>
              <input
                type="text"
                placeholder="010..."
                value={supContact}
                onChange={(e) => setSupContact(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono focus:ring-1 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">المديونية المستحقة السابقة للمورد (إن وجد)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={supInitialDue === 0 ? '' : supInitialDue}
                onChange={(e) => setSupInitialDue(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 pr-8 focus:ring-1 focus:ring-emerald-500 font-bold text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="submit"
              className="bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow"
              id="btn-save-supplier"
            >
              حفظ المورد بسجل الحسابات
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 justify-between items-center">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3 top-2.5 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="البحث باسم المورد أو الشركة أو الهاتف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
          />
        </div>
      </div>

      {/* Layout Split: Cards Ledger vs Repayment Side panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Suppliers cards list (8 cols) */}
        <div className="lg:col-span-8">
          {filteredSuppliers.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-100">
              <Users size={48} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-bold">لا يوجد أي موردين مطابقين لبحثك</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSuppliers.map((sup) => {
                const ordersCount = getOrdersCountForSupplier(sup.nameAr);
                const businessVolume = getPurchasesTotalForSupplier(sup.nameAr);
                const currentDue = sup.dueAmount ?? 0;

                return (
                  <div
                    key={sup.id}
                    className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 transition-all relative overflow-hidden ${
                      selectedSupplierId === sup.id
                        ? 'border-emerald-600 ring-2 ring-emerald-500/15'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    id={`supplier-card-${sup.id}`}
                  >
                    {/* Top border accent for suppliers we owe money to */}
                    {currentDue > 0 && (
                      <div className="absolute top-0 right-0 left-0 h-1 bg-amber-500"></div>
                    )}

                    {/* Header: Company Name & Badge */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-emerald-50 text-brand-green rounded-lg flex items-center justify-center">
                          <Briefcase size={18} />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-sm text-slate-800 leading-tight">{sup.company}</h3>
                          <p className="text-[11px] text-gray-400">مندوب الشركة: {sup.nameAr}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        currentDue > 0
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {currentDue > 0 ? 'مستحق الدفع' : 'مورّد نشط'}
                      </span>
                    </div>

                    {/* Contact info */}
                    <div className="bg-slate-50 rounded-lg p-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Phone size={13} className="text-gray-400" />
                        <span className="font-mono font-bold">{sup.contact}</span>
                      </div>
                      <a
                        href={`tel:${sup.contact}`}
                        className="text-brand-green font-bold text-[10px] hover:underline"
                      >
                        اتصال هاتفي
                      </a>
                    </div>

                    {/* Dues Tracker Display */}
                    <div className="flex justify-between items-center bg-amber-50/20 p-3 rounded-xl border border-dashed border-amber-100">
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold block uppercase">مستحقات المورد الآجل</span>
                        <span className={`text-base font-black ${currentDue > 0 ? 'text-amber-600' : 'text-slate-500'}`}>
                          {currentDue.toFixed(2)} {storeSettings.currency || 'ج.م'}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedSupplierId(sup.id);
                          setRepayAmount('');
                          setRepayType('pay');
                        }}
                        className="text-[10px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition-all"
                      >
                        تسديد / تعديل الحساب
                      </button>
                    </div>

                    {/* Business Stats with supplier */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50 text-center">
                      <div className="bg-emerald-50/40 p-2 rounded-lg">
                        <p className="text-[9px] text-gray-400 font-bold">فواتير التوريد</p>
                        <p className="text-xs font-extrabold text-slate-700">{ordersCount} فواتير</p>
                      </div>
                      <div className="bg-emerald-50/40 p-2 rounded-lg">
                        <p className="text-[9px] text-gray-400 font-bold">حجم الأعمال الإجمالي</p>
                        <p className="text-xs font-extrabold text-brand-green">{businessVolume.toFixed(2)} {storeSettings.currency || 'ج.م'}</p>
                      </div>
                    </div>

                    {/* Delete Link */}
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[10px]">
                      <button
                        onClick={() => handleDeleteSupplier(sup.id)}
                        className="text-red-500 hover:text-red-700 font-bold hover:bg-red-50 px-2 py-1 rounded flex items-center gap-1"
                      >
                        <Trash2 size={11} />
                        حذف المورد
                      </button>
                      <span className="text-slate-400">كود المورد: {sup.id}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Repayment and Dues editing pane for suppliers (4 cols) */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-28">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <ShieldCheck className="text-emerald-600 w-5 h-5" />
                سداد ذمة مورد أو إضافة آجل توريد
              </h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">اختر مورداً من القائمة للبدء بتحديث مديونيته</p>
            </div>

            {selectedSupplierId ? (
              (() => {
                const activeSup = suppliers.find(s => s.id === selectedSupplierId);
                const activeDue = activeSup?.dueAmount ?? 0;
                return (
                  <form onSubmit={handleRepaySubmit} className="space-y-4 text-xs">
                    <div className="bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100">
                      <span className="text-[9px] text-slate-400 font-black block">المورد المحدد حالياً</span>
                      <span className="font-black text-slate-800 text-sm block mt-1">{activeSup?.company}</span>
                      <span className="text-[10px] font-semibold text-slate-500 block mt-0.5">المندوب: {activeSup?.nameAr}</span>
                      <div className="mt-2 pt-2 border-t border-emerald-200/50 flex justify-between text-xs">
                        <span className="font-bold text-slate-600">المستحقات الحالية له:</span>
                        <span className="font-black text-amber-700">{activeDue.toFixed(2)} {storeSettings.currency || 'ج.م'}</span>
                      </div>
                    </div>

                    {/* Action Selector: Pay them vs Add new Dues we owe */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">نوع العملية</label>
                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setRepayType('pay')}
                          className={`py-1.5 rounded-lg font-extrabold text-[10px] transition-all flex items-center justify-center gap-1 ${
                            repayType === 'pay'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <ArrowDownLeft size={12} />
                          سداد ودفع مستحقات 💵
                        </button>
                        <button
                          type="button"
                          onClick={() => setRepayType('add')}
                          className={`py-1.5 rounded-lg font-extrabold text-[10px] transition-all flex items-center justify-center gap-1 ${
                            repayType === 'add'
                              ? 'bg-amber-600 text-white shadow-sm'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <ArrowUpRight size={12} />
                          آجل توريد جديد 📝
                        </button>
                      </div>
                    </div>

                    {/* Value Input */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">المبلغ المراد {repayType === 'pay' ? 'سداده للمورد' : 'إضافته لصالحه'} *</label>
                      <div className="relative">
                        <input
                          type="number"
                          required
                          min="0.01"
                          step="0.01"
                          placeholder="0.00"
                          value={repayAmount}
                          onChange={(e) => setRepayAmount(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 pr-8 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold text-sm text-center"
                        />
                        <span className="absolute right-3 top-2.5 text-slate-400 font-bold">{storeSettings.currency || 'ج.م'}</span>
                      </div>
                    </div>

                    {/* Submit and Cancel Buttons */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedSupplierId(null)}
                        className="flex-1 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold py-2 rounded-lg text-center"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className={`flex-1 text-white font-bold py-2 rounded-lg text-center shadow transition-all ${
                          repayType === 'pay' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
                        }`}
                      >
                        تأكيد وإدخال
                      </button>
                    </div>
                  </form>
                );
              })()
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                انقر على زر "تسديد / تعديل الحساب" المتاح على بطاقة المورد لإدخال دفعة مسددة للشركة أو إضافة آجل شراء وتوريد جديد.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
