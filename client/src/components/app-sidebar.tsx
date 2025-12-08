import { useLanguage } from "@/lib/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Key,
  Inbox,
  BarChart3,
  Settings,
  Zap,
  LogOut,
  Kanban,
  TrendingUp,
  PieChart,
  Users,
  History,
  Link2,
  Star,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppSidebar() {
  const { t, isRTL } = useLanguage();
  const [location] = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: t("dashboard.overview"), path: "/dashboard" },
    { icon: PieChart, label: isRTL ? "لوحة التنفيذية" : "Executive Dashboard", path: "/dashboard/executive" },
    { icon: Kanban, label: isRTL ? "خط المبيعات" : "Sales Pipeline", path: "/dashboard/sales-pipeline" },
    { icon: TrendingUp, label: isRTL ? "توقعات الإيرادات" : "Revenue Forecast", path: "/dashboard/revenue-forecast" },
    { icon: Users, label: isRTL ? "فريق المبيعات" : "Sales Team", path: "/dashboard/sales-team" },
    { icon: History, label: isRTL ? "الاتجاهات التاريخية" : "Historical Trends", path: "/dashboard/historical-trends" },
    { icon: FileText, label: t("dashboard.posts"), path: "/dashboard/posts" },
    { icon: MessageSquare, label: t("dashboard.replies"), path: "/dashboard/replies" },
    { icon: Key, label: t("dashboard.keywords"), path: "/dashboard/keywords" },
    { icon: Link2, label: isRTL ? "ربط الردود" : "Post Mappings", path: "/dashboard/post-mappings" },
    { icon: Inbox, label: t("dashboard.inbox"), path: "/dashboard/inbox" },
    { icon: BarChart3, label: t("dashboard.analytics"), path: "/dashboard/analytics" },
    { icon: Star, label: isRTL ? "إدارة التقييمات" : "Testimonials", path: "/dashboard/admin-testimonials" },
    { icon: Settings, label: t("dashboard.settings"), path: "/dashboard/settings" },
  ];

  return (
    <Sidebar side={isRTL ? "right" : "left"}>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer" data-testid="link-logo">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-chart-3 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-chart-3 bg-clip-text text-transparent">
              FLUXO
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location === item.path || 
                  (item.path !== "/dashboard" && location.startsWith(item.path));
                
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      data-testid={`nav-${item.path.split("/").pop()}`}
                    >
                      <Link href={item.path}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-4">
        <div className="flex items-center gap-2 justify-between">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        
        <div className="flex items-center gap-3 p-2 rounded-lg bg-sidebar-accent">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              AD
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Admin User</p>
            <p className="text-xs text-muted-foreground truncate">admin@fluxo.ai</p>
          </div>
          <Link href="/">
            <button className="p-1.5 rounded-md hover-elevate" data-testid="button-logout">
              <LogOut className="w-4 h-4 text-muted-foreground" />
            </button>
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
