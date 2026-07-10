import React, { useState } from 'react';
import { Customer, Transaction, StoreSettings } from '../types';
import { Users, Plus, Phone, MapPin, Search, Trash2, DollarSign, CreditCard, ShieldCheck, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

interface CustomersViewProps {
  customers: Customer[];
  setCustomers: (customers: Customer[]) => void;
  transactions: Transaction[];
  showToast: (message: string, type: 'success' | 'warning' | 'info') => void;
  storeSettings: StoreSettings;
}

export default function CustomersView({
  customers,
  setCustomers,
  transactions,
  showToast,
  storeSettings
}: CustomersViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custInitialDue, setCustInitialDue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Repayment / Credit Adjustment State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [repayAmount, setRepayAmount] = useState<number | ''>('');
  const [repayType, setRepayType] = useState<'pay' | 'add'>('pay'); // 'pay' (subtracting debt) or 'add' (manually adding debt)

  const handleCreateCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !custPhone.trim()) {
      showToast('⚠️ يرجى إدخال اسم العميل ورقم هاتفه', 'warning');
      return;
    }

    const newCustomer: Customer = {
      id: 'cust-' + Date.now(),
      nameAr: custName.trim(),
      phone: custPhone.trim(),
      address: custAddress.trim() || 'غير مسجل',
      dueAmount: Number(custInitialDue) || 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setCustomers([...customers, newCustomer]);
    setCustName('');
    setCustPhone('');
    setCustAddress('');
    setCustInitialDue(0);
    setShowAddForm(false);
    showToast(`✅ تم تسجيل العميل "${newCustomer.nameAr}" بنجاح!`, 'success');
  };

  // Handle debt payment or manually adding debt
  const handleRepaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || Number(repayAmount) <= 0) {
      showToast('⚠️ يرجى إدخال مبلغ صحيح أكبر من صفر', 'warning');
      return;
    }

    const amount = Number(repayAmount);
    const updated = customers.map((c) => {
      if (c.id === selectedCustomerId) {
        const newDue = repayType === 'pay' ? Math.max(0, c.dueAmount - amount) : c.dueAmount + amount;
        return { ...c, dueAmount: Number(newDue.toFixed(2)) };
      }
      return c;
    });

    setCustomers(updated);
    const targetCust = customers.find(c => c.id === selectedCustomerId);
    
    if (repayType === 'pay') {
      showToast(`💵 تم سداد مبلغ ${amount} ${storeSettings.currency || 'ج.م'} للعميل "${targetCust?.nameAr}" بنجاح!`, 'success');
    } else {
      showToast(`📝 تم إضافة مبلغ آجل جديد بقيمة ${amount} ${storeSettings.currency || 'ج.م'} لحساب "${targetCust?.nameAr}"`, 'success');
    }

    setRepayAmount('');
    setSelectedCustomerId(null);
  };

  // Delete Customer
  const handleDeleteCustomer = (id: string) => {
    const cust = customers.find(c => c.id === id);
    if (cust && cust.dueAmount > 0) {
      if (!window.confirm(`⚠️ العميل "${cust.nameAr}" لديه مديونية مستحقة بقيمة ${cust.dueAmount} ${storeSettings.currency || 'ج.م'}. هل أنت متأكد من حذفه نهائياً؟`)) {
        return;
      }
    } else {
      if (!window.confirm(`هل تريد حذف هذا العميل نهائياً من الحسابات؟`)) {
        return;
      }
    }

    setCustomers(customers.filter(c => c.id !== id));
    showToast('🗑️ تم حذف العميل وسجله من النظام', 'success');
  };

  // Filtered Customers
  const filteredCustomers = customers.filter(c => 
    c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  // Total Outstanding Debt across all customers
  const totalOutstanding = customers.reduce((sum, c) => sum + c.dueAmount, 0);

  // Find recent transactions that are deferred/credit
  const deferredTransactions = transactions.filter(t => t.paymentMethod === 'deferred' || (t.deferredAmount && t.deferredAmount > 0));

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6" id="customers-view-root">
      
      {/* 1. Page Header Card */}
      <div className="bg-gradient-to-l from-teal-800 to-emerald-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Users className="w-7 h-7 text-yellow-300" />
            شاشة حسابات العملاء والآجل المالي
          </h2>
          <p className="text-emerald-100 text-xs mt-1 font-medium">
            متابعة ديون الزبائن، تحصيل مبالغ الأجل بالكامل أو أقساط، وتسجيل فواتير الذمم والمبيعات المؤجلة.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-2 transition-all"
          >
            <Plus size={16} />
            <span>تسجيل عميل جديد</span>
          </button>
        </div>
      </div>

      {/* 2. Top Statistics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">إجمالي العملاء المسجلين</span>
            <span className="text-2xl font-black text-slate-800">{customers.length} زبائن</span>
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">إجمالي الأجل المترتب على العملاء</span>
            <span className="text-2xl font-black text-amber-600">
              {totalOutstanding.toFixed(2)} {storeSettings.currency || 'ج.م'}
            </span>
          </div>
        </div>

        {/* Active Debtors Count */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <CreditCard size={24} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">عدد العملاء المطالبين (عليهم مستحقات)</span>
            <span className="text-2xl font-black text-rose-600">
              {customers.filter(c => c.dueAmount > 0).length} عملاء
            </span>
          </div>
        </div>
      </div>

      {/* 3. Add Customer Drawer Form */}
      {showAddForm && (
        <form onSubmit={handleCreateCustomerSubmit} className="bg-white border-2 border-emerald-500 rounded-2xl p-6 shadow-lg max-w-2xl mx-auto space-y-4 text-xs transition-all relative">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-teal-800 text-sm flex items-center gap-1">
              <Plus size={18} className="text-emerald-600" />
              تسجيل عميل جديد وربطه بحساب الذمم والآجل
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-gray-400 hover:text-red-500 text-lg font-black"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">اسم العميل الثلاثي أو التجاري *</label>
              <input
                type="text"
                required
                placeholder="مثال: م/ مصطفى الصاوي"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">رقم الهاتف الجوال *</label>
              <input
                type="tel"
                required
                placeholder="مثال: 01012345678"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">العنوان أو الحي السكني (اختياري)</label>
              <input
                type="text"
                placeholder="مثال: التجمع الأول، الياسمين"
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">المديونية الآجلة السابقة المترتبة عليه (إن وجدت)</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={custInitialDue === 0 ? '' : custInitialDue}
                  onChange={(e) => setCustInitialDue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 pr-8 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold text-sm"
                />
                <span className="absolute right-3 top-2.5 text-slate-400 font-bold">
                  {storeSettings.currency || 'ج.م'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-bold px-4 py-2 rounded-lg"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2 rounded-lg shadow"
            >
              حفظ وتأكيد العميل
            </button>
          </div>
        </form>
      )}

      {/* 4. Filter & Search Controls */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 justify-between items-center">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3 top-2.5 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="البحث بالاسم أو رقم الهاتف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-9 pl-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
          />
        </div>
        <p className="text-[10px] text-slate-400 font-bold self-end md:self-center">
          عرض {filteredCustomers.length} من أصل {customers.length} عملاء
        </p>
      </div>

      {/* 5. Main Content: Customers Cards & Repayment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Customer Cards Ledger list (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {filteredCustomers.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-100">
              <Users size={48} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-bold">لا يوجد أي عملاء مطابقين لبحثك</p>
              <p className="text-xs text-slate-400 mt-1">اضغط على "تسجيل عميل جديد" لإضافة عميل للبدء بالبيع الآجل ومتابعة حساباته</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCustomers.map((cust) => (
                <div
                  key={cust.id}
                  className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 transition-all relative overflow-hidden ${
                    selectedCustomerId === cust.id
                      ? 'border-emerald-600 ring-2 ring-emerald-500/15'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Card Background Accent for Debtors */}
                  {cust.dueAmount > 0 && (
                    <div className="absolute top-0 right-0 left-0 h-1 bg-amber-500"></div>
                  )}

                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-sm text-slate-800">{cust.nameAr}</h4>
                      <p className="text-[10px] text-slate-400 font-bold">تاريخ التسجيل: {cust.createdAt || 'سابقة'}</p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      cust.dueAmount > 0
                        ? 'bg-amber-50 border border-amber-200 text-amber-700'
                        : 'bg-emerald-50 border border-emerald-100 text-emerald-700'
                    }`}>
                      {cust.dueAmount > 0 ? 'مستحق الدفع' : 'حساب سليم وبدون ديون'}
                    </span>
                  </div>

                  {/* Customer Information List */}
                  <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Phone size={12} className="text-slate-400" />
                      <span className="font-bold">{cust.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="truncate">{cust.address}</span>
                    </div>
                  </div>

                  {/* Dues Tracker Display */}
                  <div className="flex justify-between items-center bg-slate-50/50 p-3 rounded-xl border border-dashed border-slate-200">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block uppercase">الآجل المترتب الحالي</span>
                      <span className={`text-base font-black ${cust.dueAmount > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>
                        {cust.dueAmount.toFixed(2)} {storeSettings.currency || 'ج.م'}
                      </span>
                    </div>

                    {/* Quick Action Button for repayments */}
                    <button
                      onClick={() => {
                        setSelectedCustomerId(cust.id);
                        setRepayAmount('');
                        setRepayType('pay');
                      }}
                      className="text-[10px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1"
                    >
                      <span>تعديل وسداد الأجل</span>
                    </button>
                  </div>

                  {/* Delete Customer Link */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleDeleteCustomer(cust.id)}
                      className="text-[10px] text-red-500 hover:text-red-700 font-bold flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded"
                    >
                      <Trash2 size={11} />
                      حذف سجل العميل
                    </button>

                    <span className="text-[10px] text-slate-400">كود العميل: {cust.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Repayment and Debt Modification side panel (4 cols) */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-28">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <ShieldCheck className="text-emerald-600 w-5 h-5" />
                تحصيل دفعة أو إضافة آجل يدوي
              </h3>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">اختر عميلاً من القائمة للبدء بتحديث رصيد دينه</p>
            </div>

            {selectedCustomerId ? (
              (() => {
                const activeCust = customers.find(c => c.id === selectedCustomerId);
                return (
                  <form onSubmit={handleRepaySubmit} className="space-y-4 text-xs">
                    <div className="bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100">
                      <span className="text-[9px] text-slate-400 font-black block">العميل المحدد حالياً</span>
                      <span className="font-black text-slate-800 text-sm block mt-1">{activeCust?.nameAr}</span>
                      <span className="text-[10px] font-semibold text-slate-500 font-mono block mt-0.5">هاتف: {activeCust?.phone}</span>
                      <div className="mt-2 pt-2 border-t border-emerald-200/50 flex justify-between">
                        <span className="font-bold text-slate-600">المديونية الحالية:</span>
                        <span className="font-black text-amber-700">{activeCust?.dueAmount.toFixed(2)} {storeSettings.currency || 'ج.م'}</span>
                      </div>
                    </div>

                    {/* Action Selector: Repay vs Add Credit */}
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
                          سداد وتخفيض الدين 💵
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
                          إضافة مديونية آجلة 📝
                        </button>
                      </div>
                    </div>

                    {/* Value Input */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">المبلغ المراد {repayType === 'pay' ? 'تسديده' : 'إضافته'} *</label>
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
                        onClick={() => setSelectedCustomerId(null)}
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
                انقر على زر "تعديل وسداد الأجل" المتاح على بطاقة العميل لإجراء السداد، تخفيض الدين، أو إضافة ذمة آجلة جديدة.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 6. Recent Credit Transactions list ledger */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
          <CreditCard className="text-amber-500" />
          سجل عمليات المبيعات الآجلة الأخيرة من الكاشير
        </h3>

        {deferredTransactions.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            لا توجد مبيعات آجلة مسجلة حتى الآن من شاشة نقاط البيع.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right text-slate-600">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                  <th className="p-3">رقم الفاتورة</th>
                  <th className="p-3">اسم العميل</th>
                  <th className="p-3">التاريخ والوقت</th>
                  <th className="p-3 text-center">إجمالي الفاتورة</th>
                  <th className="p-3 text-center text-emerald-600">المسدد كاش</th>
                  <th className="p-3 text-center text-amber-600">الآجل المرحل</th>
                  <th className="p-3 text-center">حالة الفاتورة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium">
                {deferredTransactions.slice(0, 15).map((trans) => (
                  <tr key={trans.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono font-bold text-slate-800">{trans.invoiceNumber}</td>
                    <td className="p-3 font-bold text-slate-700">{trans.customerName || 'عميل آجل غير محدد'}</td>
                    <td className="p-3 text-slate-400">{trans.timestamp}</td>
                    <td className="p-3 text-center font-bold">{trans.total.toFixed(2)} {storeSettings.currency || 'ج.م'}</td>
                    <td className="p-3 text-center text-emerald-700 font-bold">{(trans.paidAmount ?? 0).toFixed(2)} {storeSettings.currency || 'ج.م'}</td>
                    <td className="p-3 text-center text-amber-600 font-bold">{(trans.deferredAmount ?? trans.total).toFixed(2)} {storeSettings.currency || 'ج.م'}</td>
                    <td className="p-3 text-center">
                      <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        آجل مسجل
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
