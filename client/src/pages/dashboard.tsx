import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Bot, 
  Clock, 
  TrendingUp,
  Users,
  Zap,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const dailyData = [
  { name: "Mon", conversations: 45, aiReplies: 40 },
  { name: "Tue", conversations: 52, aiReplies: 48 },
  { name: "Wed", conversations: 38, aiReplies: 35 },
  { name: "Thu", conversations: 65, aiReplies: 60 },
  { name: "Fri", conversations: 72, aiReplies: 68 },
  { name: "Sat", conversations: 55, aiReplies: 50 },
  { name: "Sun", conversations: 48, aiReplies: 44 },
];

const sentimentData = [
  { name: "Positive", value: 65, color: "hsl(var(--chart-2))" },
  { name: "Neutral", value: 25, color: "hsl(var(--chart-4))" },
  { name: "Negative", value: 10, color: "hsl(var(--chart-5))" },
];

const platformData = [
  { platform: "Facebook", icon: SiFacebook, color: "#1877F2", conversations: 245, percentage: 45 },
  { platform: "Instagram", icon: SiInstagram, color: "#E4405F", conversations: 189, percentage: 35 },
  { platform: "Messenger", icon: SiMessenger, color: "#0084FF", conversations: 108, percentage: 20 },
];

const recentConversations = [
  { name: "Ahmed Mohamed", platform: "facebook", message: "كم سعر المنتج؟", time: "2m ago", sentiment: "positive" },
  { name: "Sarah Johnson", platform: "instagram", message: "Do you ship internationally?", time: "5m ago", sentiment: "neutral" },
  { name: "محمد علي", platform: "messenger", message: "هل يوجد ضمان؟", time: "12m ago", sentiment: "positive" },
  { name: "John Smith", platform: "facebook", message: "Product not as described", time: "25m ago", sentiment: "negative" },
];

export default function Dashboard() {
  const { t, isRTL } = useLanguage();

  const stats = [
    { 
      label: t("analytics.totalConversations"), 
      value: "542", 
      change: "+12%", 
      positive: true, 
      icon: MessageSquare 
    },
    { 
      label: t("analytics.aiHandled"), 
      value: "89%", 
      change: "+5%", 
      positive: true, 
      icon: Bot 
    },
    { 
      label: t("analytics.avgResponseTime"), 
      value: "2.3s", 
      change: "-0.5s", 
      positive: true, 
      icon: Clock 
    },
    { 
      label: isRTL ? "التحويلات" : "Conversions", 
      value: "48", 
      change: "+8%", 
      positive: true, 
      icon: TrendingUp 
    },
  ];

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "facebook": return <SiFacebook className="w-4 h-4 text-[#1877F2]" />;
      case "instagram": return <SiInstagram className="w-4 h-4 text-[#E4405F]" />;
      case "messenger": return <SiMessenger className="w-4 h-4 text-[#0084FF]" />;
      default: return null;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "text-chart-2";
      case "negative": return "text-chart-5";
      default: return "text-chart-4";
    }
  };

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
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
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4">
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
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversations Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "المحادثات هذا الأسبوع" : "Conversations This Week"}
          </h3>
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
        </Card>

        {/* Sentiment Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {t("analytics.sentiment")}
          </h3>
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
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Platform Breakdown */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "المنصات" : "Platforms"}
          </h3>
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
        </Card>

        {/* Recent Conversations */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold">
              {isRTL ? "أحدث المحادثات" : "Recent Conversations"}
            </h3>
            <Badge variant="outline" className="gap-1">
              <Users className="w-3 h-3" />
              {isRTL ? "4 نشط" : "4 Active"}
            </Badge>
          </div>
          <div className="space-y-3">
            {recentConversations.map((conv, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                data-testid={`conversation-${index}`}
              >
                {getPlatformIcon(conv.platform)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{conv.name}</span>
                    <span className={`w-2 h-2 rounded-full ${getSentimentColor(conv.sentiment)} bg-current`} />
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{conv.message}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{conv.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
