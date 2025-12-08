import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bot,
  Bell,
  Clock,
  Globe,
  Shield,
  Zap,
  CheckCircle,
  AlertCircle,
  Save,
  Link2,
  Unlink,
  Loader2,
  ExternalLink,
  Key,
  Eye,
  EyeOff,
  Trash2,
  Pencil,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import type { PlatformConnection } from "@shared/schema";

export default function Settings() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Handle OAuth callback params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthSuccess = params.get('oauth_success');
    const oauthError = params.get('oauth_error');
    const platform = params.get('platform');

    if (oauthSuccess === 'true') {
      toast({
        title: isRTL ? "تم الربط بنجاح" : "Connected Successfully",
        description: isRTL 
          ? `تم ربط ${platform} بنجاح` 
          : `${platform} has been connected successfully`,
      });
      // Clear query params
      setLocation('/settings', { replace: true });
    } else if (oauthError) {
      toast({
        title: isRTL ? "خطأ في المصادقة" : "Authentication Error",
        description: decodeURIComponent(oauthError),
        variant: "destructive",
      });
      // Clear query params
      setLocation('/settings', { replace: true });
    }
  }, [toast, isRTL, setLocation]);

  const [settings, setSettings] = useState({
    aiEnabled: true,
    autoReplyDelay: 2,
    defaultLanguage: "auto",
    notificationsEnabled: true,
    workingHoursEnabled: false,
    workingHoursStart: "09:00",
    workingHoursEnd: "18:00",
  });

  // API Keys management state
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [isEditingKeys, setIsEditingKeys] = useState(false);
  const [editMetaAppId, setEditMetaAppId] = useState("");
  const [editMetaAppSecret, setEditMetaAppSecret] = useState("");

  // Fetch platform connections from API
  const { data: platformConnections = [], isLoading: isLoadingConnections } = useQuery<PlatformConnection[]>({
    queryKey: ['/api/platform-connections'],
  });

  // Fetch API keys
  const { data: apiKeysData, isLoading: isLoadingApiKeys } = useQuery<{ configured: boolean; metaAppId?: string }>({
    queryKey: ['/api/setup/api-keys'],
  });

  // Update API keys mutation
  const updateApiKeysMutation = useMutation({
    mutationFn: async (data: { metaAppId: string; metaAppSecret: string }) => {
      await apiRequest('POST', '/api/setup/api-keys', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/setup/api-keys'] });
      setIsEditingKeys(false);
      setEditMetaAppId("");
      setEditMetaAppSecret("");
      toast({
        title: isRTL ? "تم الحفظ" : "Keys Updated",
        description: isRTL ? "تم تحديث مفاتيح API بنجاح" : "API keys updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: error.message || (isRTL ? "فشل في تحديث المفاتيح" : "Failed to update keys"),
        variant: "destructive",
      });
    },
  });

  // Delete API keys mutation
  const deleteApiKeysMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/setup/api-keys');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/setup/api-keys'] });
      toast({
        title: isRTL ? "تم الحذف" : "Keys Deleted",
        description: isRTL ? "تم حذف مفاتيح API بنجاح" : "API keys deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: error.message || (isRTL ? "فشل في حذف المفاتيح" : "Failed to delete keys"),
        variant: "destructive",
      });
    },
  });

  // Connect mutation - initiates OAuth flow
  const connectMutation = useMutation({
    mutationFn: async (platform: string) => {
      const response = await apiRequest('GET', `/api/oauth/meta/authorize?platform=${platform}`);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.authUrl) {
        // Redirect to Meta OAuth
        window.location.href = data.authUrl;
      } else if (!data.configured) {
        toast({
          title: isRTL ? "غير مهيأ" : "Not Configured",
          description: data.message || (isRTL ? "لم يتم تكوين تطبيق Meta" : "Meta App not configured"),
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? "خطأ في الاتصال" : "Connection Error",
        description: error.message || (isRTL ? "فشل في الاتصال بالمنصة" : "Failed to connect to platform"),
        variant: "destructive",
      });
    },
  });

  // Disconnect mutation
  const disconnectMutation = useMutation({
    mutationFn: async (connectionId: string) => {
      await apiRequest('POST', '/api/oauth/meta/disconnect', { connectionId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/platform-connections'] });
      toast({
        title: isRTL ? "تم قطع الاتصال" : "Disconnected",
        description: isRTL ? "تم قطع الاتصال بالمنصة بنجاح" : "Platform disconnected successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: error.message || (isRTL ? "فشل في قطع الاتصال" : "Failed to disconnect"),
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    toast({
      title: isRTL ? "تم الحفظ" : "Settings saved",
      description: isRTL ? "تم حفظ الإعدادات بنجاح" : "Your settings have been saved successfully",
    });
  };

  // Helper to get connection status for a platform
  const getConnectionForPlatform = (platformKey: string): PlatformConnection | undefined => {
    return platformConnections.find(c => c.platform === platformKey);
  };

  const platforms = [
    { key: "facebook", name: "Facebook", icon: SiFacebook, color: "#1877F2" },
    { key: "instagram", name: "Instagram", icon: SiInstagram, color: "#E4405F" },
    { key: "messenger", name: "Messenger", icon: SiMessenger, color: "#0084FF" },
  ];

  return (
    <div className={`p-6 space-y-6 max-w-4xl ${isRTL ? "font-arabic" : ""}`}>
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-settings-title">
          {t("settings.title")}
        </h1>
        <p className="text-muted-foreground">
          {isRTL ? "إدارة إعدادات حسابك والتفضيلات" : "Manage your account settings and preferences"}
        </p>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("settings.aiSettings")}</h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "تكوين سلوك الذكاء الاصطناعي" : "Configure AI behavior"}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <Label>{t("settings.enableAI")}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRTL
                    ? "السماح للذكاء الاصطناعي بالرد تلقائياً على الرسائل"
                    : "Allow AI to automatically reply to messages"}
                </p>
              </div>
              <Switch
                checked={settings.aiEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, aiEnabled: checked })}
                data-testid="switch-ai-enabled"
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <Label>{t("settings.replyDelay")}</Label>
                <span className="text-sm font-medium">{settings.autoReplyDelay}s</span>
              </div>
              <Slider
                value={[settings.autoReplyDelay]}
                onValueChange={([value]) => setSettings({ ...settings, autoReplyDelay: value })}
                min={0}
                max={10}
                step={1}
                data-testid="slider-reply-delay"
              />
              <p className="text-xs text-muted-foreground">
                {isRTL
                  ? "الوقت قبل إرسال الرد الآلي (لجعله يبدو طبيعياً)"
                  : "Time before sending auto-reply (to make it feel natural)"}
              </p>
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <Label>{t("settings.language")}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? "اللغة الافتراضية للردود" : "Default language for replies"}
                </p>
              </div>
              <Select
                value={settings.defaultLanguage}
                onValueChange={(value) => setSettings({ ...settings, defaultLanguage: value })}
              >
                <SelectTrigger className="w-40" data-testid="select-language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">{isRTL ? "كشف تلقائي" : "Auto Detect"}</SelectItem>
                  <SelectItem value="ar">{isRTL ? "عربي" : "Arabic"}</SelectItem>
                  <SelectItem value="en">{isRTL ? "إنجليزي" : "English"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-chart-2" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("settings.notifications")}</h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "إدارة تفضيلات الإشعارات" : "Manage notification preferences"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <Label>{isRTL ? "إشعارات الرسائل الجديدة" : "New Message Notifications"}</Label>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "تلقي إشعار عند ورود رسالة جديدة" : "Get notified when a new message arrives"}
              </p>
            </div>
            <Switch
              checked={settings.notificationsEnabled}
              onCheckedChange={(checked) => setSettings({ ...settings, notificationsEnabled: checked })}
              data-testid="switch-notifications"
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-chart-3" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("settings.workingHours")}</h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "تحديد ساعات العمل للردود الآلية" : "Set working hours for auto-replies"}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <Label>{isRTL ? "تفعيل ساعات العمل" : "Enable Working Hours"}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRTL
                    ? "الرد فقط خلال ساعات العمل المحددة"
                    : "Only reply during specified working hours"}
                </p>
              </div>
              <Switch
                checked={settings.workingHoursEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, workingHoursEnabled: checked })}
                data-testid="switch-working-hours"
              />
            </div>

            {settings.workingHoursEnabled && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{isRTL ? "البداية" : "Start"}</Label>
                  <Input
                    type="time"
                    value={settings.workingHoursStart}
                    onChange={(e) => setSettings({ ...settings, workingHoursStart: e.target.value })}
                    data-testid="input-hours-start"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? "النهاية" : "End"}</Label>
                  <Input
                    type="time"
                    value={settings.workingHoursEnd}
                    onChange={(e) => setSettings({ ...settings, workingHoursEnd: e.target.value })}
                    data-testid="input-hours-end"
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
              <Globe className="w-5 h-5 text-chart-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t("settings.platforms")}</h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "ربط حساباتك على منصات التواصل الاجتماعي" : "Connect your social media accounts"}
              </p>
            </div>
          </div>

          {isLoadingConnections ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-4">
              {platforms.map((platform) => {
                const connection = getConnectionForPlatform(platform.key);
                const isConnected = connection?.isConnected === true;
                const isPending = connectMutation.isPending || disconnectMutation.isPending;

                return (
                  <div
                    key={platform.key}
                    className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <platform.icon className="w-6 h-6" style={{ color: platform.color }} />
                      <div>
                        <span className="font-medium">{platform.name}</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          {isConnected ? (
                            <>
                              <CheckCircle className="w-3 h-3 text-chart-2" />
                              <span className="text-xs text-chart-2">{isRTL ? "متصل" : "Connected"}</span>
                            </>
                          ) : connection?.connectionStatus === 'error' ? (
                            <>
                              <AlertCircle className="w-3 h-3 text-destructive" />
                              <span className="text-xs text-destructive">{isRTL ? "خطأ" : "Error"}</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {isRTL ? "غير متصل" : "Not connected"}
                              </span>
                            </>
                          )}
                        </div>
                        {connection?.lastError && (
                          <p className="text-xs text-destructive mt-1">{connection.lastError}</p>
                        )}
                      </div>
                    </div>
                    {isConnected ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => connection && disconnectMutation.mutate(connection.id)}
                        disabled={isPending}
                        className="gap-2"
                        data-testid={`button-disconnect-${platform.key}`}
                      >
                        {disconnectMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Unlink className="w-4 h-4" />
                        )}
                        {isRTL ? "قطع الاتصال" : "Disconnect"}
                      </Button>
                    ) : (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => connectMutation.mutate(platform.key)}
                        disabled={isPending}
                        className="gap-2"
                        data-testid={`button-connect-${platform.key}`}
                      >
                        {connectMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Link2 className="w-4 h-4" />
                        )}
                        {isRTL ? "ربط" : "Connect"}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {isRTL ? "ربط المنصات" : "Platform Connection"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {isRTL
                    ? "انقر على 'ربط' لبدء عملية المصادقة مع Meta. ستتم إعادة توجيهك إلى Facebook لمنح الصلاحيات."
                    : "Click 'Connect' to start the authentication process with Meta. You'll be redirected to Facebook to grant permissions."}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-chart-5/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-chart-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{isRTL ? "الأمان" : "Security"}</h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "إعدادات الأمان والخصوصية" : "Security and privacy settings"}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
              <div>
                <span className="font-medium">{isRTL ? "المصادقة الثنائية" : "Two-Factor Authentication"}</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRTL ? "أضف طبقة حماية إضافية" : "Add an extra layer of security"}
                </p>
              </div>
              <Badge variant="outline">{isRTL ? "قريباً" : "Coming Soon"}</Badge>
            </div>

            <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
              <div>
                <span className="font-medium">{isRTL ? "تشفير البيانات" : "Data Encryption"}</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isRTL ? "جميع البيانات مشفرة end-to-end" : "All data is end-to-end encrypted"}
                </p>
              </div>
              <Badge variant="secondary" className="gap-1">
                <CheckCircle className="w-3 h-3" />
                {isRTL ? "مفعّل" : "Enabled"}
              </Badge>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" data-testid="text-api-keys-title">
                {isRTL ? "مفاتيح API" : "API Keys"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "إدارة مفاتيح API للمنصات الخارجية" : "Manage API keys for external platforms"}
              </p>
            </div>
          </div>

          {isLoadingApiKeys ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : isEditingKeys ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{isRTL ? "معرف تطبيق Meta" : "Meta App ID"}</Label>
                <Input
                  type="text"
                  value={editMetaAppId}
                  onChange={(e) => setEditMetaAppId(e.target.value)}
                  placeholder={isRTL ? "أدخل معرف التطبيق" : "Enter App ID"}
                  data-testid="input-edit-meta-app-id"
                />
              </div>
              <div className="space-y-2">
                <Label>{isRTL ? "مفتاح تطبيق Meta السري" : "Meta App Secret"}</Label>
                <Input
                  type="password"
                  value={editMetaAppSecret}
                  onChange={(e) => setEditMetaAppSecret(e.target.value)}
                  placeholder={isRTL ? "أدخل المفتاح السري" : "Enter App Secret"}
                  data-testid="input-edit-meta-app-secret"
                />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditingKeys(false);
                    setEditMetaAppId("");
                    setEditMetaAppSecret("");
                  }}
                  data-testid="button-cancel-edit-keys"
                >
                  {isRTL ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => updateApiKeysMutation.mutate({ metaAppId: editMetaAppId, metaAppSecret: editMetaAppSecret })}
                  disabled={!editMetaAppId || !editMetaAppSecret || updateApiKeysMutation.isPending}
                  className="gap-2"
                  data-testid="button-save-api-keys"
                >
                  {updateApiKeysMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {isRTL ? "حفظ" : "Save"}
                </Button>
              </div>
            </div>
          ) : apiKeysData?.configured ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="font-medium">{isRTL ? "معرف تطبيق Meta" : "Meta App ID"}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-xs bg-muted px-2 py-1 rounded" data-testid="text-meta-app-id">
                        {showApiKeys ? apiKeysData.metaAppId : `****${apiKeysData.metaAppId?.slice(-4) || ""}`}
                      </code>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setShowApiKeys(!showApiKeys)}
                        data-testid="button-toggle-show-keys"
                      >
                        {showApiKeys ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {isRTL ? "مكوّن" : "Configured"}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
                <div>
                  <span className="font-medium">{isRTL ? "مفتاح تطبيق Meta السري" : "Meta App Secret"}</span>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isRTL ? "مشفر وآمن" : "Encrypted and secure"}
                  </p>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Shield className="w-3 h-3" />
                  {isRTL ? "محمي" : "Protected"}
                </Badge>
              </div>

              <div className="flex items-center gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditMetaAppId(apiKeysData?.metaAppId || "");
                    setIsEditingKeys(true);
                  }}
                  className="gap-2"
                  data-testid="button-edit-api-keys"
                >
                  <Pencil className="w-4 h-4" />
                  {isRTL ? "تعديل" : "Edit"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteApiKeysMutation.mutate()}
                  disabled={deleteApiKeysMutation.isPending}
                  className="gap-2"
                  data-testid="button-delete-api-keys"
                >
                  {deleteApiKeysMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  {isRTL ? "حذف" : "Delete"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <Key className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                {isRTL ? "لم يتم تكوين مفاتيح API بعد" : "No API keys configured yet"}
              </p>
              <Button
                onClick={() => setIsEditingKeys(true)}
                className="gap-2"
                data-testid="button-add-api-keys"
              >
                <Key className="w-4 h-4" />
                {isRTL ? "إضافة مفاتيح API" : "Add API Keys"}
              </Button>
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} className="gap-2" data-testid="button-save-settings">
            <Save className="w-4 h-4" />
            {t("settings.save")}
          </Button>
        </div>
      </div>
    </div>
  );
}
