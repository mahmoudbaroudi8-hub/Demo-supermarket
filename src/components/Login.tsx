import React, { useState, useEffect } from 'react';
import { Store, Clock, Sparkles, AlertCircle, CheckCircle2, Database, Download, Smartphone, Monitor, ChevronLeft, Laptop, Share2, PlusSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { syncNetworkTime } from '../lib/networkTime';

interface LoginProps {
  onSuccess: (userId: string, email: string, startClean: boolean) => void;
  isInstallable?: boolean;
  onInstall?: () => void;
}

export default function Login({ onSuccess, isInstallable, onInstall }: LoginProps) {
  const [storeName, setStoreName] = useState('');
  const [startClean, setStartClean] = useState(true); // Default to empty clean start as requested
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [networkTimeStatus, setNetworkTimeStatus] = useState<'syncing' | 'synced' | 'failed'>('syncing');
  const [secureTime, setSecureTime] = useState<number | null>(null);
  
  // Local state to show manual install instructions for iOS and general users
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Sync network time on mount to verify global anti-cheat clock
  useEffect(() => {
    const fetchTime = async () => {
      try {
        const time = await syncNetworkTime();
        setSecureTime(time);
        setNetworkTimeStatus('synced');
      } catch (e) {
        console.error("Failed to sync world clock:", e);
        setNetworkTimeStatus('failed');
      }
    };
    fetchTime();
  }, []);

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const trimmedName = storeName.trim();
    if (!trimmedName) {
      setError('⚠️ يرجى إدخال اسم المحل أو النشاط التجاري لإنشاء مساحتك المعزولة.');
      return;
    }

    if (trimmedName.length < 3) {
      setError('⚠️ يجب أن يكون اسم النشاط التجاري 3 أحرف على الأقل.');
      return;
    }

    setLoading(true);

    try {
      // Fetch time and generate ASCII slug securely
      const currentNetworkTime = await syncNetworkTime();
      setSecureTime(currentNetworkTime);

      let hash = 0;
      for (let i = 0; i < trimmedName.length; i++) {
        hash = (hash << 5) - hash + trimmedName.charCodeAt(i);
        hash |= 0;
      }
      const safeHash = Math.abs(hash).toString(36);
      const workspaceSlug = `client_${safeHash}`;

      const prefix = `tazaj_tenant_${workspaceSlug}_`;
      const isReturning = localStorage.getItem(prefix + 'trial_started_at') !== null;

      if (isReturning) {
        setSuccessMsg(`🔓 مرحباً بك مجدداً! تم تحميل قاعدة بيانات [${trimmedName}] المستقلة بنجاح...`);
      } else {
        setSuccessMsg(`🚀 تم تفعيل وتأسيس مستودع بيانات محلي معزول وجديد لـ [${trimmedName}] تلقائياً!`);
      }

      setTimeout(() => {
        onSuccess(workspaceSlug, trimmedName, startClean);
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء الاتصال بمزامنة التوقيت. يرجى مراجعة اتصال الإنترنت.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans antialiased flex flex-col justify-between" dir="rtl" id="pwa-login-root">
      
      {/* 1. Header Bar styled exactly like the main ERP interface Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        {/* Top microbar */}
        <div className="bg-slate-50 px-4 py-1.5 text-xs flex justify-between items-center border-b border-slate-200 text-slate-600">
          <div className="flex items-center gap-4">
            <span className="text-emerald-600 font-bold">⚡ نظام إدارة المبيعات ونقاط البيع المتكامل v2.5</span>
            <span className="hidden md:inline text-slate-500">⏱️ التوقيت المحلي: {new Date().toLocaleDateString('ar-EG')}</span>
            
            <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-amber-200">
              <Database size={11} className="text-amber-500" />
              <span>تسجيل دخول مساحة العمل</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-500 font-bold">الخادم: متصل ومستقر</span>
          </div>
        </div>

        {/* Main Navbar mockup */}
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-emerald-600 rounded-lg flex items-center justify-center shadow-inner">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="#F59E0B" stroke="#059669" strokeWidth="1" />
                <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L12 12V3z" fill="#10B981" opacity="0.3" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900">نظام إدارة نقاط البيع الذكي</h1>
              <p className="text-[10px] text-slate-500">قاعدة بيانات محلية معزولة ومحمية بالكامل في متصفحك</p>
            </div>
          </div>

          {/* Quick Install Banner inside Header if installable */}
          {isInstallable && onInstall && (
            <button
              onClick={onInstall}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-4 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all animate-bounce cursor-pointer border-0"
            >
              <Download size={13} className="animate-pulse" />
              <span>تثبيت التطبيق على جهازك 📱</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. Main Body with clean split or centered premium login container */}
      <main className="max-w-7xl mx-auto px-4 py-8 w-full flex-grow flex flex-col lg:flex-row gap-8 items-center justify-center">
        
        {/* Right Info Section: Professional features matching the rest of the layout style */}
        <div className="w-full lg:w-1/2 space-y-6 text-right">
          <div className="space-y-3">
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full border border-emerald-200">
              💡 نظام مستقل وآمن 100%
            </span>
            <h2 className="text-3xl font-black text-slate-900 leading-tight">
              نظام كاشير وإدارة محلات متكامل يدعم العمل دون اتصال بالإنترنت
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              قم بإدخال اسم متجرك أو نشاطك لتأسيس مستودع بيانات وقاعدة كاشير معزولة ومحمية ومخزنة على جهازك تلقائياً دون تداخل مع أي عميل آخر.
            </p>
          </div>

          {/* Bullet feature boxes - styled exactly like ERP dashboard cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 mb-2 font-bold">
                📱
              </div>
              <h3 className="text-xs font-black text-slate-900">تثبيت فوري على الهواتف والكمبيوتر</h3>
              <p className="text-[11px] text-slate-400 mt-1">تثبيت التطبيق كـ PWA مع أيقونة على الشاشة الرئيسية لتشغيله بنقرة واحدة.</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-2 font-bold">
                🔌
              </div>
              <h3 className="text-xs font-black text-slate-900">العمل الكامل أوفلاين دون إنترنت</h3>
              <p className="text-[11px] text-slate-400 mt-1">حفظ بضائعك، فواتيرك، وعملائك في ذاكرة آمنة وسريعة لا تضيع أبداً.</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-2 font-bold">
                ⚙️
              </div>
              <h3 className="text-xs font-black text-slate-900">تصفير وإعادة تعبئة البيانات</h3>
              <p className="text-[11px] text-slate-400 mt-1">ابدأ بصفحة بيضاء نظيفة تماماً لإدخال بضائعك بنفسك، أو عبئ بضائع ديمو جاهزة فوراً.</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 mb-2 font-bold">
                ⚖️
              </div>
              <h3 className="text-xs font-black text-slate-900">حسابات، مخازن، ديون وآجل</h3>
              <p className="text-[11px] text-slate-400 mt-1">نظام محاسبي كلي لتسوية ديون العملاء وتوريدات الموردين بمرونة بالغة.</p>
            </div>
          </div>

          {/* Quick interactive install instructions guide toggler */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-lg">📥</span>
              <div className="text-right">
                <h4 className="text-xs font-black text-emerald-900">هل ترغب في تثبيت التطبيق على شاشة تليفونك أو كمبيوترك؟</h4>
                <p className="text-[10px] text-emerald-700 font-medium">خطوات التثبيت سهلة للغاية وتدعم كافة الأجهزة</p>
              </div>
            </div>
            <button
              onClick={() => setShowInstallGuide(!showInstallGuide)}
              className="text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-100 border border-emerald-300 px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              {showInstallGuide ? 'إخفاء الدليل' : 'عرض الخطوات 📖'}
            </button>
          </div>
        </div>

        {/* Left Section: Form & App Installation instruction drawer */}
        <div className="w-full lg:w-[450px] space-y-4">
          
          {/* Main Login Form card styled exactly like the main dashboard white cards */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl relative overflow-hidden">
            
            {/* Ambient decorative bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>

            <div className="text-center mb-6">
              <h3 className="text-lg font-black text-slate-900">تفعيل مساحة العمل</h3>
              <p className="text-xs text-slate-400 mt-1">أدخل اسم نشاطك لبدء فترة التجربة المجانية الفورية</p>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-start gap-2.5 text-xs mb-4 leading-relaxed">
                <AlertCircle size={16} className="text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="font-bold">{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl flex items-start gap-2.5 text-xs mb-4 leading-relaxed animate-pulse">
                <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="font-bold">{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleDemoLogin} className="space-y-4">
              <div className="space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-600">
                  👤 اسم المحل، الماركت، أو العميل:
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="مثال: سوبر ماركت الأمل، محل البركة..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-right font-bold shadow-xs"
                  disabled={loading}
                />
              </div>

              {/* Data filler option */}
              <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl space-y-3 text-right">
                <span className="block text-[11px] font-bold text-slate-500 border-b border-slate-200 pb-1.5 mb-1">🗄️ تهيئة قاعدة بيانات مساحة العمل:</span>
                
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="start_type"
                    checked={startClean === true}
                    onChange={() => setStartClean(true)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 bg-slate-100 border-slate-300 cursor-pointer"
                    disabled={loading}
                  />
                  <div className="text-right leading-snug">
                    <span className="text-xs font-bold text-slate-700">البدء بقاعدة بيانات فارغة ونظيفة (بضائع صفرية)</span>
                    <span className="block text-[10px] text-slate-400">مثالي لإدخال بضائعك وأقسامك الحقيقية من الصفر.</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="start_type"
                    checked={startClean === false}
                    onChange={() => setStartClean(false)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 bg-slate-100 border-slate-300 cursor-pointer"
                    disabled={loading}
                  />
                  <div className="text-right leading-snug">
                    <span className="text-xs font-bold text-slate-700">تعبئة بضائع ومنتجات ديمو افتراضية (12 منتج جاهز)</span>
                    <span className="block text-[10px] text-slate-400">مثالي لتجربة الكاشير والمبيعات السريعة على الفور.</span>
                  </div>
                </label>
              </div>

              {/* Action trigger */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Clock size={14} className="animate-pulse" />
                    <span>تفعيل مساحة العمل والدخول الآمن (3 أيام مجانية)</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-3.5 border-t border-slate-100 text-center">
              <p className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                <Database size={11} className="text-emerald-500 animate-pulse" />
                <span>البيانات معزولة ومحفوظة بمفتاح Tenant-Hash محلياً</span>
              </p>
            </div>
          </div>

          {/* Collapsible Installation Guide matching layout */}
          {showInstallGuide && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-md text-right space-y-4"
            >
              <h3 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                <Download size={16} className="text-emerald-600" />
                <span>كيفية تثبيت التطبيق على جهازك:</span>
              </h3>

              {/* Installation block by platform */}
              <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                
                {/* Platform A: Phone (Android / iPhone) */}
                <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-extrabold text-slate-800 flex items-center gap-1">
                    <Smartphone size={14} className="text-emerald-600" />
                    <span>تليفونات الأندرويد والـ iPhone:</span>
                  </span>
                  <ul className="list-decimal list-inside pr-2 text-[11px] text-slate-500 space-y-1">
                    <li>افتح الرابط من متصفح <strong>Safari</strong> (للآيفون) أو <strong>Chrome</strong> (للأندرويد).</li>
                    <li><strong>للأندرويد:</strong> اضغط على زر <strong>"تثبيت التطبيق"</strong> البارز بالأعلى، أو اختر "تثبيت التطبيق" من خيارات المتصفح.</li>
                    <li><strong>للآيفون (iOS):</strong> اضغط على زر <strong>مشاركة (Share)</strong> بالأسفل، ثم مرر لأسفل واختر <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong>.</li>
                  </ul>
                </div>

                {/* Platform B: Computers (Windows / Mac) */}
                <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-extrabold text-slate-800 flex items-center gap-1">
                    <Monitor size={14} className="text-emerald-600" />
                    <span>أجهزة الكمبيوتر واللاب توب (Windows / Mac):</span>
                  </span>
                  <ul className="list-decimal list-inside pr-2 text-[11px] text-slate-500 space-y-1">
                    <li>افتح الرابط في متصفح <strong>Chrome</strong> أو <strong>Edge</strong>.</li>
                    <li>اضغط على أيقونة التثبيت <span className="bg-slate-200 px-1 py-0.2 rounded font-mono font-bold">📥</span> التي تظهر في نهاية شريط العنوان بالأعلى بجوار النجمة.</li>
                    <li>أو اضغط على زر <strong>"تثبيت التطبيق"</strong> البارز في أعلى شريط التنقل بالصفحة هنا.</li>
                  </ul>
                </div>

              </div>
              
              <div className="text-center pt-1">
                <button
                  onClick={() => setShowInstallGuide(false)}
                  className="text-[10px] font-bold text-slate-400 hover:text-slate-600"
                >
                  إغلاق دليل التثبيت ↑
                </button>
              </div>
            </motion.div>
          )}

        </div>
      </main>

      {/* 3. Footer styled exactly like the main ERP interface footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-4 border-t border-slate-800 text-center mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="font-medium text-[11px]">نظام محاسبة ونقاط بيع متكامل - محمي ومرخص للاستخدام التجاري المستقل.</p>
          <div className="flex items-center gap-1.5 text-white font-bold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>البيانات: آمنة ومشفرة ومحفوظة محلياً بالكامل</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
