import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

type Language = "en" | "ar";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<string, Record<Language, string>> = {
  // Landing page
  "hero.title": {
    en: "AI That Sells For You",
    ar: "الذكاء الاصطناعي الذي يبيع من أجلك"
  },
  "hero.subtitle": {
    en: "Smart automation for Facebook, Instagram, and Messenger replies, sales, and customer engagement.",
    ar: "أتمتة ذكية للردود والمبيعات عبر فيسبوك وإنستغرام وماسنجر."
  },
  "hero.cta": {
    en: "Get Started Free",
    ar: "ابدأ مجاناً"
  },
  "hero.demo": {
    en: "Watch Demo",
    ar: "شاهد العرض"
  },
  "nav.features": {
    en: "Features",
    ar: "المميزات"
  },
  "nav.pricing": {
    en: "Pricing",
    ar: "الأسعار"
  },
  "nav.about": {
    en: "About",
    ar: "عنا"
  },
  "nav.login": {
    en: "Login",
    ar: "تسجيل الدخول"
  },
  "nav.signup": {
    en: "Sign Up",
    ar: "إنشاء حساب"
  },
  // Features section
  "features.title": {
    en: "Powerful Features",
    ar: "مميزات قوية"
  },
  "features.subtitle": {
    en: "Everything you need to automate your social commerce",
    ar: "كل ما تحتاجه لأتمتة تجارتك الاجتماعية"
  },
  "features.ai.title": {
    en: "AI-Powered Replies",
    ar: "ردود بالذكاء الاصطناعي"
  },
  "features.ai.desc": {
    en: "Smart AI understands customer intent and responds in their language automatically.",
    ar: "ذكاء اصطناعي يفهم نية العميل ويرد بلغته تلقائياً."
  },
  "features.multilang.title": {
    en: "Bilingual Support",
    ar: "دعم ثنائي اللغة"
  },
  "features.multilang.desc": {
    en: "Seamlessly handles Arabic and English conversations with automatic detection.",
    ar: "يتعامل بسلاسة مع المحادثات العربية والإنجليزية مع الكشف التلقائي."
  },
  "features.analytics.title": {
    en: "Smart Analytics",
    ar: "تحليلات ذكية"
  },
  "features.analytics.desc": {
    en: "Track sentiment, response times, and conversion rates in real-time.",
    ar: "تتبع المشاعر وأوقات الاستجابة ومعدلات التحويل في الوقت الفعلي."
  },
  "features.keywords.title": {
    en: "Keyword Detection",
    ar: "كشف الكلمات المفتاحية"
  },
  "features.keywords.desc": {
    en: "Automatically detect purchase intent, complaints, and inquiries.",
    ar: "كشف تلقائي لنية الشراء والشكاوى والاستفسارات."
  },
  "features.inbox.title": {
    en: "Unified Inbox",
    ar: "صندوق وارد موحد"
  },
  "features.inbox.desc": {
    en: "Manage all platforms from one place with AI assistance.",
    ar: "إدارة جميع المنصات من مكان واحد بمساعدة الذكاء الاصطناعي."
  },
  "features.automation.title": {
    en: "24/7 Automation",
    ar: "أتمتة على مدار الساعة"
  },
  "features.automation.desc": {
    en: "Never miss a customer message, even outside business hours.",
    ar: "لا تفوت أي رسالة عميل، حتى خارج ساعات العمل."
  },
  // How it works
  "howitworks.title": {
    en: "How It Works",
    ar: "كيف يعمل"
  },
  "howitworks.step1.title": {
    en: "Connect Your Accounts",
    ar: "اربط حساباتك"
  },
  "howitworks.step1.desc": {
    en: "Link your Facebook, Instagram, and Messenger accounts in seconds.",
    ar: "اربط حسابات فيسبوك وإنستغرام وماسنجر في ثوانٍ."
  },
  "howitworks.step2.title": {
    en: "Set Up AI Rules",
    ar: "إعداد قواعد الذكاء"
  },
  "howitworks.step2.desc": {
    en: "Create reply templates and keywords for your products.",
    ar: "أنشئ قوالب ردود وكلمات مفتاحية لمنتجاتك."
  },
  "howitworks.step3.title": {
    en: "Watch Sales Grow",
    ar: "شاهد المبيعات تنمو"
  },
  "howitworks.step3.desc": {
    en: "AI handles conversations while you focus on your business.",
    ar: "الذكاء الاصطناعي يتولى المحادثات بينما تركز على عملك."
  },
  // Stats
  "stats.conversations": {
    en: "Conversations Handled",
    ar: "محادثات تمت معالجتها"
  },
  "stats.responsetime": {
    en: "Avg Response Time",
    ar: "متوسط وقت الاستجابة"
  },
  "stats.satisfaction": {
    en: "Customer Satisfaction",
    ar: "رضا العملاء"
  },
  "stats.aiaccuracy": {
    en: "AI Accuracy",
    ar: "دقة الذكاء الاصطناعي"
  },
  // CTA
  "cta.title": {
    en: "Ready to Automate Your Sales?",
    ar: "مستعد لأتمتة مبيعاتك؟"
  },
  "cta.subtitle": {
    en: "Join thousands of sellers already using FLUXO",
    ar: "انضم لآلاف البائعين الذين يستخدمون FLUXO"
  },
  "cta.button": {
    en: "Start Free Trial",
    ar: "ابدأ التجربة المجانية"
  },
  // Footer
  "footer.rights": {
    en: "All rights reserved.",
    ar: "جميع الحقوق محفوظة."
  },
  "footer.privacy": {
    en: "Privacy Policy",
    ar: "سياسة الخصوصية"
  },
  "footer.terms": {
    en: "Terms of Service",
    ar: "شروط الخدمة"
  },
  // Dashboard
  "dashboard.title": {
    en: "Dashboard",
    ar: "لوحة التحكم"
  },
  "dashboard.overview": {
    en: "Overview",
    ar: "نظرة عامة"
  },
  "dashboard.posts": {
    en: "Posts",
    ar: "المنشورات"
  },
  "dashboard.replies": {
    en: "Reply Bank",
    ar: "بنك الردود"
  },
  "dashboard.keywords": {
    en: "Keywords",
    ar: "الكلمات المفتاحية"
  },
  "dashboard.inbox": {
    en: "Inbox",
    ar: "صندوق الوارد"
  },
  "dashboard.analytics": {
    en: "Analytics",
    ar: "التحليلات"
  },
  "dashboard.settings": {
    en: "Settings",
    ar: "الإعدادات"
  },
  // Analytics labels
  "analytics.totalConversations": {
    en: "Total Conversations",
    ar: "إجمالي المحادثات"
  },
  "analytics.aiHandled": {
    en: "AI Handled",
    ar: "معالجة بالذكاء"
  },
  "analytics.avgResponseTime": {
    en: "Avg Response Time",
    ar: "متوسط وقت الاستجابة"
  },
  "analytics.sentiment": {
    en: "Sentiment",
    ar: "المشاعر"
  },
  "analytics.positive": {
    en: "Positive",
    ar: "إيجابي"
  },
  "analytics.neutral": {
    en: "Neutral",
    ar: "محايد"
  },
  "analytics.negative": {
    en: "Negative",
    ar: "سلبي"
  },
  // Posts
  "posts.title": {
    en: "Posts Management",
    ar: "إدارة المنشورات"
  },
  "posts.addNew": {
    en: "Add New Post",
    ar: "إضافة منشور جديد"
  },
  "posts.platform": {
    en: "Platform",
    ar: "المنصة"
  },
  "posts.content": {
    en: "Content",
    ar: "المحتوى"
  },
  "posts.status": {
    en: "Status",
    ar: "الحالة"
  },
  "posts.engagement": {
    en: "Engagement",
    ar: "التفاعل"
  },
  // Replies
  "replies.title": {
    en: "Reply Bank",
    ar: "بنك الردود"
  },
  "replies.addNew": {
    en: "Add New Reply",
    ar: "إضافة رد جديد"
  },
  "replies.arabic": {
    en: "Arabic Reply",
    ar: "الرد العربي"
  },
  "replies.english": {
    en: "English Reply",
    ar: "الرد الإنجليزي"
  },
  "replies.keywords": {
    en: "Keywords",
    ar: "الكلمات المفتاحية"
  },
  "replies.sentiment": {
    en: "Sentiment",
    ar: "المشاعر"
  },
  "replies.usage": {
    en: "Usage",
    ar: "الاستخدام"
  },
  // Keywords
  "keywords.title": {
    en: "Keyword Engine",
    ar: "محرك الكلمات المفتاحية"
  },
  "keywords.addNew": {
    en: "Add Keyword",
    ar: "إضافة كلمة مفتاحية"
  },
  "keywords.category": {
    en: "Category",
    ar: "الفئة"
  },
  "keywords.intent": {
    en: "Intent",
    ar: "النية"
  },
  "keywords.priority": {
    en: "Priority",
    ar: "الأولوية"
  },
  "keywords.matches": {
    en: "Matches",
    ar: "المطابقات"
  },
  // Inbox
  "inbox.title": {
    en: "Inbox",
    ar: "صندوق الوارد"
  },
  "inbox.all": {
    en: "All Messages",
    ar: "كل الرسائل"
  },
  "inbox.unread": {
    en: "Unread",
    ar: "غير مقروء"
  },
  "inbox.aiHandled": {
    en: "AI Handled",
    ar: "معالج بالذكاء"
  },
  "inbox.typeMessage": {
    en: "Type a message...",
    ar: "اكتب رسالة..."
  },
  "inbox.send": {
    en: "Send",
    ar: "إرسال"
  },
  // Settings
  "settings.title": {
    en: "Settings",
    ar: "الإعدادات"
  },
  "settings.aiSettings": {
    en: "AI Settings",
    ar: "إعدادات الذكاء"
  },
  "settings.enableAI": {
    en: "Enable AI Auto-Reply",
    ar: "تفعيل الرد التلقائي"
  },
  "settings.replyDelay": {
    en: "Reply Delay (seconds)",
    ar: "تأخير الرد (ثواني)"
  },
  "settings.language": {
    en: "Default Language",
    ar: "اللغة الافتراضية"
  },
  "settings.notifications": {
    en: "Notifications",
    ar: "الإشعارات"
  },
  "settings.workingHours": {
    en: "Working Hours",
    ar: "ساعات العمل"
  },
  "settings.platforms": {
    en: "Connected Platforms",
    ar: "المنصات المتصلة"
  },
  "settings.save": {
    en: "Save Changes",
    ar: "حفظ التغييرات"
  },
  // Common
  "common.active": {
    en: "Active",
    ar: "نشط"
  },
  "common.inactive": {
    en: "Inactive",
    ar: "غير نشط"
  },
  "common.edit": {
    en: "Edit",
    ar: "تعديل"
  },
  "common.delete": {
    en: "Delete",
    ar: "حذف"
  },
  "common.save": {
    en: "Save",
    ar: "حفظ"
  },
  "common.cancel": {
    en: "Cancel",
    ar: "إلغاء"
  },
  "common.search": {
    en: "Search...",
    ar: "بحث..."
  },
  "common.noData": {
    en: "No data available",
    ar: "لا توجد بيانات"
  },
  "common.loading": {
    en: "Loading...",
    ar: "جاري التحميل..."
  },
  // Platforms
  "platform.facebook": {
    en: "Facebook",
    ar: "فيسبوك"
  },
  "platform.instagram": {
    en: "Instagram",
    ar: "إنستغرام"
  },
  "platform.messenger": {
    en: "Messenger",
    ar: "ماسنجر"
  },
  // Testimonials
  "testimonials.title": {
    en: "What Our Customers Say",
    ar: "ماذا يقول عملاؤنا"
  },
  "testimonials.subtitle": {
    en: "Trusted by thousands of sellers across the region",
    ar: "موثوق به من آلاف البائعين في المنطقة"
  },
  "testimonials.management": {
    en: "Testimonials Management",
    ar: "إدارة التقييمات"
  },
  "testimonials.management.desc": {
    en: "Review and approve customer testimonials",
    ar: "قم بمراجعة والموافقة على تقييمات العملاء"
  },
  "testimonials.pending": {
    en: "Pending",
    ar: "قيد المراجعة"
  },
  "testimonials.approved": {
    en: "Approved",
    ar: "تمت الموافقة"
  },
  "testimonials.rejected": {
    en: "Rejected",
    ar: "مرفوض"
  },
  "testimonials.approve": {
    en: "Approve",
    ar: "موافقة"
  },
  "testimonials.reject": {
    en: "Reject",
    ar: "رفض"
  },
  "testimonials.noPending": {
    en: "No pending testimonials",
    ar: "لا توجد تقييمات قيد المراجعة"
  },
  "testimonials.noApproved": {
    en: "No approved testimonials",
    ar: "لا توجد تقييمات موافق عليها"
  },
  "testimonials.noRejected": {
    en: "No rejected testimonials",
    ar: "لا توجد تقييمات مرفوضة"
  },
  "testimonials.approvedSuccess": {
    en: "Testimonial approved successfully",
    ar: "تمت الموافقة على التقييم بنجاح"
  },
  "testimonials.rejectedSuccess": {
    en: "Testimonial rejected",
    ar: "تم رفض التقييم"
  },
  // Feedback form
  "feedback.title": {
    en: "Share Your Experience",
    ar: "شاركنا تجربتك"
  },
  "feedback.name": {
    en: "Your Name",
    ar: "اسمك"
  },
  "feedback.company": {
    en: "Company Name (Optional)",
    ar: "اسم الشركة (اختياري)"
  },
  "feedback.rating": {
    en: "Rating",
    ar: "التقييم"
  },
  "feedback.textEn": {
    en: "Your feedback in English",
    ar: "تقييمك بالإنجليزية"
  },
  "feedback.textAr": {
    en: "Your feedback in Arabic",
    ar: "تقييمك بالعربية"
  },
  "feedback.submit": {
    en: "Submit Feedback",
    ar: "إرسال التقييم"
  },
  "feedback.success": {
    en: "Thank you for your feedback!",
    ar: "شكراً لتقييمك!"
  },
  "feedback.successDesc": {
    en: "Your testimonial has been submitted for review.",
    ar: "تم إرسال تقييمك للمراجعة."
  },
  "feedback.error": {
    en: "Failed to submit feedback",
    ar: "فشل في إرسال التقييم"
  },
  // Login page
  "login.title": {
    en: "Welcome to FLUXO",
    ar: "مرحباً بك في FLUXO"
  },
  "login.subtitle": {
    en: "AI-Powered Social Commerce Automation",
    ar: "أتمتة التجارة الاجتماعية بالذكاء الاصطناعي"
  },
  "login.signInGoogle": {
    en: "Sign in with Google",
    ar: "تسجيل الدخول باستخدام جوجل"
  },
  "login.redirecting": {
    en: "Redirecting...",
    ar: "جارٍ التحويل..."
  },
  "login.authenticating": {
    en: "Authenticating...",
    ar: "جارٍ المصادقة..."
  },
  "login.secureAuth": {
    en: "Secure authentication powered by Supabase",
    ar: "مصادقة آمنة مدعومة من Supabase"
  },
  // API Keys Setup
  "setup.title": {
    en: "Configure Your API Keys",
    ar: "إعداد مفاتيح API"
  },
  "setup.subtitle": {
    en: "Connect your services to unlock the full power of FLUXO",
    ar: "اربط خدماتك لفتح القوة الكاملة لـ FLUXO"
  },
  "setup.openai": {
    en: "OpenAI API Key",
    ar: "مفتاح OpenAI API"
  },
  "setup.openaiDesc": {
    en: "For AI-powered reply generation",
    ar: "لتوليد الردود بالذكاء الاصطناعي"
  },
  "setup.gemini": {
    en: "Google Gemini API Key",
    ar: "مفتاح Google Gemini API"
  },
  "setup.geminiDesc": {
    en: "Alternative AI provider",
    ar: "مزود ذكاء اصطناعي بديل"
  },
  "setup.meta": {
    en: "Meta App ID",
    ar: "معرف تطبيق Meta"
  },
  "setup.metaDesc": {
    en: "For Facebook/Instagram integration",
    ar: "لتكامل فيسبوك/إنستغرام"
  },
  "setup.metaSecret": {
    en: "Meta App Secret",
    ar: "سر تطبيق Meta"
  },
  "setup.webhook": {
    en: "Webhook Secret",
    ar: "سر Webhook"
  },
  "setup.webhookDesc": {
    en: "For secure webhook verification",
    ar: "للتحقق الآمن من Webhook"
  },
  "setup.demoMode": {
    en: "Enable Demo Mode",
    ar: "تفعيل وضع العرض التجريبي"
  },
  "setup.demoModeDesc": {
    en: "Use mock data without real API connections",
    ar: "استخدم بيانات تجريبية بدون اتصالات API حقيقية"
  },
  "setup.save": {
    en: "Save & Continue",
    ar: "حفظ ومتابعة"
  },
  "setup.skip": {
    en: "Skip for Now",
    ar: "تخطي الآن"
  },
  "setup.success": {
    en: "API keys saved successfully!",
    ar: "تم حفظ مفاتيح API بنجاح!"
  },
  "setup.error": {
    en: "Failed to save API keys",
    ar: "فشل في حفظ مفاتيح API"
  },
  "setup.supabaseUrl": {
    en: "Supabase URL",
    ar: "رابط Supabase"
  },
  "setup.supabaseKey": {
    en: "Supabase Anon Key",
    ar: "مفتاح Supabase العام"
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("fluxo-language") as Language) || "en";
    }
    return "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("fluxo-language", lang);
  };

  useEffect(() => {
    const html = document.documentElement;
    html.dir = language === "ar" ? "rtl" : "ltr";
    html.lang = language;
    
    if (language === "ar") {
      html.classList.add("font-arabic");
    } else {
      html.classList.remove("font-arabic");
    }
  }, [language]);

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL: language === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
