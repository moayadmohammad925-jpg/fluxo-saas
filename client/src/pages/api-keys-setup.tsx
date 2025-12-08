import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Loader2, Key, Database, Brain, Share2, Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { SiFacebook, SiOpenai } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/lib/language-context';

const apiKeysSchema = z.object({
  supabaseUrl: z.string().url({ message: 'Must be a valid URL' }).optional().or(z.literal('')),
  supabaseAnonKey: z.string().min(1, 'Supabase Anon Key is required'),
  openaiApiKey: z.string().min(1, 'OpenAI API Key is required').regex(/^sk-/, 'Must start with sk-'),
  metaAppId: z.string().min(1, 'Meta App ID is required'),
  metaAppSecret: z.string().min(1, 'Meta App Secret is required'),
  webhookSecret: z.string().min(8, 'Webhook secret must be at least 8 characters'),
  demoMode: z.boolean().default(false),
});

type ApiKeysFormData = z.infer<typeof apiKeysSchema>;

export default function ApiKeysSetup() {
  const { user, session, isLoading, isAuthenticated, refreshSetupStatus } = useAuth();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ApiKeysFormData>({
    resolver: zodResolver(apiKeysSchema),
    defaultValues: {
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
      supabaseAnonKey: '',
      openaiApiKey: '',
      metaAppId: '1549685649399871',
      metaAppSecret: '',
      webhookSecret: '',
      demoMode: false,
    },
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/login');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  const onSubmit = async (data: ApiKeysFormData) => {
    if (!session?.access_token) return;
    
    setIsSaving(true);
    try {
      const response = await fetch('/api/setup/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save API keys');
      }

      toast({
        title: t('setup.success'),
        description: t('setup.successDesc'),
      });

      await refreshSetupStatus();
      setLocation('/dashboard');
    } catch (error) {
      toast({
        title: t('setup.error'),
        description: error instanceof Error ? error.message : 'Failed to save API keys',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = async () => {
    if (!session?.access_token) return;
    
    setIsSaving(true);
    try {
      const response = await fetch('/api/setup/skip', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to skip setup');
      }

      await refreshSetupStatus();
      setLocation('/dashboard');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to skip setup',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const apiKeyGroups = [
    {
      title: t('setup.supabaseTitle'),
      description: t('setup.supabaseDesc'),
      icon: Database,
      iconColor: 'text-emerald-500',
      fields: ['supabaseUrl', 'supabaseAnonKey'] as const,
    },
    {
      title: t('setup.openaiTitle'),
      description: t('setup.openaiDesc'),
      icon: SiOpenai,
      iconColor: 'text-emerald-400',
      fields: ['openaiApiKey'] as const,
    },
    {
      title: t('setup.metaTitle'),
      description: t('setup.metaDesc'),
      icon: SiFacebook,
      iconColor: 'text-blue-500',
      fields: ['metaAppId', 'metaAppSecret'] as const,
    },
    {
      title: t('setup.webhookTitle'),
      description: t('setup.webhookDesc'),
      icon: Shield,
      iconColor: 'text-amber-500',
      fields: ['webhookSecret'] as const,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="flex items-center justify-between gap-4 p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            FLUXO
          </span>
          <span className="text-muted-foreground">|</span>
          <span className="text-sm text-muted-foreground">{t('setup.title')}</span>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          data-testid="button-language-toggle"
        >
          {language === 'en' ? 'العربية' : 'English'}
        </Button>
      </header>

      <main className="container max-w-4xl mx-auto py-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"
            >
              <Key className="w-8 h-8 text-primary" />
            </motion.div>
            <h1 className="text-2xl font-bold mb-2">{t('setup.heading')}</h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              {t('setup.subheading')}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {apiKeyGroups.map((group, index) => (
                <motion.div
                  key={group.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * (index + 1) }}
                >
                  <Card className="border-border/50">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md bg-muted ${group.iconColor}`}>
                          <group.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{group.title}</CardTitle>
                          <CardDescription>{group.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {group.fields.map((fieldName) => (
                        <FormField
                          key={fieldName}
                          control={form.control}
                          name={fieldName}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t(`setup.${fieldName}`)}</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type={fieldName.includes('Secret') || fieldName.includes('Key') ? 'password' : 'text'}
                                  placeholder={t(`setup.${fieldName}Placeholder`)}
                                  data-testid={`input-${fieldName}`}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ))}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-border/50">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-muted text-purple-500">
                        <Brain className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{t('setup.demoModeTitle')}</CardTitle>
                        <CardDescription>{t('setup.demoModeDesc')}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="demoMode"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              {t('setup.enableDemoMode')}
                            </FormLabel>
                            <FormDescription>
                              {t('setup.demoModeHint')}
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
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 pt-4"
              >
                <Button
                  type="submit"
                  className="flex-1 h-12"
                  disabled={isSaving}
                  data-testid="button-save-keys"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {t('setup.saving')}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {t('setup.saveButton')}
                    </>
                  )}
                </Button>

                {import.meta.env.DEV && (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12"
                    onClick={handleSkip}
                    disabled={isSaving}
                    data-testid="button-skip-setup"
                  >
                    {t('setup.skipButton')}
                  </Button>
                )}
              </motion.div>
            </form>
          </Form>
        </motion.div>
      </main>
    </div>
  );
}
