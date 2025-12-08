import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { 
  Loader2, Key, Database, Brain, Shield, CheckCircle, AlertCircle,
  Eye, EyeOff, Save, ArrowLeft, Trash2
} from 'lucide-react';
import { SiFacebook, SiOpenai } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/lib/language-context';
import { Link } from 'wouter';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const apiKeysSchema = z.object({
  supabaseUrl: z.string().url({ message: 'Must be a valid URL' }).optional().or(z.literal('')),
  supabaseAnonKey: z.string().optional().or(z.literal('')),
  openaiApiKey: z.string().optional().or(z.literal('')).refine(
    (val) => !val || val.startsWith('sk-'),
    { message: 'OpenAI key must start with sk-' }
  ),
  metaAppId: z.string().optional().or(z.literal('')),
  metaAppSecret: z.string().optional().or(z.literal('')),
  webhookSecret: z.string().optional().or(z.literal('')).refine(
    (val) => !val || val.length >= 8,
    { message: 'Webhook secret must be at least 8 characters' }
  ),
  demoMode: z.boolean().default(false),
});

type ApiKeysFormData = z.infer<typeof apiKeysSchema>;

interface ApiKeysResponse {
  configured: boolean;
  metaAppId?: string;
  supabaseUrl?: string;
  hasOpenAI?: boolean;
  hasSupabase?: boolean;
  hasWebhookSecret?: boolean;
  demoMode?: boolean;
}

