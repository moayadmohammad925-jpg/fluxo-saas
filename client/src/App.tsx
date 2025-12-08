import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/lib/language-context";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ErrorBoundary } from "@/components/error-boundary";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Posts from "@/pages/posts";
import Replies from "@/pages/replies";
import Keywords from "@/pages/keywords";
import Inbox from "@/pages/inbox";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import SalesPipeline from "@/pages/sales-pipeline";
import RevenueForecast from "@/pages/revenue-forecast";
import ExecutiveDashboard from "@/pages/executive-dashboard";
import SalesTeam from "@/pages/sales-team";
import HistoricalTrends from "@/pages/historical-trends";
import Onboarding from "@/pages/onboarding";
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

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/onboarding">
        <ProtectedRoute>
          <Onboarding />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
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
      <Route path="/dashboard/analytics">
        <ProtectedRoute>
          <DashboardLayout>
            <Analytics />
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
      <Route path="/dashboard/sales-pipeline">
        <ProtectedRoute>
          <DashboardLayout>
            <SalesPipeline />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/revenue-forecast">
        <ProtectedRoute>
          <DashboardLayout>
            <RevenueForecast />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/executive">
        <ProtectedRoute>
          <DashboardLayout>
            <ExecutiveDashboard />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/sales-team">
        <ProtectedRoute>
          <DashboardLayout>
            <SalesTeam />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/historical-trends">
        <ProtectedRoute>
          <DashboardLayout>
            <HistoricalTrends />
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
          <TooltipProvider>
            <ErrorBoundary>
              <Toaster />
              <Router />
            </ErrorBoundary>
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
