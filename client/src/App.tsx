import { useEffect } from "react";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/lib/language-context";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ErrorBoundary } from "@/components/error-boundary";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import ApiKeysSetup from "@/pages/api-keys-setup";
import Posts from "@/pages/posts";
import Replies from "@/pages/replies";
import Keywords from "@/pages/keywords";
import Inbox from "@/pages/inbox";
import Settings from "@/pages/settings";
import SettingsApiKeys from "@/pages/settings-api-keys";
import PostMappings from "@/pages/post-mappings";
import AdminTestimonials from "@/pages/admin-testimonials";

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-screen w-full">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Redirect to="/" />;
  }

  return <>{children}</>;
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-2 border-b shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AuthenticatedRedirect() {
  const { isAuthenticated, isLoading, hasCompletedSetup } = useAuth();
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      if (!hasCompletedSetup) {
        setLocation("/setup/api-keys");
      } else {
        setLocation("/dashboard/posts");
      }
    }
  }, [isLoading, isAuthenticated, hasCompletedSetup, setLocation]);
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (isAuthenticated) {
    return <LoadingScreen />;
  }
  
  return <LandingPage />;
}

function DashboardRedirect() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    setLocation("/dashboard/posts");
  }, [setLocation]);
  
  return <LoadingScreen />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AuthenticatedRedirect} />
      <Route path="/setup/api-keys">
        <ProtectedRoute>
          <ApiKeysSetup />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute>
          <DashboardRedirect />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/posts">
        <ProtectedRoute>
          <DashboardLayout>
            <Posts />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/replies">
        <ProtectedRoute>
          <DashboardLayout>
            <Replies />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/keywords">
        <ProtectedRoute>
          <DashboardLayout>
            <Keywords />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/post-mappings">
        <ProtectedRoute>
          <DashboardLayout>
            <PostMappings />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/inbox">
        <ProtectedRoute>
          <DashboardLayout>
            <Inbox />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/settings">
        <ProtectedRoute>
          <DashboardLayout>
            <Settings />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/settings/api-keys">
        <ProtectedRoute>
          <DashboardLayout>
            <SettingsApiKeys />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/admin-testimonials">
        <ProtectedRoute>
          <DashboardLayout>
            <AdminTestimonials />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <TooltipProvider>
              <ErrorBoundary>
                <Toaster />
                <Router />
              </ErrorBoundary>
            </TooltipProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