export default function SettingsApiKeys() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: apiKeysData, isLoading } = useQuery<ApiKeysResponse>({
    queryKey: ['/api/setup/api-keys'],
  });

  const form = useForm<ApiKeysFormData>({
    resolver: zodResolver(apiKeysSchema),
    defaultValues: {
      supabaseUrl: '',
      supabaseAnonKey: '',
      openaiApiKey: '',
      metaAppId: '',
      metaAppSecret: '',
      webhookSecret: '',
      demoMode: false,
    },
  });

  useEffect(() => {
    if (apiKeysData) {
      form.reset({
        supabaseUrl: apiKeysData.supabaseUrl || '',
        supabaseAnonKey: '',
        openaiApiKey: '',
        metaAppId: apiKeysData.metaAppId || '',
        metaAppSecret: '',
        webhookSecret: '',
        demoMode: apiKeysData.demoMode || false,
      });
    }
  }, [apiKeysData, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: ApiKeysFormData) => {
      const response = await apiRequest('POST', '/api/setup/api-keys', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/setup/api-keys'] });
      toast({
        title: isRTL ? 'تم الحفظ' : 'Keys Saved',
        description: isRTL ? 'تم حفظ مفاتيح API بنجاح' : 'API keys saved successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error.message || (isRTL ? 'فشل في حفظ المفاتيح' : 'Failed to save keys'),
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/setup/api-keys');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/setup/api-keys'] });
      form.reset();
      toast({
        title: isRTL ? 'تم الحذف' : 'Keys Deleted',
        description: isRTL ? 'تم حذف مفاتيح API بنجاح' : 'API keys deleted successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error.message || (isRTL ? 'فشل في حذف المفاتيح' : 'Failed to delete keys'),
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ApiKeysFormData) => {
    const filteredData: Partial<ApiKeysFormData> = {};
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== '' && value !== undefined && value !== null) {
        (filteredData as Record<string, unknown>)[key] = value;
      }
    });
    
    if (Object.keys(filteredData).length === 0 || 
        (Object.keys(filteredData).length === 1 && 'demoMode' in filteredData && !filteredData.demoMode)) {
      toast({
        title: isRTL ? 'لا توجد تغييرات' : 'No Changes',
        description: isRTL ? 'الرجاء إدخال مفتاح واحد على الأقل' : 'Please enter at least one key to save',
        variant: 'destructive',
      });
      return;
    }
    
    saveMutation.mutate(filteredData as ApiKeysFormData);
  };

  const toggleShowSecret = (field: string) => {
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const apiKeyGroups = [
    {
      title: isRTL ? 'Supabase' : 'Supabase',
      description: isRTL ? 'قاعدة البيانات والمصادقة' : 'Database and authentication',
      icon: Database,
      iconColor: 'text-emerald-500',
      configured: apiKeysData?.hasSupabase,
      fields: [
        { name: 'supabaseUrl' as const, label: 'Supabase URL', isSecret: false },
        { name: 'supabaseAnonKey' as const, label: 'Supabase Anon Key', isSecret: true },
      ],
    },
    {
      title: 'OpenAI',
      description: isRTL ? 'الذكاء الاصطناعي للردود' : 'AI for smart replies',
      icon: SiOpenai,
      iconColor: 'text-emerald-400',
      configured: apiKeysData?.hasOpenAI,
      fields: [
        { name: 'openaiApiKey' as const, label: 'OpenAI API Key', isSecret: true },
      ],
    },
    {
      title: 'Meta',
      description: isRTL ? 'فيسبوك وإنستغرام' : 'Facebook and Instagram',
      icon: SiFacebook,
      iconColor: 'text-blue-500',
      configured: !!apiKeysData?.metaAppId,
      fields: [
        { name: 'metaAppId' as const, label: 'Meta App ID', isSecret: false },
        { name: 'metaAppSecret' as const, label: 'Meta App Secret', isSecret: true },
      ],
    },
    {
      title: isRTL ? 'الأمان' : 'Security',
      description: isRTL ? 'مفاتيح Webhook' : 'Webhook keys',
      icon: Shield,
      iconColor: 'text-amber-500',
      configured: apiKeysData?.hasWebhookSecret,
      fields: [
        { name: 'webhookSecret' as const, label: 'Webhook Secret', isSecret: true },
      ],
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 max-w-4xl ${isRTL ? 'font-arabic' : ''}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/settings">
            <Button variant="ghost" size="icon" data-testid="button-back-settings">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-api-keys-title">
              {isRTL ? 'مفاتيح API' : 'API Keys'}
            </h1>
            <p className="text-muted-foreground">
              {isRTL ? 'إدارة مفاتيح API للمنصات الخارجية' : 'Manage API keys for external platforms'}
            </p>
          </div>
        </div>

        {apiKeysData?.configured && (
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" data-testid="button-delete-all-keys">
                <Trash2 className="w-4 h-4 mr-2" />
                {isRTL ? 'حذف الكل' : 'Delete All'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {isRTL ? 'حذف جميع مفاتيح API؟' : 'Delete all API keys?'}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {isRTL 
                    ? 'سيؤدي هذا إلى حذف جميع مفاتيح API المحفوظة. لا يمكن التراجع عن هذا الإجراء.'
                    : 'This will delete all saved API keys. This action cannot be undone.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleteMutation.isPending}>
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    deleteMutation.mutate(undefined, {
                      onSuccess: () => setDeleteDialogOpen(false),
                    });
                  }}
                  disabled={deleteMutation.isPending}
                  className="bg-destructive text-destructive-foreground"
                  data-testid="button-confirm-delete"
                >
                  {deleteMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {isRTL ? 'جاري الحذف...' : 'Deleting...'}
                    </>
                  ) : (
                    isRTL ? 'حذف' : 'Delete'
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {apiKeyGroups.map((group) => (
            <Card key={group.title} className="border-border/50">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-md bg-muted ${group.iconColor}`}>
                      <group.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{group.title}</CardTitle>
                      <CardDescription>{group.description}</CardDescription>
                    </div>
                  </div>
                  {group.configured ? (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {isRTL ? 'مهيأ' : 'Configured'}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <AlertCircle className="w-3 h-3" />
                      {isRTL ? 'غير مهيأ' : 'Not configured'}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {group.fields.map((field) => (
                  <FormField
                    key={field.name}
                    control={form.control}
                    name={field.name}
                    render={({ field: formField }) => (
                      <FormItem>
                        <FormLabel>{field.label}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...formField}
                              type={field.isSecret && !showSecrets[field.name] ? 'password' : 'text'}
                              placeholder={group.configured ? '••••••••' : `Enter ${field.label}`}
                              data-testid={`input-${field.name}`}
                              className={field.isSecret ? 'pr-10' : ''}
                            />
                            {field.isSecret && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-0 top-0 h-full"
                                onClick={() => toggleShowSecret(field.name)}
                                data-testid={`button-toggle-${field.name}`}
                              >
                                {showSecrets[field.name] ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </Button>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </CardContent>
            </Card>
          ))}

          <Card className="border-border/50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-muted text-purple-500">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">
                    {isRTL ? 'وضع العرض التجريبي' : 'Demo Mode'}
                  </CardTitle>
                  <CardDescription>
                    {isRTL ? 'تشغيل بدون مفاتيح API حقيقية' : 'Run without real API keys'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="demoMode"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        {isRTL ? 'تفعيل وضع العرض' : 'Enable Demo Mode'}
                      </FormLabel>
                      <FormDescription>
                        {isRTL 
                          ? 'يستخدم بيانات تجريبية بدلاً من الاتصال الحقيقي'
                          : 'Uses mock data instead of real connections'}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-demo-mode"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/dashboard/settings">
              <Button type="button" variant="outline" data-testid="button-cancel">
                {isRTL ? 'إلغاء' : 'Cancel'}
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              data-testid="button-save-keys"
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {isRTL ? 'جاري الحفظ...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isRTL ? 'حفظ التغييرات' : 'Save Changes'}
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
