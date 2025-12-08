import { useLanguage } from "@/lib/language-context";
import { LanguagePill } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, Redirect } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { 
  MessageSquare, 
  Bot, 
  BarChart3, 
  Zap, 
  Globe, 
  Clock, 
  ArrowRight,
  CheckCircle,
  Play,
  Star,
  Users,
  TrendingUp,
  Shield,
  Loader2
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { TestimonialsSection } from "@/components/testimonials-section";

export default function LandingPage() {
  const { t, isRTL } = useLanguage();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Redirect to="/dashboard/posts" />;
  }

  return (
    <div className={`min-h-screen bg-background ${isRTL ? "font-arabic" : ""}`}>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-chart-3 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-chart-3 bg-clip-text text-transparent">
                FLUXO
              </span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t("nav.features")}
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t("nav.pricing")}
              </a>
              <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t("nav.about")}
              </a>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <LanguagePill />
              <ThemeToggle />
              <a href="/api/login">
                <Button variant="outline" size="sm" data-testid="link-login">
                  {t("nav.login")}
                </Button>
              </a>
              <a href="/api/login">
                <Button size="sm" data-testid="link-signup">
                  {t("nav.signup")}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-chart-3/10" />
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-chart-3/20 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-chart-2/10 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.3)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.3)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" className="mb-6">
            <Star className="w-3 h-3 fill-chart-4 text-chart-4 mr-1" />
            {isRTL ? "أتمتة ذكية للتجارة الاجتماعية" : "AI-Powered Social Commerce"}
          </Badge>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-foreground via-primary to-chart-3 bg-clip-text text-transparent">
              FLUXO
            </span>
            <br />
            <span className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground">
              {t("hero.title")}
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <a href="/api/login">
              <Button size="lg" className="gap-2 text-lg px-8" data-testid="button-get-started">
                {t("hero.cta")}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </a>
            <Button variant="outline" size="lg" className="gap-2 text-lg px-8" data-testid="button-watch-demo">
              <Play className="w-5 h-5" />
              {t("hero.demo")}
            </Button>
          </div>

          {/* Platform logos */}
          <div className="flex items-center justify-center gap-8 text-muted-foreground">
            <div className="flex items-center gap-2">
              <SiFacebook className="w-6 h-6 text-[#1877F2]" />
              <span className="text-sm hidden sm:inline">Facebook</span>
            </div>
            <div className="flex items-center gap-2">
              <SiInstagram className="w-6 h-6 text-[#E4405F]" />
              <span className="text-sm hidden sm:inline">Instagram</span>
            </div>
            <div className="flex items-center gap-2">
              <SiMessenger className="w-6 h-6 text-[#0084FF]" />
              <span className="text-sm hidden sm:inline">Messenger</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border/50 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "1M+", label: t("stats.conversations"), icon: MessageSquare },
              { value: "<3s", label: t("stats.responsetime"), icon: Clock },
              { value: "98%", label: t("stats.satisfaction"), icon: Star },
              { value: "95%", label: t("stats.aiaccuracy"), icon: Bot },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-primary" />
                <div className="text-3xl sm:text-4xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              {isRTL ? "المميزات" : "Features"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {t("features.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("features.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Bot, title: t("features.ai.title"), desc: t("features.ai.desc"), color: "text-primary" },
              { icon: Globe, title: t("features.multilang.title"), desc: t("features.multilang.desc"), color: "text-chart-2" },
              { icon: BarChart3, title: t("features.analytics.title"), desc: t("features.analytics.desc"), color: "text-chart-3" },
              { icon: Zap, title: t("features.keywords.title"), desc: t("features.keywords.desc"), color: "text-chart-4" },
              { icon: MessageSquare, title: t("features.inbox.title"), desc: t("features.inbox.desc"), color: "text-chart-5" },
              { icon: Clock, title: t("features.automation.title"), desc: t("features.automation.desc"), color: "text-primary" },
            ].map((feature, index) => (
              <Card key={index} className="p-6 hover-elevate cursor-default">
                <feature.icon className={`w-10 h-10 ${feature.color} mb-4`} />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              {isRTL ? "كيف يعمل" : "How It Works"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {t("howitworks.title")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: t("howitworks.step1.title"), desc: t("howitworks.step1.desc"), icon: Users },
              { step: "02", title: t("howitworks.step2.title"), desc: t("howitworks.step2.desc"), icon: Bot },
              { step: "03", title: t("howitworks.step3.title"), desc: t("howitworks.step3.desc"), icon: TrendingUp },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-8xl font-bold text-primary/10 absolute -top-4 -left-2">
                  {item.step}
                </div>
                <Card className="p-6 relative z-10">
                  <item.icon className="w-10 h-10 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Integration */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              {isRTL ? "التكامل" : "Integrations"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {isRTL ? "متصل بمنصاتك المفضلة" : "Connected to Your Platforms"}
            </h2>
          </div>

          <div className="flex items-center justify-center gap-8 flex-wrap">
            {[
              { icon: SiFacebook, name: "Facebook", color: "#1877F2" },
              { icon: SiInstagram, name: "Instagram", color: "#E4405F" },
              { icon: SiMessenger, name: "Messenger", color: "#0084FF" },
            ].map((platform, index) => (
              <Card key={index} className="p-8 flex flex-col items-center gap-4 hover-elevate cursor-default">
                <platform.icon className="w-16 h-16" style={{ color: platform.color }} />
                <span className="text-lg font-semibold">{platform.name}</span>
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="w-3 h-3 text-chart-2" />
                  {isRTL ? "متصل" : "Connected"}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Intelligence Section */}
      <section className="py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">
                {isRTL ? "ذكاء اصطناعي" : "AI Intelligence"}
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                {isRTL ? "يفهم لغة عملائك" : "Understands Your Customers"}
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                {isRTL 
                  ? "نظام الذكاء الاصطناعي يكتشف تلقائياً لغة العميل ويرد بنفس اللغة، سواء كانت عربية أو إنجليزية."
                  : "Our AI system automatically detects customer language and responds accordingly, whether Arabic or English."}
              </p>
              
              <div className="space-y-4">
                {[
                  isRTL ? "كشف تلقائي للغة" : "Automatic Language Detection",
                  isRTL ? "تحليل المشاعر والنوايا" : "Sentiment & Intent Analysis",
                  isRTL ? "ردود مخصصة للسياق" : "Context-Aware Responses",
                  isRTL ? "تعلم مستمر من تفاعلاتك" : "Continuous Learning",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-chart-2 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card className="p-6">
              <div className="space-y-4">
                {/* Sample conversation */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-chart-5 flex items-center justify-center text-white text-sm">
                    A
                  </div>
                  <div className="flex-1">
                    <div className="bg-muted rounded-lg p-3 rounded-tl-none">
                      <p className="text-sm font-arabic">كم سعر المنتج؟</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        <Globe className="w-3 h-3 mr-1" />
                        {isRTL ? "عربي" : "Arabic"}
                      </Badge>
                      <Badge variant="outline" className="text-xs text-chart-2">
                        {isRTL ? "نية شراء" : "Purchase Intent"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <div className="flex-1 max-w-xs">
                    <div className="bg-primary text-primary-foreground rounded-lg p-3 rounded-tr-none ms-auto">
                      <p className="text-sm font-arabic">مرحباً! سعر المنتج 150 ريال مع التوصيل المجاني</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 justify-end">
                      <Badge variant="secondary" className="text-xs gap-1">
                        <Bot className="w-3 h-3" />
                        {isRTL ? "رد آلي" : "AI Reply"}
                      </Badge>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary-foreground" />
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-chart-4 flex items-center justify-center text-white text-sm">
                    B
                  </div>
                  <div className="flex-1">
                    <div className="bg-muted rounded-lg p-3 rounded-tl-none">
                      <p className="text-sm">What colors do you have?</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        <Globe className="w-3 h-3 mr-1" />
                        {isRTL ? "إنجليزي" : "English"}
                      </Badge>
                      <Badge variant="outline" className="text-xs text-chart-4">
                        {isRTL ? "استفسار" : "Inquiry"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <div className="flex-1 max-w-xs">
                    <div className="bg-primary text-primary-foreground rounded-lg p-3 rounded-tr-none ms-auto">
                      <p className="text-sm">Hi! We have Black, White, and Navy Blue. Which one interests you?</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 justify-end">
                      <Badge variant="secondary" className="text-xs gap-1">
                        <Bot className="w-3 h-3" />
                        {isRTL ? "رد آلي" : "AI Reply"}
                      </Badge>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary-foreground" />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Pricing Preview */}
      <section id="pricing" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              {isRTL ? "الأسعار" : "Pricing"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {isRTL ? "خطط تناسب الجميع" : "Plans for Everyone"}
            </h2>
            <p className="text-lg text-muted-foreground">
              {isRTL ? "MVP - قريباً ستتوفر خيارات الدفع" : "MVP - Payment options coming soon"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: isRTL ? "مجاني" : "Free",
                price: "$0",
                features: [
                  isRTL ? "100 رد شهرياً" : "100 replies/month",
                  isRTL ? "منصة واحدة" : "1 platform",
                  isRTL ? "تحليلات أساسية" : "Basic analytics",
                ],
              },
              {
                name: isRTL ? "احترافي" : "Pro",
                price: "$29",
                popular: true,
                features: [
                  isRTL ? "ردود غير محدودة" : "Unlimited replies",
                  isRTL ? "جميع المنصات" : "All platforms",
                  isRTL ? "تحليلات متقدمة" : "Advanced analytics",
                  isRTL ? "دعم أولوية" : "Priority support",
                ],
              },
              {
                name: isRTL ? "مؤسسات" : "Enterprise",
                price: isRTL ? "مخصص" : "Custom",
                features: [
                  isRTL ? "كل مميزات Pro" : "Everything in Pro",
                  isRTL ? "API مخصص" : "Custom API",
                  isRTL ? "مدير حساب" : "Account manager",
                  isRTL ? "SLA مخصص" : "Custom SLA",
                ],
              },
            ].map((plan, index) => (
              <Card key={index} className={`p-6 relative ${plan.popular ? "border-primary" : ""}`}>
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    {isRTL ? "الأكثر شعبية" : "Most Popular"}
                  </Badge>
                )}
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="text-3xl font-bold mb-4">
                  {plan.price}
                  {plan.price !== (isRTL ? "مخصص" : "Custom") && (
                    <span className="text-sm font-normal text-muted-foreground">/{isRTL ? "شهر" : "month"}</span>
                  )}
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button variant={plan.popular ? "default" : "outline"} className="w-full">
                  {isRTL ? "ابدأ الآن" : "Get Started"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              {isRTL ? "أمان على مستوى المؤسسات" : "Enterprise-Grade Security"}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? "بياناتك محمية بأعلى معايير الأمان. نحن متوافقون مع GDPR ونستخدم تشفير end-to-end."
                : "Your data is protected with the highest security standards. We're GDPR compliant and use end-to-end encryption."}
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-12 text-center bg-gradient-to-br from-primary/10 to-chart-3/10 border-primary/20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {t("cta.title")}
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              {t("cta.subtitle")}
            </p>
            <a href="/api/login">
              <Button size="lg" className="gap-2 text-lg px-8" data-testid="button-cta-trial">
                {t("cta.button")}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </a>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="py-12 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-chart-3 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">FLUXO</span>
            </div>

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                {t("footer.privacy")}
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                {t("footer.terms")}
              </a>
            </div>

            <div className="text-sm text-muted-foreground">
              © 2024 FLUXO. {t("footer.rights")}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
