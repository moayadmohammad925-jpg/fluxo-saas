import { Switch, Route } from "wouter";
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
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/dashboard">
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/posts">
        <DashboardLayout>
          <Posts />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/replies">
        <DashboardLayout>
          <Replies />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/keywords">
        <DashboardLayout>
          <Keywords />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/inbox">
        <DashboardLayout>
          <Inbox />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/analytics">
        <DashboardLayout>
          <Analytics />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/settings">
        <DashboardLayout>
          <Settings />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/sales-pipeline">
        <DashboardLayout>
          <SalesPipeline />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/revenue-forecast">
        <DashboardLayout>
          <RevenueForecast />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/executive">
        <DashboardLayout>
          <ExecutiveDashboard />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/sales-team">
        <DashboardLayout>
          <SalesTeam />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/historical-trends">
        <DashboardLayout>
          <HistoricalTrends />
        </DashboardLayout>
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
