import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { PageTransition, StaggerContainer, StaggerItem, FadeIn } from "@/components/motion-wrapper";
import { 
  MessageSquare, 
  Bot, 
  Clock, 
  TrendingUp,
  Users,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface Analytics {
  totalConversations: number;
  aiHandledPercentage: number;
  averageResponseTime: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  platformBreakdown: {
    facebook: number;
    instagram: number;
    messenger: number;
  };
  topKeywords: Array<{ keyword: string; count: number }>;
  dailyStats: Array<{
    date: string;
    conversations: number;
    aiReplies: number;
    manualReplies: number;
  }>;
}

interface Conversation {
  id: string;
  customerName: string;
  platform: string;
  lastMessage: string;
  sentiment: string;
  updatedAt: string;
}

export default function Dashboard() {
  const { t, isRTL } = useLanguage();

  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
  });

  const { data: conversations, isLoading: conversationsLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return isRTL ? "الآن" : "just now";
    if (diffMins < 60) return isRTL ? `${diffMins} د` : `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return isRTL ? `${diffHours} س` : `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return isRTL ? `${diffDays} ي` : `${diffDays}d ago`;
  };

  const stats = analytics ? [
    { 
      label: t("analytics.totalConversations"), 
      value: analytics.totalConversations.toString(), 
      change: "+12%", 
      positive: true, 
      icon: MessageSquare 
    },
    { 
      label: t("analytics.aiHandled"), 
      value: `${analytics.aiHandledPercentage}%`, 
      change: "+5%", 
      positive: true, 
      icon: Bot 
    },
    { 
      label: t("analytics.avgResponseTime"), 
      value: `${analytics.averageResponseTime}s`, 
      change: "-0.5s", 
      positive: true, 
      icon: Clock 
    },
    { 
      label: isRTL ? "إيجابي" : "Positive Sentiment", 
      value: `${analytics.sentimentBreakdown.positive}%`, 
      change: "+8%", 
      positive: true, 
      icon: TrendingUp 
    },
  ] : [];

  const dailyData = analytics?.dailyStats.map(stat => ({
    name: stat.date,
    conversations: stat.conversations,
    aiReplies: stat.aiReplies,
  })) || [];

  const sentimentData = analytics ? [
    { name: "Positive", value: analytics.sentimentBreakdown.positive, color: "hsl(var(--chart-2))" },
    { name: "Neutral", value: analytics.sentimentBreakdown.neutral, color: "hsl(var(--chart-4))" },
    { name: "Negative", value: analytics.sentimentBreakdown.negative, color: "hsl(var(--chart-5))" },
  ] : [];

  const platformData = analytics ? [
    { platform: "Facebook", icon: SiFacebook, color: "#1877F2", conversations: analytics.platformBreakdown.facebook, percentage: Math.round((analytics.platformBreakdown.facebook / (analytics.platformBreakdown.facebook + analytics.platformBreakdown.instagram + analytics.platformBreakdown.messenger)) * 100) },
    { platform: "Instagram", icon: SiInstagram, color: "#E4405F", conversations: analytics.platformBreakdown.instagram, percentage: Math.round((analytics.platformBreakdown.instagram / (analytics.platformBreakdown.facebook + analytics.platformBreakdown.instagram + analytics.platformBreakdown.messenger)) * 100) },
    { platform: "Messenger", icon: SiMessenger, color: "#0084FF", conversations: analytics.platformBreakdown.messenger, percentage: Math.round((analytics.platformBreakdown.messenger / (analytics.platformBreakdown.facebook + analytics.platformBreakdown.instagram + analytics.platformBreakdown.messenger)) * 100) },
  ] : [];

  const recentConversations = conversations?.slice(0, 4) || [];

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "facebook": return <SiFacebook className="w-4 h-4 text-[#1877F2]" />;
      case "instagram": return <SiInstagram className="w-4 h-4 text-[#E4405F]" />;
      case "messenger": return <SiMessenger className="w-4 h-4 text-[#0084FF]" />;
      default: return null;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive": return "text-chart-2";
      case "negative": return "text-chart-5";
      default: return "text-chart-4";
    }
  };

  if (analyticsError) {
    return (
      <div className={`p-6 ${isRTL ? "font-arabic" : ""}`}>
        <Card className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <AlertCircle className="w-12 h-12 text-destructive" />
          </div>
          <h2 className="text-xl font-semibold mb-2">
            {isRTL ? "فشل تحميل البيانات" : "Failed to load data"}
          </h2>
          <p className="text-muted-foreground">
            {isRTL ? "يرجى المحاولة مرة أخرى لاحقاً" : "Please try again later"}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <PageTransition className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      {/* Header */}
      <FadeIn className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">
            {t("dashboard.title")}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "مرحباً بعودتك! إليك نظرة عامة على أداء متجرك." : "Welcome back! Here's an overview of your store's performance."}
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Zap className="w-3 h-3 text-chart-2" />
          {isRTL ? "الذكاء الاصطناعي نشط" : "AI Active"}
        </Badge>
      </FadeIn>

      {/* Stats Grid */}
      <StaggerContainer key={analyticsLoading ? "loading" : "loaded"} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <StaggerItem key={index}>
              <Card className="p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </Card>
            </StaggerItem>
          ))
        ) : (
          stats.map((stat, index) => (
            <StaggerItem key={index}>
              <Card className="p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <stat.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <span className="text-2xl font-bold" data-testid={`stat-value-${index}`}>
                    {stat.value}
                  </span>
                  <div className={`flex items-center gap-1 text-sm ${stat.positive ? "text-chart-2" : "text-chart-5"}`}>
                    {stat.positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    {stat.change}
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))
        )}
      </StaggerContainer>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversations Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "المحادثات هذا الأسبوع" : "Conversations This Week"}
          </h3>
          {analyticsLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Skeleton className="w-full h-full" />
            </div>
          ) : (
            <>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }} 
                    />
                    <Bar dataKey="conversations" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="aiReplies" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm text-muted-foreground">{isRTL ? "المحادثات" : "Conversations"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-chart-2" />
                  <span className="text-sm text-muted-foreground">{isRTL ? "ردود AI" : "AI Replies"}</span>
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Sentiment Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {t("analytics.sentiment")}
          </h3>
          {analyticsLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Skeleton className="w-48 h-48 rounded-full" />
            </div>
          ) : (
            <>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                {sentimentData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-muted-foreground">{item.value}% {item.name}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Platform Breakdown */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "المنصات" : "Platforms"}
          </h3>
          {analyticsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="w-5 h-5" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {platformData.map((platform) => (
                <div key={platform.platform} className="flex items-center gap-3">
                  <platform.icon className="w-5 h-5" style={{ color: platform.color }} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{platform.platform}</span>
                      <span className="text-sm text-muted-foreground">{platform.conversations}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all" 
                        style={{ width: `${platform.percentage}%`, backgroundColor: platform.color }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Conversations */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold">
              {isRTL ? "أحدث المحادثات" : "Recent Conversations"}
            </h3>
            <Badge variant="outline" className="gap-1">
              <Users className="w-3 h-3" />
              {recentConversations.length} {isRTL ? "نشط" : "Active"}
            </Badge>
          </div>
          {conversationsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Skeleton className="w-4 h-4" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>
          ) : recentConversations.length > 0 ? (
            <div className="space-y-3">
              {recentConversations.map((conv, index) => (
                <div 
                  key={conv.id || index} 
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                  data-testid={`conversation-${index}`}
                >
                  {getPlatformIcon(conv.platform)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{conv.customerName}</span>
                      <span className={`w-2 h-2 rounded-full ${getSentimentColor(conv.sentiment)} bg-current`} />
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {getTimeAgo(conv.updatedAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {isRTL ? "لا توجد محادثات حتى الآن" : "No conversations yet"}
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
