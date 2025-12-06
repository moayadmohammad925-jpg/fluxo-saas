import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MessageSquare,
  Bot,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  Users,
  Target,
  Zap,
} from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const weeklyData = [
  { name: "Mon", conversations: 145, aiReplies: 132, manual: 13 },
  { name: "Tue", conversations: 178, aiReplies: 162, manual: 16 },
  { name: "Wed", conversations: 156, aiReplies: 141, manual: 15 },
  { name: "Thu", conversations: 198, aiReplies: 182, manual: 16 },
  { name: "Fri", conversations: 221, aiReplies: 205, manual: 16 },
  { name: "Sat", conversations: 189, aiReplies: 175, manual: 14 },
  { name: "Sun", conversations: 167, aiReplies: 152, manual: 15 },
];

const monthlyTrend = [
  { name: "Week 1", conversations: 1245, conversions: 89 },
  { name: "Week 2", conversations: 1389, conversions: 112 },
  { name: "Week 3", conversations: 1567, conversions: 134 },
  { name: "Week 4", conversations: 1754, conversions: 156 },
];

const sentimentData = [
  { name: "Positive", value: 65, color: "hsl(var(--chart-2))" },
  { name: "Neutral", value: 25, color: "hsl(var(--chart-4))" },
  { name: "Negative", value: 10, color: "hsl(var(--chart-5))" },
];

const languageData = [
  { name: "Arabic", value: 58, color: "hsl(var(--primary))" },
  { name: "English", value: 42, color: "hsl(var(--chart-3))" },
];

const responseTimeData = [
  { hour: "00:00", time: 2.1 },
  { hour: "04:00", time: 1.8 },
  { hour: "08:00", time: 2.5 },
  { hour: "12:00", time: 3.2 },
  { hour: "16:00", time: 2.8 },
  { hour: "20:00", time: 2.3 },
];

const topKeywords = [
  { keyword: "سعر", keywordEn: "price", count: 342, intent: "purchase" },
  { keyword: "توصيل", keywordEn: "delivery", count: 256, intent: "inquiry" },
  { keyword: "متوفر", keywordEn: "available", count: 198, intent: "inquiry" },
  { keyword: "ضمان", keywordEn: "warranty", count: 145, intent: "inquiry" },
  { keyword: "خصم", keywordEn: "discount", count: 132, intent: "purchase" },
];

const platformStats = [
  { platform: "Facebook", icon: SiFacebook, color: "#1877F2", conversations: 2456, growth: 12 },
  { platform: "Instagram", icon: SiInstagram, color: "#E4405F", conversations: 1892, growth: 18 },
  { platform: "Messenger", icon: SiMessenger, color: "#0084FF", conversations: 1089, growth: 8 },
];

