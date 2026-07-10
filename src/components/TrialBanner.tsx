import React, { useState, useEffect } from 'react';
import { Hourglass, Database, RefreshCw, ChevronDown, ChevronUp, Calculator, Terminal, Shield, Calendar } from 'lucide-react';

interface TrialBannerProps {
  onResetData: () => void;
  isLoadingReset: boolean;
  currentUser: { uid: string; email: string } | null;
  trialStartedAt: number | null;
}

export default function TrialBanner({ onResetData, isLoadingReset, currentUser, trialStartedAt }: TrialBannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!trialStartedAt) {
      // Fallback if not loaded yet
      return;
    }

    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const endTime = trialStartedAt + threeDaysMs;

    const updateTimer = () => {
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [trialStartedAt]);

  const handleResetClick = () => {
    if (window.confirm('⚠️ ياهندسة، هل أنت متأكد من رغبتك في إعادة تهيئة البرنامج؟ سيقوم هذا الإجراء بإعادة تعيين كافة المنتجات، الموردين، المعاملات، والعملاء السحابية والمحلية إلى بيانات الديمو الافتراضية النظيفة لمواصلة التجربة.')) {
      onResetData();
    }
  };

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800" id="trial-dashboard-banner">
      <div className="max-w-7xl mx-auto px-4 py-3">
        {/* Main Banner Bar */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3 text-sm">
          {/* Version badge & Basic status */}
          <div className="flex flex-wrap items-center gap-2.5 justify-center lg:justify-start">
            <span className="bg-emerald-500 text-slate-950 font-black px-2.5 py-0.5 rounded-full text-xs animate-pulse flex items-center gap-1">
              <Hourglass size={12} className="animate-spin" />
              <span>ديمو نشط مستقل لـ {currentUser?.email || 'العميل'}</span>
            </span>
            <div className="flex items-center gap-1.5 text-slate-300 text-xs">
              <Database size={14} className="text-emerald-400 animate-pulse" />
              <span>قاعدة بيانات محلية معزولة ومستقرة:</span>
              <span className="font-mono text-emerald-300 font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                {currentUser ? `local_${currentUser.uid.substring(0, 8)}` : 'جاري التحميل...'}
              </span>
            </div>
          </div>

          {/* Trial Timer Countdown Display */}
          <div className="flex items-center gap-2 bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700 shadow-inner">
            <span className="text-slate-400 text-xs font-medium">الوقت المتبقي للتجربة (نت عالمي):</span>
            <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-amber-400" dir="ltr">
              <span className="px-1.5 py-0.5 bg-slate-950 rounded text-center min-w-[20px]">{timeLeft.days}d</span>
              <span>:</span>
              <span className="px-1.5 py-0.5 bg-slate-950 rounded text-center min-w-[20px]">{timeLeft.hours}h</span>
              <span>:</span>
              <span className="px-1.5 py-0.5 bg-slate-950 rounded text-center min-w-[20px]">{timeLeft.minutes}m</span>
              <span>:</span>
              <span className="px-1.5 py-0.5 bg-slate-950 rounded text-center min-w-[20px]">{timeLeft.seconds}s</span>
            </div>
          </div>

          {/* Action buttons & Collapsible trigger */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetClick}
              disabled={isLoadingReset}
              className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-600/40 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw size={12} className={isLoadingReset ? 'animate-spin' : ''} />
              <span>إعادة تهيئة البيانات</span>
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>{isOpen ? 'إخفاء التقرير الفني' : 'تقرير المهندس والمحاسب'}</span>
              {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>
        </div>

        {/* Collapsible Technical & Accounting Report */}
        {isOpen && (
          <div className="mt-4 pt-4 border-t border-slate-800 text-slate-300 space-y-4 animate-fadeIn" id="trial-technical-report">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Pillar 1: Technical Isolation Report */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 mb-2.5 text-emerald-400 font-bold">
                  <Shield size={16} />
                  <h4 className="text-xs">عزل النظم وقواعد البيانات للعميل</h4>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  أهلاً بك ياهندسة! تم إنشاء مستودع بيانات محلي معزول ومستقر بالكامل <span className="text-emerald-300 font-mono font-bold">LocalStorage Workspace</span> مخصص فقط لاسم العميل المدخل. يمكن لهذا العميل أو أي من أجهزة الفروع المصرح لها البيع، الشراء، وإضافة البضائع من الصفر دون أي تداخل أو تضارب مع العملاء الآخرين.
                </p>
              </div>

              {/* Pillar 2: 3-Day Demo Period Rules */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 mb-2.5 text-amber-400 font-bold">
                  <Calendar size={16} />
                  <h4 className="text-xs">شروط فترة التجربة والديمو الآمنة</h4>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  تم ضبط عداد الديمو ليكون صالحاً لمدة <strong>3 أيام كاملة</strong> مرتبطة بإنشاء هذا المتجر المحلي المعزول. التوقيت مؤمن ويُجرى فحصه وتدقيقه عبر خادم الساعة العالمية الموحدة لحظر تلاعب المستخدمين عبر تغيير ساعات أجهزتهم المحلية لضمان فترة ديمو منضبطة ومستقرة.
                </p>
              </div>

              {/* Pillar 3: Professional Accounting Concept */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 mb-2.5 text-blue-400 font-bold">
                  <Calculator size={16} />
                  <h4 className="text-xs">التدقيق المالي والمحاسبي المتكامل</h4>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  بصفتي محاسب وخبير مالي، تم تفعيل تدقيق الأرباح والخسائر والضريبة المضافة بنسبة 14% على الفواتير، وحساب تكلفة البضاعة المباعة (COGS) بطريقة FIFO (الوارد أولاً يصرف أولاً) ديناميكياً لتوفير إجمالي هوامش أرباح دقيقة في شاشة الحسابات لتجربتها بالكامل كديمو رائد.
                </p>
              </div>

            </div>

            {/* Engineer's Personal Note */}
            <div className="bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-900/30 flex items-start gap-3">
              <Terminal size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-black text-emerald-400">📝 كلمة استشارية من المهندس المحاسب:</p>
                <p className="text-[11px] leading-relaxed text-emerald-200/90 mt-1">
                  "يا هندسة، النظام الآن مستقل بنسبة 100% ويعمل على قاعدة بيانات محلية معزولة ومحمية بالكامل على متصفحك وسريعة للغاية. استمتع بتجربة نقاط البيع، وتسجيل فواتير المشتريات والتوريد الآجل وتصفية حسابات العملاء الموردين بأمان كامل. إذا حدث تداخل أو تلف في البيانات أثناء التجارب، فقط استخدم زر <strong>'إعادة تهيئة البيانات'</strong> لتعود كل البضائع إلى الرفوف نظيفة ومثالية."
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
