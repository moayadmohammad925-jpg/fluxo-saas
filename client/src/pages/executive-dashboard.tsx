import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { SalesForecast, Opportunity, SalesRep } from "@shared/schema";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Zap,
  Award,
  Users,
  Briefcase,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  ComposedChart,
  Area,
} from "recharts";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function formatCompactNumber(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 1000000) {
    return `$${(dollars / 1000000).toFixed(1)}M`;
  }
  if (dollars >= 1000) {
    return `$${(dollars / 1000).toFixed(0)}K`;
  }
  return `$${dollars.toFixed(0)}`;
}

export default function ExecutiveDashboard() {
  const { isRTL } = useLanguage();

  const { data: forecast, isLoading: forecastLoading } = useQuery<SalesForecast>({
    queryKey: ["/api/sales-forecast"],
  });

  const { data: opportunities, isLoading: oppsLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  const { data: salesReps, isLoading: repsLoading } = useQuery<SalesRep[]>({
    queryKey: ["/api/sales-reps"],
  });

  const isLoading = forecastLoading || oppsLoading || repsLoading;

  const activeDeals = opportunities?.filter(
    (o) => o.stage !== "closed_won" && o.stage !== "closed_lost"
  ).length || 0;

  const closedWonDeals = opportunities?.filter((o) => o.stage === "closed_won").length || 0;
  const closedLostDeals = opportunities?.filter((o) => o.stage === "closed_lost").length || 0;
  const totalClosedDeals = closedWonDeals + closedLostDeals;

  const closedWonValue = opportunities
    ?.filter((o) => o.stage === "closed_won")
    .reduce((sum, o) => sum + o.dealValue, 0) || 0;

  const topMetrics = forecast
    ? [
        {
          label: isRTL ? "إجمالي الأنابيب" : "Total Pipeline",
          value: formatCurrency(forecast.totalPipelineValue),
          change: "+12.5%",
          trend: "up" as const,
          icon: DollarSign,
          color: "text-primary",
          bgColor: "bg-primary/10",
        },
        {
          label: isRTL ? "القيمة المرجحة" : "Weighted Value",
          value: formatCurrency(forecast.weightedPipelineValue),
          change: "+8.3%",
          trend: "up" as const,
          icon: Target,
          color: "text-chart-2",
          bgColor: "bg-chart-2/10",
        },
        {
          label: isRTL ? "معدل الفوز" : "Win Rate",
          value: formatPercent(forecast.winRate),
          change: totalClosedDeals > 0 ? `${closedWonDeals}/${totalClosedDeals}` : "0/0",
          trend: forecast.winRate >= 25 ? "up" as const : "down" as const,
          icon: Award,
          color: "text-chart-3",
          bgColor: "bg-chart-3/10",
        },
        {
          label: isRTL ? "سرعة المبيعات" : "Sales Velocity",
          value: formatCurrency(forecast.salesVelocity) + (isRTL ? "/يوم" : "/day"),
          change: "+5.2%",
          trend: "up" as const,
          icon: Zap,
          color: "text-chart-4",
          bgColor: "bg-chart-4/10",
        },
      ]
    : [];

  const secondaryMetrics = [
    {
      label: isRTL ? "الصفقات النشطة" : "Active Deals",
      value: activeDeals.toString(),
      icon: Briefcase,
      color: "text-primary",
    },
    {
      label: isRTL ? "متوسط حجم الصفقة" : "Avg Deal Size",
      value: forecast ? formatCurrency(forecast.averageDealSize) : "$0",
      icon: BarChart3,
      color: "text-chart-2",
    },
    {
      label: isRTL ? "الصفقات المغلقة" : "Won Revenue",
      value: formatCurrency(closedWonValue),
      icon: TrendingUp,
      color: "text-green-600",
    },
    {
      label: isRTL ? "مندوبي المبيعات" : "Sales Reps",
      value: (salesReps?.filter((r) => r.isActive).length || 0).toString(),
      icon: Users,
      color: "text-chart-4",
    },
  ];

  const stageColors: Record<string, string> = {
    lead: "hsl(var(--chart-1))",
    qualified: "hsl(var(--chart-2))",
    proposal: "hsl(var(--chart-3))",
    negotiation: "hsl(var(--chart-4))",
    closed_won: "hsl(142 76% 36%)",
    closed_lost: "hsl(var(--chart-5))",
  };

  const stageLabels: Record<string, { en: string; ar: string }> = {
    lead: { en: "Lead", ar: "عميل محتمل" },
    qualified: { en: "Qualified", ar: "مؤهل" },
    proposal: { en: "Proposal", ar: "عرض" },
    negotiation: { en: "Negotiation", ar: "تفاوض" },
    closed_won: { en: "Won", ar: "فوز" },
    closed_lost: { en: "Lost", ar: "خسارة" },
  };

  const pipelineDistribution =
    forecast?.pipelineByStage
      .filter((s) => s.stage !== "closed_won" && s.stage !== "closed_lost")
      .map((item) => ({
        name: isRTL
          ? stageLabels[item.stage]?.ar || item.stage
          : stageLabels[item.stage]?.en || item.stage,
        value: item.value,
        count: item.count,
        fill: stageColors[item.stage] || "hsl(var(--primary))",
      })) || [];

  const winLossData = [
    {
      name: isRTL ? "فوز" : "Won",
      value: closedWonDeals,
      fill: "hsl(142 76% 36%)",
    },
    {
      name: isRTL ? "خسارة" : "Lost",
      value: closedLostDeals,
      fill: "hsl(var(--chart-5))",
    },
  ].filter((d) => d.value > 0);

  const conversionFunnel = forecast
    ? [
        {
          stage: isRTL ? "عميل محتمل" : "Lead",
          rate: 100,
          fill: stageColors.lead,
        },
        {
          stage: isRTL ? "مؤهل" : "Qualified",
          rate: forecast.conversionRates.leadToQualified,
          fill: stageColors.qualified,
        },
        {
          stage: isRTL ? "عرض" : "Proposal",
          rate:
            (forecast.conversionRates.leadToQualified *
              forecast.conversionRates.qualifiedToProposal) /
            100,
          fill: stageColors.proposal,
        },
        {
          stage: isRTL ? "تفاوض" : "Negotiation",
          rate:
            (forecast.conversionRates.leadToQualified *
              forecast.conversionRates.qualifiedToProposal *
              forecast.conversionRates.proposalToNegotiation) /
            10000,
          fill: stageColors.negotiation,
        },
        {
          stage: isRTL ? "فوز" : "Won",
          rate: forecast.winRate,
          fill: stageColors.closed_won,
        },
      ]
    : [];

  const monthlyPerformance =
    forecast?.monthlyForecast.map((item) => ({
      month: item.month,
      projected: item.projected,
      actual: item.actual,
      gap: item.projected - item.actual,
    })) || [];

  if (isLoading) {
    return (
      <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-24" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2">
            <Skeleton className="h-64" />
          </Card>
          <Card className="p-6">
            <Skeleton className="h-64" />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-exec-title">
            {isRTL ? "لوحة التحكم التنفيذية" : "Executive Dashboard"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL
              ? "نظرة عامة على أداء المبيعات والمقاييس الرئيسية"
              : "Overview of sales performance and key metrics"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            data-testid="button-date-filter"
          >
            <Calendar className="w-4 h-4" />
            {isRTL ? "هذا الشهر" : "This Month"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topMetrics.map((stat, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div
                className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center shrink-0`}
              >
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <Badge
                variant={stat.trend === "up" ? "default" : "secondary"}
                className="gap-1"
              >
                {stat.trend === "up" ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {stat.change}
              </Badge>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p
                className="text-2xl font-bold"
                data-testid={`exec-metric-${index}`}
              >
                {stat.value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {secondaryMetrics.map((metric, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center gap-3">
              <metric.icon className={`w-5 h-5 ${metric.color}`} />
              <div>
                <p className="text-xs text-muted-foreground">{metric.label}</p>
                <p
                  className="text-lg font-semibold"
                  data-testid={`secondary-metric-${index}`}
                >
                  {metric.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-muted-foreground" />
              {isRTL ? "الأداء الشهري" : "Monthly Performance"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "الهدف مقابل الفعلي" : "Target vs Actual"}
            </Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyPerformance}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactNumber(v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === "projected"
                      ? isRTL
                        ? "المتوقع"
                        : "Projected"
                      : isRTL
                      ? "الفعلي"
                      : "Actual",
                  ]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="projected"
                  name={isRTL ? "المتوقع" : "Projected"}
                  fill="hsl(var(--chart-3)/0.2)"
                  stroke="hsl(var(--chart-3))"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name={isRTL ? "الفعلي" : "Actual"}
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-muted-foreground" />
              {isRTL ? "معدل الفوز/الخسارة" : "Win/Loss Rate"}
            </h3>
          </div>
          {winLossData.length > 0 ? (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={winLossData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                  >
                    {winLossData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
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
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground">
              {isRTL ? "لا توجد صفقات مغلقة بعد" : "No closed deals yet"}
            </div>
          )}
          <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600" />
              <span className="text-sm">
                {isRTL ? "فوز" : "Won"}: {closedWonDeals}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: "hsl(var(--chart-5))" }}
              />
              <span className="text-sm">
                {isRTL ? "خسارة" : "Lost"}: {closedLostDeals}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold">
              {isRTL ? "قمع التحويل" : "Conversion Funnel"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "النسب المئوية" : "Percentages"}
            </Badge>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversionFunnel} layout="vertical">
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="stage"
                  axisLine={false}
                  tickLine={false}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value.toFixed(1)}%`, isRTL ? "المعدل" : "Rate"]}
                />
                <Bar dataKey="rate" radius={[0, 4, 4, 0]}>
                  {conversionFunnel.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold">
              {isRTL ? "توزيع الأنابيب" : "Pipeline Distribution"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "حسب المرحلة" : "By Stage"}
            </Badge>
          </div>
          {pipelineDistribution.length > 0 ? (
            <>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pipelineDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      dataKey="value"
                      nameKey="name"
                    >
                      {pipelineDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [formatCurrency(value), isRTL ? "قيمة" : "Value"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {pipelineDistribution.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm p-2 rounded-lg bg-muted/50"
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="truncate">{item.name}</span>
                    <span className="text-muted-foreground ml-auto">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-56 flex items-center justify-center text-muted-foreground">
              {isRTL ? "لا توجد صفقات نشطة" : "No active deals"}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <h3 className="text-lg font-semibold">
            {isRTL ? "ملخص التحويلات" : "Conversion Summary"}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {forecast && (
            <>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "عميل محتمل → مؤهل" : "Lead → Qualified"}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold" data-testid="conv-lead-qual">
                    {formatPercent(forecast.conversionRates.leadToQualified)}
                  </p>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${forecast.conversionRates.leadToQualified}%`,
                        backgroundColor: stageColors.qualified,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "مؤهل → عرض" : "Qualified → Proposal"}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold" data-testid="conv-qual-prop">
                    {formatPercent(forecast.conversionRates.qualifiedToProposal)}
                  </p>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${forecast.conversionRates.qualifiedToProposal}%`,
                        backgroundColor: stageColors.proposal,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "عرض → تفاوض" : "Proposal → Negotiation"}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold" data-testid="conv-prop-neg">
                    {formatPercent(forecast.conversionRates.proposalToNegotiation)}
                  </p>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${forecast.conversionRates.proposalToNegotiation}%`,
                        backgroundColor: stageColors.negotiation,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "تفاوض → فوز" : "Negotiation → Won"}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold" data-testid="conv-neg-won">
                    {formatPercent(forecast.conversionRates.negotiationToWon)}
                  </p>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${forecast.conversionRates.negotiationToWon}%`,
                        backgroundColor: stageColors.closed_won,
                      }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