export default function Analytics() {
  const { t, isRTL } = useLanguage();

  const stats = [
    {
      label: t("analytics.totalConversations"),
      value: "5,437",
      change: "+23%",
      positive: true,
      icon: MessageSquare,
      color: "text-primary",
    },
    {
      label: t("analytics.aiHandled"),
      value: "92%",
      change: "+4%",
      positive: true,
      icon: Bot,
      color: "text-chart-2",
    },
    {
      label: t("analytics.avgResponseTime"),
      value: "2.1s",
      change: "-0.8s",
      positive: true,
      icon: Clock,
      color: "text-chart-3",
    },
    {
      label: isRTL ? "معدل التحويل" : "Conversion Rate",
      value: "8.7%",
      change: "+1.2%",
      positive: true,
      icon: Target,
      color: "text-chart-4",
    },
  ];

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-analytics-title">
            {t("dashboard.analytics")}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "تحليل أداء متجرك ومحادثاتك" : "Analyze your store and conversation performance"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-2" data-testid="button-date-range">
            <Calendar className="w-4 h-4" />
            {isRTL ? "آخر 7 أيام" : "Last 7 days"}
          </Button>
          <Button variant="outline" size="sm" className="gap-2" data-testid="button-export">
            <Download className="w-4 h-4" />
            {isRTL ? "تصدير" : "Export"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-2xl font-bold" data-testid={`analytics-stat-${index}`}>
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

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList data-testid="analytics-tabs">
          <TabsTrigger value="overview" data-testid="tab-overview">
            {isRTL ? "نظرة عامة" : "Overview"}
          </TabsTrigger>
          <TabsTrigger value="conversations" data-testid="tab-conversations">
            {isRTL ? "المحادثات" : "Conversations"}
          </TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">
            {isRTL ? "الأداء" : "Performance"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {isRTL ? "المحادثات هذا الأسبوع" : "Conversations This Week"}
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="aiReplies" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} stackId="a" />
                    <Bar dataKey="manual" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} stackId="a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-chart-2" />
                  <span className="text-sm text-muted-foreground">{isRTL ? "ردود AI" : "AI Replies"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-chart-4" />
                  <span className="text-sm text-muted-foreground">{isRTL ? "ردود يدوية" : "Manual"}</span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {isRTL ? "اتجاه النمو الشهري" : "Monthly Growth Trend"}
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="conversations"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary)/0.2)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">{t("analytics.sentiment")}</h3>
              <div className="h-48 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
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
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                {sentimentData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground">
                      {item.value}% {isRTL ? (item.name === "Positive" ? "إيجابي" : item.name === "Neutral" ? "محايد" : "سلبي") : item.name}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">{isRTL ? "توزيع اللغات" : "Language Distribution"}</h3>
              <div className="h-48 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={languageData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {languageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4">
                {languageData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground">
                      {item.value}% {isRTL ? (item.name === "Arabic" ? "عربي" : "إنجليزي") : item.name}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">{isRTL ? "المنصات" : "Platforms"}</h3>
              <div className="space-y-4">
                {platformStats.map((platform) => (
                  <div key={platform.platform} className="flex items-center gap-3">
                    <platform.icon className="w-5 h-5" style={{ color: platform.color }} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{platform.platform}</span>
                        <div className="flex items-center gap-1 text-xs text-chart-2">
                          <TrendingUp className="w-3 h-3" />
                          +{platform.growth}%
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {platform.conversations.toLocaleString()} {isRTL ? "محادثة" : "conversations"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="conversations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">{isRTL ? "أوقات الاستجابة" : "Response Times"}</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={responseTimeData}>
                    <XAxis dataKey="hour" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} unit="s" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="time"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--chart-3))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {isRTL ? "أعلى الكلمات المفتاحية" : "Top Keywords"}
              </h3>
              <div className="space-y-3">
                {topKeywords.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`keyword-stat-${index}`}
                  >
                    <span className="text-lg font-medium w-6 text-center text-muted-foreground">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{isRTL ? item.keyword : item.keywordEn}</span>
                        <Badge variant="outline" className="text-xs">
                          {isRTL
                            ? item.intent === "purchase"
                              ? "شراء"
                              : "استفسار"
                            : item.intent}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {item.count} {isRTL ? "مطابقة" : "matches"}
                      </span>
                    </div>
                    <div className="w-24">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${(item.count / 342) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{isRTL ? "معدل الأتمتة" : "Automation Rate"}</p>
                  <p className="text-xl font-bold">92%</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{isRTL ? "عملاء فريدون" : "Unique Customers"}</p>
                  <p className="text-xl font-bold">1,247</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{isRTL ? "نية الشراء" : "Purchase Intent"}</p>
                  <p className="text-xl font-bold">34%</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-chart-4/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{isRTL ? "معدل الحل" : "Resolution Rate"}</p>
                  <p className="text-xl font-bold">87%</p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">
              {isRTL ? "أداء الذكاء الاصطناعي" : "AI Performance"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <Bot className="w-8 h-8 mx-auto mb-2 text-chart-2" />
                <p className="text-2xl font-bold">4,998</p>
                <p className="text-sm text-muted-foreground">{isRTL ? "ردود آلية" : "Automated Replies"}</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <Clock className="w-8 h-8 mx-auto mb-2 text-chart-3" />
                <p className="text-2xl font-bold">2.1s</p>
                <p className="text-sm text-muted-foreground">{isRTL ? "متوسط الاستجابة" : "Avg Response"}</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <Target className="w-8 h-8 mx-auto mb-2 text-chart-4" />
                <p className="text-2xl font-bold">96%</p>
                <p className="text-sm text-muted-foreground">{isRTL ? "دقة الكشف" : "Detection Accuracy"}</p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
