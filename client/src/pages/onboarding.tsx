import { useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  MessageSquare,
  Zap,
  ArrowRight,
  Globe,
  Bot,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const STEPS = [
  { id: "welcome", titleEn: "Welcome", titleAr: "مرحباً" },
  { id: "platforms", titleEn: "Connect Platforms", titleAr: "ربط المنصات" },
  { id: "reply", titleEn: "First Reply", titleAr: "أول رد" },
  { id: "ai-settings", titleEn: "AI Settings", titleAr: "إعدادات الذكاء" },
  { id: "complete", titleEn: "Ready!", titleAr: "جاهز!" },
];

export default function Onboarding() {
  const { isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0);

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [replyData, setReplyData] = useState({
    replyEn: "",
    replyAr: "",
    keywordsEn: "",
    keywordsAr: "",
  });
  const [aiSettings, setAiSettings] = useState({
    aiEnabled: true,
    autoReplyDelay: 2,
  });

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  const createReplyMutation = useMutation({
    mutationFn: async (data: {
      replyEn: string;
      replyAr: string;
      keywordsEn: string[];
      keywordsAr: string[];
    }) => {
      return apiRequest("POST", "/api/replies", {
        replyEn: data.replyEn,
        replyAr: data.replyAr,
        keywordsEn: data.keywordsEn,
        keywordsAr: data.keywordsAr,
        isActive: true,
        sentiment: "neutral",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/replies"] });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: {
      aiEnabled: boolean;
      autoReplyDelay: number;
      connectedPlatforms: { facebook: boolean; instagram: boolean; messenger: boolean };
    }) => {
      return apiRequest("PATCH", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  const hasValidReply = replyData.replyEn.trim().length > 0 && replyData.replyAr.trim().length > 0;

  const handleNext = async () => {
    if (currentStep === 2 && hasValidReply) {
      try {
        await createReplyMutation.mutateAsync({
          replyEn: replyData.replyEn.trim(),
          replyAr: replyData.replyAr.trim(),
          keywordsEn: replyData.keywordsEn.split(",").map((k) => k.trim()).filter(Boolean),
          keywordsAr: replyData.keywordsAr.split(",").map((k) => k.trim()).filter(Boolean),
        });
        toast({
          title: isRTL ? "تم حفظ الرد" : "Reply saved",
          description: isRTL ? "تم إنشاء أول رد تلقائي" : "Your first auto-reply has been created",
        });
      } catch (error) {
        console.error("Failed to create reply:", error);
        toast({
          title: isRTL ? "خطأ" : "Error",
          description: isRTL ? "فشل في حفظ الرد" : "Failed to save reply",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStep === 3) {
      try {
        await updateSettingsMutation.mutateAsync({
          aiEnabled: aiSettings.aiEnabled,
          autoReplyDelay: aiSettings.autoReplyDelay,
          connectedPlatforms: {
            facebook: selectedPlatforms.includes("facebook"),
            instagram: selectedPlatforms.includes("instagram"),
            messenger: selectedPlatforms.includes("messenger"),
          },
        });
      } catch (error) {
        console.error("Failed to save settings:", error);
      }
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    toast({
      title: isRTL ? "مرحباً بك في FLUXO!" : "Welcome to FLUXO!",
      description: isRTL
        ? "تم إعداد حسابك بنجاح"
        : "Your account has been set up successfully",
    });
    setLocation("/dashboard");
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="text-center space-y-6 py-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">
                {isRTL ? "مرحباً بك في FLUXO" : "Welcome to FLUXO"}
              </h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                {isRTL
                  ? "دعنا نساعدك في إعداد أتمتة التجارة الاجتماعية الذكية في دقائق"
                  : "Let us help you set up intelligent social commerce automation in minutes"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-6">
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-chart-1/10 flex items-center justify-center mb-2">
                  <Globe className="w-6 h-6 text-chart-1" />
                </div>
                <p className="text-sm font-medium">
                  {isRTL ? "متعدد المنصات" : "Multi-Platform"}
                </p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-chart-2/10 flex items-center justify-center mb-2">
                  <Bot className="w-6 h-6 text-chart-2" />
                </div>
                <p className="text-sm font-medium">
                  {isRTL ? "ردود ذكية" : "Smart Replies"}
                </p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-chart-3/10 flex items-center justify-center mb-2">
                  <Zap className="w-6 h-6 text-chart-3" />
                </div>
                <p className="text-sm font-medium">
                  {isRTL ? "تحليلات فورية" : "Real-time Analytics"}
                </p>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6 py-4">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">
                {isRTL ? "اختر المنصات للربط" : "Choose Platforms to Connect"}
              </h2>
              <p className="text-muted-foreground">
                {isRTL
                  ? "يمكنك ربط هذه المنصات لاحقاً من الإعدادات"
                  : "You can connect these platforms later from settings"}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
              <Card
                className={`p-4 cursor-pointer transition-all ${
                  selectedPlatforms.includes("facebook")
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover-elevate"
                }`}
                onClick={() => togglePlatform("facebook")}
                data-testid="card-platform-facebook"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#1877F2]/10 flex items-center justify-center">
                    <SiFacebook className="w-6 h-6 text-[#1877F2]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Facebook</p>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? "تعليقات ورسائل الصفحة" : "Page comments & messages"}
                    </p>
                  </div>
                  {selectedPlatforms.includes("facebook") && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </Card>

              <Card
                className={`p-4 cursor-pointer transition-all ${
                  selectedPlatforms.includes("instagram")
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover-elevate"
                }`}
                onClick={() => togglePlatform("instagram")}
                data-testid="card-platform-instagram"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#E4405F]/10 flex items-center justify-center">
                    <SiInstagram className="w-6 h-6 text-[#E4405F]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Instagram</p>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? "تعليقات ورسائل مباشرة" : "Comments & direct messages"}
                    </p>
                  </div>
                  {selectedPlatforms.includes("instagram") && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </Card>

              <Card
                className={`p-4 cursor-pointer transition-all ${
                  selectedPlatforms.includes("messenger")
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover-elevate"
                }`}
                onClick={() => togglePlatform("messenger")}
                data-testid="card-platform-messenger"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#0084FF]/10 flex items-center justify-center">
                    <SiMessenger className="w-6 h-6 text-[#0084FF]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Messenger</p>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? "محادثات العملاء" : "Customer conversations"}
                    </p>
                  </div>
                  {selectedPlatforms.includes("messenger") && (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                </div>
              </Card>
            </div>

            {selectedPlatforms.length > 0 && (
              <div className="text-center">
                <Badge variant="secondary">
                  {selectedPlatforms.length}{" "}
                  {isRTL ? "منصات مختارة" : "platforms selected"}
                </Badge>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6 py-4">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-chart-2/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-chart-2" />
              </div>
              <h2 className="text-2xl font-bold">
                {isRTL ? "إنشاء أول رد تلقائي" : "Create Your First Auto-Reply"}
              </h2>
              <p className="text-muted-foreground">
                {isRTL
                  ? "أضف رداً ثنائي اللغة للعملاء"
                  : "Add a bilingual reply for your customers"}
              </p>
            </div>

            <div className="grid gap-6 max-w-xl mx-auto">
              <div className="space-y-2">
                <Label>{isRTL ? "الرد بالإنجليزية" : "Reply in English"}</Label>
                <Textarea
                  placeholder="e.g., Thank you for your interest! Our team will get back to you shortly."
                  value={replyData.replyEn}
                  onChange={(e) => setReplyData({ ...replyData, replyEn: e.target.value })}
                  className="min-h-[80px]"
                  data-testid="textarea-reply-en"
                />
              </div>

              <div className="space-y-2" dir="rtl">
                <Label>{isRTL ? "الرد بالعربية" : "Reply in Arabic"}</Label>
                <Textarea
                  placeholder="مثال: شكراً لاهتمامك! سيتواصل معك فريقنا قريباً."
                  value={replyData.replyAr}
                  onChange={(e) => setReplyData({ ...replyData, replyAr: e.target.value })}
                  className="min-h-[80px] font-arabic"
                  data-testid="textarea-reply-ar"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{isRTL ? "كلمات مفتاحية (EN)" : "Keywords (EN)"}</Label>
                  <Input
                    placeholder="price, info, order"
                    value={replyData.keywordsEn}
                    onChange={(e) => setReplyData({ ...replyData, keywordsEn: e.target.value })}
                    data-testid="input-keywords-en"
                  />
                </div>
                <div className="space-y-2" dir="rtl">
                  <Label>{isRTL ? "كلمات مفتاحية (AR)" : "Keywords (AR)"}</Label>
                  <Input
                    placeholder="سعر، معلومات، طلب"
                    value={replyData.keywordsAr}
                    onChange={(e) => setReplyData({ ...replyData, keywordsAr: e.target.value })}
                    className="font-arabic"
                    data-testid="input-keywords-ar"
                  />
                </div>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                {isRTL
                  ? "افصل الكلمات المفتاحية بفواصل. الكلمات المفتاحية اختيارية."
                  : "Separate keywords with commas. Keywords are optional."}
              </p>
              {!hasValidReply && (
                <p className="text-xs text-destructive text-center font-medium">
                  {isRTL
                    ? "يجب إدخال الرد باللغتين الإنجليزية والعربية للمتابعة"
                    : "Both English and Arabic replies are required to continue"}
                </p>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 py-4">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">
                {isRTL ? "إعدادات الذكاء الاصطناعي" : "AI Settings"}
              </h2>
              <p className="text-muted-foreground">
                {isRTL
                  ? "تخصيص سلوك الردود الآلية"
                  : "Customize automated reply behavior"}
              </p>
            </div>

            <Card className="p-6 max-w-md mx-auto space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <Label className="text-base font-semibold">
                    {isRTL ? "تفعيل الردود الآلية" : "Enable Auto-Replies"}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL
                      ? "السماح للذكاء الاصطناعي بالرد على الرسائل"
                      : "Allow AI to respond to messages"}
                  </p>
                </div>
                <Switch
                  checked={aiSettings.aiEnabled}
                  onCheckedChange={(checked) =>
                    setAiSettings({ ...aiSettings, aiEnabled: checked })
                  }
                  data-testid="switch-ai-onboarding"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <Label>{isRTL ? "تأخير الرد (ثواني)" : "Reply Delay (seconds)"}</Label>
                  <Input
                    type="number"
                    min={0}
                    max={30}
                    value={aiSettings.autoReplyDelay}
                    onChange={(e) =>
                      setAiSettings({ ...aiSettings, autoReplyDelay: parseInt(e.target.value) || 0 })
                    }
                    className="w-20 text-center"
                    data-testid="input-delay-onboarding"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {isRTL
                    ? "إضافة تأخير قصير يجعل الردود تبدو أكثر طبيعية"
                    : "Adding a short delay makes replies feel more natural"}
                </p>
              </div>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="text-center space-y-6 py-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">
                {isRTL ? "أنت جاهز!" : "You're All Set!"}
              </h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                {isRTL
                  ? "حسابك جاهز. يمكنك الآن البدء في إدارة التجارة الاجتماعية الخاصة بك."
                  : "Your account is ready. You can now start managing your social commerce."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-4">
              <Card className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">
                  {selectedPlatforms.length}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? "منصات" : "Platforms"}
                </p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-2xl font-bold text-chart-2">1</p>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? "رد تلقائي" : "Auto-Reply"}
                </p>
              </Card>
            </div>

            <Button
              size="lg"
              onClick={handleComplete}
              className="mt-6"
              data-testid="button-go-dashboard"
            >
              {isRTL ? "الذهاب إلى لوحة التحكم" : "Go to Dashboard"}
              <ArrowRight className={`w-4 h-4 ${isRTL ? "mr-2 rotate-180" : "ml-2"}`} />
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const BackIcon = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div className={`min-h-screen bg-background ${isRTL ? "font-arabic" : ""}`}>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="text-xl font-semibold text-primary">FLUXO</h1>
            <div className="flex items-center gap-2">
              {STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentStep
                      ? "w-8 bg-primary"
                      : index < currentStep
                        ? "bg-primary"
                        : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>
          <Progress value={progress} className="h-1" />
          <div className="flex items-center justify-between gap-4 mt-2">
            <p className="text-sm text-muted-foreground">
              {isRTL ? `الخطوة ${currentStep + 1} من ${STEPS.length}` : `Step ${currentStep + 1} of ${STEPS.length}`}
            </p>
            <p className="text-sm font-medium">
              {isRTL ? STEPS[currentStep].titleAr : STEPS[currentStep].titleEn}
            </p>
          </div>
        </div>

        <Card className="p-6 md:p-8" data-testid="card-onboarding-content">
          {renderStepContent()}

          {currentStep < STEPS.length - 1 && (
            <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={currentStep === 0}
                data-testid="button-back"
              >
                <BackIcon className="w-4 h-4" />
                {isRTL ? "السابق" : "Back"}
              </Button>

              <Button
                onClick={handleNext}
                disabled={createReplyMutation.isPending || (currentStep === 2 && !hasValidReply)}
                data-testid="button-next"
              >
                {createReplyMutation.isPending
                  ? isRTL
                    ? "جاري الحفظ..."
                    : "Saving..."
                  : currentStep === STEPS.length - 2
                    ? isRTL
                      ? "إكمال"
                      : "Complete"
                    : isRTL
                      ? "التالي"
                      : "Next"}
                <NextIcon className="w-4 h-4" />
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
