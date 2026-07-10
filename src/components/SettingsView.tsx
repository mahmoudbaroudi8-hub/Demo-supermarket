import React, { useState } from 'react';
import { StoreSettings, OfferItem } from '../types';
import { Settings, Save, Sparkles, Tag, Plus, Trash2, Check, RefreshCw, Image, HelpCircle } from 'lucide-react';

interface SettingsViewProps {
  storeSettings: StoreSettings;
  setStoreSettings: (settings: StoreSettings) => void;
  showToast: (message: string, type: 'success' | 'warning' | 'info') => void;
}

const PRESET_LOGOS = [
  { name: 'افتراضي (ورقة الشجر الصفراء)', url: '' },
  { name: 'سوبرماركت طازج أخضر', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=150' },
  { name: 'سوبرماركت برتقالي عصري', url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=150' },
  { name: 'متجر أغذية كلاسيكي', url: 'https://images.unsplash.com/photo-1583258292688-d0213df4a3a8?auto=format&fit=crop&q=80&w=150' }
];

export default function SettingsView({
  storeSettings,
  setStoreSettings,
  showToast
}: SettingsViewProps) {
  // Store details form states
  const [storeNameAr, setStoreNameAr] = useState(storeSettings.storeNameAr);
  const [storeNameEn, setStoreNameEn] = useState(storeSettings.storeNameEn);
  const [locationAr, setLocationAr] = useState(storeSettings.locationAr);
  const [phone, setPhone] = useState(storeSettings.phone || '');
  const [logoUrl, setLogoUrl] = useState(storeSettings.logoUrl || '');
  const [vatRate, setVatRate] = useState(storeSettings.vatRate);
  const [currency, setCurrency] = useState(storeSettings.currency);

  // New offer form states
  const [newOfferTitleAr, setNewOfferTitleAr] = useState('');
  const [newOfferTitleEn, setNewOfferTitleEn] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState(10);
  const [newOfferBanner, setNewOfferBanner] = useState('');
  const [newOfferExpiry, setNewOfferExpiry] = useState('');

  // Handle saving primary store settings
  const handleSaveStoreDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeNameAr.trim()) {
      showToast('⚠️ يرجى إدخال اسم المتجر باللغة العربية على الأقل', 'warning');
      return;
    }

    const updatedSettings: StoreSettings = {
      ...storeSettings,
      storeNameAr,
      storeNameEn,
      locationAr,
      phone,
      logoUrl,
      vatRate: Number(vatRate) || 0,
      currency
    };

    setStoreSettings(updatedSettings);
    showToast('✅ تم حفظ تعديلات بيانات المتجر بنجاح ومزامنتها!', 'success');
  };

  // Toggle an offer active/inactive
  const handleToggleOffer = (offerId: string) => {
    const updatedOffers = storeSettings.offers.map((offer) => {
      if (offer.id === offerId) {
        return { ...offer, isActive: !offer.isActive };
      }
      return offer;
    });

    setStoreSettings({
      ...storeSettings,
      offers: updatedOffers
    });
    showToast('💡 تم تحديث حالة تفعيل العرض الترويجي!', 'success');
  };

  // Delete an offer
  const handleDeleteOffer = (offerId: string) => {
    const updatedOffers = storeSettings.offers.filter((offer) => offer.id !== offerId);
    setStoreSettings({
      ...storeSettings,
      offers: updatedOffers
    });
    showToast('🗑️ تم حذف العرض الترويجي بنجاح!', 'success');
  };

  // Handle submitting new offer
  const handleAddOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferTitleAr.trim()) {
      showToast('⚠️ يرجى إدخال عنوان العرض باللغة العربية', 'warning');
      return;
    }

    const newOffer: OfferItem = {
      id: 'offer-' + Date.now(),
      titleAr: newOfferTitleAr,
      titleEn: newOfferTitleEn,
      discountPercent: Number(newOfferDiscount) || 0,
      isActive: true,
      bannerImage: newOfferBanner.trim() || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      validUntil: newOfferExpiry || undefined
    };

    setStoreSettings({
      ...storeSettings,
      offers: [newOffer, ...storeSettings.offers]
    });

    // Reset Form
    setNewOfferTitleAr('');
    setNewOfferTitleEn('');
    setNewOfferDiscount(10);
    setNewOfferBanner('');
    setNewOfferExpiry('');

    showToast('🎉 تم إطلاق العرض الترويجي الجديد بنجاح!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-8" id="settings-view-root">
      {/* Page Title Header */}
      <div className="bg-gradient-to-l from-emerald-800 to-emerald-700 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Settings className="w-7 h-7 text-yellow-400 animate-spin-slow" />
            لوحة تحكم مطور المتجر والعروض الترويجية
          </h2>
          <p className="text-emerald-100 text-xs mt-1 font-medium">
            بصفتك مطوراً أو مديراً، يمكنك تخصيص هوية السوبرماركت (الاسم، الشعار، العنوان) وإدارة خصومات العروض المباشرة.
          </p>
        </div>
        <div className="bg-emerald-600/40 border border-emerald-500/50 px-4 py-2 rounded-xl text-xs flex items-center gap-2">
          <Sparkles className="text-yellow-300 w-4 h-4 animate-pulse" />
          <span>التعديلات تنعكس فوراً على الكاشير، الفواتير، ونظام الحسابات!</span>
        </div>
      </div>

      {/* Main Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Store Settings Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span className="w-2 h-5 bg-emerald-600 rounded-full"></span>
              بيانات الهوية والتحكم بالمتجر
            </h3>
            
            <form onSubmit={handleSaveStoreDetails} className="space-y-4 mt-4">
              {/* Shop Name Ar */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">اسم المحل / السوبر ماركت (عربي)</label>
                <input
                  type="text"
                  value={storeNameAr}
                  onChange={(e) => setStoreNameAr(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="مثال: تازه مارت ماركت"
                />
              </div>

              {/* Shop Name En */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">اسم المحل بالإنجليزية (Subtitle)</label>
                <input
                  type="text"
                  value={storeNameEn}
                  onChange={(e) => setStoreNameEn(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="مثال: Tazaj Mart"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">العنوان والموقع (الفرع)</label>
                <input
                  type="text"
                  value={locationAr}
                  onChange={(e) => setLocationAr(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="مثال: فرع القاهرة الجديدة، مصر"
                />
              </div>

              {/* Phone & Tax Rates Side by Side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">هاتف المتجر</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="مثال: 19111"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">قيمة الضريبة (%)</label>
                  <input
                    type="number"
                    value={vatRate}
                    onChange={(e) => setVatRate(Number(e.target.value))}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="مثال: 14"
                  />
                </div>
              </div>

              {/* Currency Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">العملة الافتراضية</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="جنيه">جنيه مصري (جنيه)</option>
                  <option value="EGP">جنيه مصري بالإنجليزية (EGP)</option>
                  <option value="درهم">درهم إماراتي (درهم)</option>
                  <option value="ريال">ريال سعودي (ريال)</option>
                  <option value="USD">دولار أمريكي (USD)</option>
                </select>
              </div>

              {/* Logo Settings */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">رابط صورة شعار المتجر (Logo URL)</label>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none mb-2"
                  placeholder="أدخل رابط صورة مباشر لشعار المحل..."
                />
                
                {/* Logo Presets Selection */}
                <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-bold block mb-1">نماذج شعارات سريعة للتبديل:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PRESET_LOGOS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLogoUrl(preset.url)}
                        className={`text-[10px] text-right px-2 py-1 rounded transition-all truncate border ${
                          logoUrl === preset.url
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold'
                            : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 flex items-center gap-3">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shadow-sm" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-12 h-12 bg-emerald-700 text-white rounded-lg flex items-center justify-center font-bold text-lg shadow-inner">
                    T
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-black text-slate-500 leading-none">معاينة شعار المحل الحالي</h4>
                  <p className="text-sm font-extrabold text-slate-800 mt-1">{storeNameAr || 'تازه مارت'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{locationAr || 'القاهرة الجديدة، مصر'}</p>
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow transition-all"
              >
                <Save size={14} />
                <span>حفظ هوية ومواصفات المتجر</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Dynamic Offers Management */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Form to create a new Offer */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Tag className="w-5 h-5 text-emerald-600" />
              إنشاء وإطلاق عرض ترويجي جديد لزبائن المحل
            </h3>

            <form onSubmit={handleAddOfferSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">عنوان العرض باللغة العربية *</label>
                  <input
                    type="text"
                    value={newOfferTitleAr}
                    onChange={(e) => setNewOfferTitleAr(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="مثال: خصم 20% على الخضروات!"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">عنوان العرض بالإنجليزية (اختياري)</label>
                  <input
                    type="text"
                    value={newOfferTitleEn}
                    onChange={(e) => setNewOfferTitleEn(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="مثال: 20% Off Fresh Produce!"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">نسبة الخصم الترويجي (%)</label>
                  <input
                    type="number"
                    value={newOfferDiscount}
                    onChange={(e) => setNewOfferDiscount(Number(e.target.value))}
                    min="1"
                    max="99"
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ انتهاء الصلاحية</label>
                  <input
                    type="date"
                    value={newOfferExpiry}
                    onChange={(e) => setNewOfferExpiry(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">صورة غلاف العرض (URL)</label>
                  <input
                    type="text"
                    value={newOfferBanner}
                    onChange={(e) => setNewOfferBanner(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="رابط صورة غلاف العرض..."
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow transition-all"
              >
                <Plus size={14} />
                <span>إطلاق هذا العرض ومزامنته للعملاء الآن</span>
              </button>
            </form>
          </div>

          {/* List of Active & Scheduled Offers */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-ping"></span>
              العروض الترويجية النشطة الحالية ({storeSettings.offers.length})
            </h3>

            {storeSettings.offers.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                لا توجد عروض ترويجية مسجلة حالياً. استخدم النموذج أعلاه لإضافة أول عرض!
              </div>
            ) : (
              <div className="space-y-4">
                {storeSettings.offers.map((offer) => (
                  <div
                    key={offer.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                      offer.isActive
                        ? 'bg-emerald-50/40 border-emerald-200/80 shadow-sm'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    {/* Offer details */}
                    <div className="flex items-center gap-3 flex-1">
                      {offer.bannerImage && (
                        <img
                          src={offer.bannerImage}
                          alt="Offer Banner"
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-emerald-600 text-white font-black px-2 py-0.5 rounded-full">
                            خصم {offer.discountPercent}%
                          </span>
                          {offer.isActive ? (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">نشط ويظهر بالواجهة</span>
                          ) : (
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">متوقف مؤقتاً</span>
                          )}
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-800 mt-1.5">{offer.titleAr}</h4>
                        {offer.titleEn && <p className="text-[11px] text-slate-500 font-medium">{offer.titleEn}</p>}
                        {offer.validUntil && (
                          <p className="text-[10px] text-slate-400 mt-1">⏳ صالح لغاية: {offer.validUntil}</p>
                        )}
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <button
                        onClick={() => handleToggleOffer(offer.id)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                          offer.isActive
                            ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                            : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {offer.isActive ? 'تعطيل مؤقت' : 'تفعيل العرض'}
                      </button>
                      <button
                        onClick={() => handleDeleteOffer(offer.id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100"
                        title="حذف العرض نهائياً"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
