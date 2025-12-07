import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { SalesForecast } from "@shared/schema";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Zap,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  exportForecastToCSV,
  exportForecastToExcel,
  generateForecastPDF,
} from "@/lib/export-utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  AreaChart,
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

export default function RevenueForecast() {
  const { isRTL } = useLanguage();

  const { data: forecast, isLoading } = useQuery<SalesForecast>({
    queryKey: ["/api/sales-forecast"],
  });

  const stats = forecast
    ? [
        {
          label: isRTL ? "إجمالي قيمة الأنابيب" : "Total Pipeline",
          value: formatCurrency(forecast.totalPipelineValue),
          icon: DollarSign,
          color: "text-primary",
          bgColor: "bg-primary/10",
        },
        {
          label: isRTL ? "القيمة المرجحة" : "Weighted Value",
          value: formatCurrency(forecast.weightedPipelineValue),
          icon: Target,
          color: "text-chart-2",
          bgColor: "bg-chart-2/10",
        },
        {
          label: isRTL ? "متوسط حجم الصفقة" : "Avg Deal Size",
          value: formatCurrency(forecast.averageDealSize),
          icon: Award,
          color: "text-chart-3",
          bgColor: "bg-chart-3/10",
        },
        {
          label: isRTL ? "معدل الفوز" : "Win Rate",
          value: formatPercent(forecast.winRate),
          icon: TrendingUp,
          color: "text-chart-4",
          bgColor: "bg-chart-4/10",
        },
      ]
    : [];

  const conversionStats = forecast
    ? [
        {
          from: isRTL ? "عميل محتمل" : "Lead",
          to: isRTL ? "مؤهل" : "Qualified",
          rate: forecast.conversionRates.leadToQualified,
        },
        {
          from: isRTL ? "مؤهل" : "Qualified",
          to: isRTL ? "عرض" : "Proposal",
          rate: forecast.conversionRates.qualifiedToProposal,
        },
        {
          from: isRTL ? "عرض" : "Proposal",
          to: isRTL ? "تفاوض" : "Negotiation",
          rate: forecast.conversionRates.proposalToNegotiation,
        },
        {
          from: isRTL ? "تفاوض" : "Negotiation",
          to: isRTL ? "فوز" : "Won",
          rate: forecast.conversionRates.negotiationToWon,
        },
      ]
    : [];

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
              <Skeleton className="h-20" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <Skeleton className="h-72" />
          </Card>
          <Card className="p-6">
            <Skeleton className="h-72" />
          </Card>
        </div>
      </div>
    );
  }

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
    closed_won: { en: "Closed Won", ar: "مغلق بنجاح" },
    closed_lost: { en: "Closed Lost", ar: "مغلق بخسارة" },
  };

  const pipelineByStageData =
    forecast?.pipelineByStage.map((item) => ({
      ...item,
      displayStage: isRTL
        ? stageLabels[item.stage]?.ar || item.stage
        : stageLabels[item.stage]?.en || item.stage,
      fill: stageColors[item.stage] || "hsl(var(--primary))",
      valueFormatted: formatCurrency(item.value),
    })) || [];

  const monthlyForecastData =
    forecast?.monthlyForecast.map((item) => ({
      ...item,
      projectedFormatted: formatCurrency(item.projected),
      actualFormatted: formatCurrency(item.actual),
    })) || [];

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-forecast-title">
            {isRTL ? "توقعات الإيرادات" : "Revenue Forecast"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL
              ? "تحليل وتوقعات الإيرادات بناءً على بيانات الأنابيب"
              : "Revenue projections based on pipeline data and probability weights"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            data-testid="button-date-range"
          >
            <Calendar className="w-4 h-4" />
            {isRTL ? "آخر 6 أشهر" : "Last 6 months"}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-export">
                <Download className="w-4 h-4" />
                {isRTL ? "تصدير" : "Export"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={isRTL ? "start" : "end"}>
              <DropdownMenuItem
                onClick={() => forecast && exportForecastToCSV(forecast, isRTL)}
                disabled={!forecast}
                data-testid="button-export-forecast-csv"
              >
                <FileText className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير CSV" : "Export to CSV"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => forecast && exportForecastToExcel(forecast, isRTL)}
                disabled={!forecast}
                data-testid="button-export-forecast-excel"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير Excel" : "Export to Excel"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => forecast && generateForecastPDF(forecast, isRTL)}
                disabled={!forecast}
                data-testid="button-export-forecast-pdf"
              >
                <FileText className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير PDF" : "Export to PDF"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}
              >
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p
                  className="text-xl font-bold"
                  data-testid={`forecast-stat-${index}`}
                >
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL
              ? "التوقعات الشهرية مقابل الفعلي"
              : "Monthly Forecast vs Actual"}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyForecastData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v / 100000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [
                    formatCurrency(value),
                    undefined,
                  ]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="projected"
                  name={isRTL ? "متوقع" : "Projected"}
                  stroke="hsl(var(--chart-3))"
                  fill="hsl(var(--chart-3)/0.2)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name={isRTL ? "فعلي" : "Actual"}
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary)/0.2)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "قيمة الأنابيب حسب المرحلة" : "Pipeline Value by Stage"}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineByStageData} layout="vertical">
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${(v / 100000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="displayStage"
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [
                    formatCurrency(value),
                    isRTL ? "قيمة" : "Value",
                  ]}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 4, 4, 0]}
                  fill="hsl(var(--primary))"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "معدلات التحويل" : "Conversion Rates"}
          </h3>
          <div className="space-y-4">
            {conversionStats.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                data-testid={`conversion-stat-${index}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{item.from}</span>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{item.to}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${item.rate}%` }}
                      />
                    </div>
                  </div>
                  <Badge
                    variant={item.rate >= 50 ? "default" : "secondary"}
                    className="min-w-14 justify-center"
                  >
                    {formatPercent(item.rate)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isRTL ? "ملخص التوقعات" : "Forecast Summary"}
          </h3>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? "سرعة المبيعات" : "Sales Velocity"}
                  </p>
                  <p className="text-xl font-bold" data-testid="sales-velocity">
                    {forecast
                      ? formatCurrency(forecast.salesVelocity)
                      : "$0"}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      / {isRTL ? "يوم" : "day"}
                    </span>
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {isRTL
                  ? "معدل الإيرادات المتوقع يومياً بناءً على سرعة إغلاق الصفقات"
                  : "Expected daily revenue based on deal closing velocity"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-muted/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "الصفقات النشطة" : "Active Deals"}
                </p>
                <p
                  className="text-2xl font-bold"
                  data-testid="active-deals-count"
                >
                  {forecast?.pipelineByStage
                    .filter(
                      (s) => s.stage !== "closed_won" && s.stage !== "closed_lost"
                    )
                    .reduce((sum, s) => sum + s.count, 0) || 0}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">
                  {isRTL ? "الصفقات المغلقة" : "Closed Deals"}
                </p>
                <p
                  className="text-2xl font-bold"
                  data-testid="closed-deals-count"
                >
                  {forecast?.pipelineByStage
                    .filter(
                      (s) => s.stage === "closed_won" || s.stage === "closed_lost"
                    )
                    .reduce((sum, s) => sum + s.count, 0) || 0}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-dashed">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">
                  {isRTL ? "التوقع للربع القادم" : "Next Quarter Forecast"}
                </span>
                <Badge variant="outline" className="gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {isRTL ? "متفائل" : "Optimistic"}
                </Badge>
              </div>
              <p
                className="text-2xl font-bold text-chart-2"
                data-testid="quarter-forecast"
              >
                {forecast
                  ? formatCurrency(forecast.weightedPipelineValue * 1.15)
                  : "$0"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {isRTL
                  ? "بناءً على القيمة المرجحة الحالية ومعدل النمو"
                  : "Based on current weighted value and growth rate"}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
