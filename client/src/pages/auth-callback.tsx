import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/language-context';

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const { data, error } = await supabase.auth.exchangeCodeForSession(
          window.location.href
        );

        if (error) {
          console.error('Auth callback error:', error);
          setError(error.message);
          setTimeout(() => setLocation('/login'), 3000);
          return;
        }

        if (data.session) {
          const response = await fetch('/api/auth/setup-status', {
            headers: {
              'Authorization': `Bearer ${data.session.access_token}`,
            },
          });

          if (response.ok) {
            const setupData = await response.json();
            if (setupData.isConfigured) {
              setLocation('/dashboard');
            } else {
              setLocation('/setup/api-keys');
            }
          } else {
            setLocation('/setup/api-keys');
          }
        } else {
          setLocation('/login');
        }
      } catch (err) {
        console.error('Auth callback error:', err);
        setError('Authentication failed');
        setTimeout(() => setLocation('/login'), 3000);
      }
    };

    handleCallback();
  }, [setLocation]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      {error ? (
        <div className="text-center">
          <p className="text-destructive mb-2">{error}</p>
          <p className="text-muted-foreground text-sm">{t('login.redirecting')}</p>
        </div>
      ) : (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">{t('login.authenticating')}</p>
        </>
      )}
    </div>
  );
}
