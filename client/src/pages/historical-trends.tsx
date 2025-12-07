import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PipelineStage } from "@shared/schema";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Settings2,
  Save,
  History,
  Target,
  DollarSign,
  Award,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  ComposedChart,
  Area,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";

interface HistoricalTrendsData {
  currentYear: number;
  previousYear: number;
  currentYearData: Array<{
    monthIndex: number;
    deals: number;
    revenue: number;
    weightedRevenue: number;
    wonDeals: number;
    lostDeals: number;
    pipelineValue: number;
    weightedPipelineValue: number;
  }>;
  previousYearData: Array<{
    monthIndex: number;
    deals: number;
    revenue: number;
    weightedRevenue: number;
    wonDeals: number;
    lostDeals: number;
    pipelineValue: number;
    weightedPipelineValue: number;
  }>;
  yoyComparison: Array<{
    monthIndex: number;
    currentDeals: number;
    previousDeals: number;
    currentRevenue: number;
    previousRevenue: number;
    currentWeightedRevenue: number;
    previousWeightedRevenue: number;
    dealsGrowth: number;
    revenueGrowth: number;
  }>;
  currentYearTotals: {
    deals: number;
    revenue: number;
    weightedRevenue: number;
    wonDeals: number;
  };
  previousYearTotals: {
    deals: number;
    revenue: number;
    weightedRevenue: number;
    wonDeals: number;
  };
  stageWeights: Array<{
    id: string;
    name: string;
    order: number;
    defaultProbability: number;
    color: string;
  }>;
}

const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthNamesAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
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

export default function HistoricalTrends() {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [editedWeights, setEditedWeights] = useState<Record<string, number>>({});

  const { data: trends, isLoading } = useQuery<HistoricalTrendsData>({
    queryKey: ["/api/historical-trends"],
  });

  const { data: pipelineStages } = useQuery<PipelineStage[]>({
    queryKey: ["/api/pipeline-stages"],
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ id, probability }: { id: string; probability: number }) => {
      return apiRequest("PATCH", `/api/pipeline-stages/${id}`, { defaultProbability: probability });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pipeline-stages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/historical-trends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-forecast"] });
      toast({
        title: isRTL ? "تم التحديث" : "Updated",
        description: isRTL ? "تم تحديث أوزان الاحتمالات بنجاح" : "Probability weights updated successfully",
      });
    },
  });

  const handleWeightChange = (stageId: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setEditedWeights(prev => ({ ...prev, [stageId]: Math.min(100, Math.max(0, numValue)) }));
  };

  const saveWeights = async () => {
    const updates = Object.entries(editedWeights);
    for (const [id, probability] of updates) {
      await updateStageMutation.mutateAsync({ id, probability });
    }
    setEditedWeights({});
    setStageDialogOpen(false);
  };

  if (isLoading || !trends) {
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
        <Card className="p-6">
          <Skeleton className="h-64" />
        </Card>
      </div>
    );
  }

  const dealsGrowth = trends.previousYearTotals.deals > 0
    ? Math.round(((trends.currentYearTotals.deals - trends.previousYearTotals.deals) / trends.previousYearTotals.deals) * 100)
    : 0;

  const revenueGrowth = trends.previousYearTotals.revenue > 0
    ? Math.round(((trends.currentYearTotals.revenue - trends.previousYearTotals.revenue) / trends.previousYearTotals.revenue) * 100)
    : 0;

  const wonDealsGrowth = trends.previousYearTotals.wonDeals > 0
    ? Math.round(((trends.currentYearTotals.wonDeals - trends.previousYearTotals.wonDeals) / trends.previousYearTotals.wonDeals) * 100)
    : 0;

  const summaryCards = [
    {
      label: isRTL ? "إجمالي الصفقات" : "Total Deals",
      currentValue: trends.currentYearTotals.deals,
      previousValue: trends.previousYearTotals.deals,
      growth: dealsGrowth,
      icon: Target,
      format: (v: number) => v.toString(),
    },
    {
      label: isRTL ? "إجمالي الإيرادات" : "Total Revenue",
      currentValue: trends.currentYearTotals.revenue,
      previousValue: trends.previousYearTotals.revenue,
      growth: revenueGrowth,
      icon: DollarSign,
      format: formatCurrency,
    },
    {
      label: isRTL ? "الصفقات الفائزة" : "Won Deals",
      currentValue: trends.currentYearTotals.wonDeals,
      previousValue: trends.previousYearTotals.wonDeals,
      growth: wonDealsGrowth,
      icon: Award,
      format: (v: number) => v.toString(),
    },
    {
      label: isRTL ? "معدل النمو" : "Growth Rate",
      currentValue: revenueGrowth,
      previousValue: 0,
      growth: revenueGrowth,
      icon: TrendingUp,
      format: (v: number) => `${v}%`,
    },
  ];

  const yoyChartData = trends.yoyComparison.map((item) => ({
    month: isRTL ? monthNamesAr[item.monthIndex] : monthNamesEn[item.monthIndex],
    [`${trends.currentYear}`]: item.currentRevenue,
    [`${trends.previousYear}`]: item.previousRevenue,
  }));

  const dealsComparisonData = trends.yoyComparison.map((item) => ({
    month: isRTL ? monthNamesAr[item.monthIndex] : monthNamesEn[item.monthIndex],
    current: item.currentDeals,
    previous: item.previousDeals,
    growth: item.dealsGrowth,
  }));
  
  const growthTrendData = trends.yoyComparison.map((item) => ({
    month: isRTL ? monthNamesAr[item.monthIndex] : monthNamesEn[item.monthIndex],
    revenueGrowth: item.revenueGrowth,
    dealsGrowth: item.dealsGrowth,
  }));

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-trends-title">
            <History className="w-6 h-6 text-primary" />
            {isRTL ? "تحليل الاتجاهات التاريخية" : "Historical Trend Analysis"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL
              ? "مقارنة الأداء على مر السنوات وتحليل الاتجاهات"
              : "Year-over-year performance comparison and trend analysis"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="gap-1">
            <Calendar className="w-3 h-3" />
            {trends.currentYear} vs {trends.previousYear}
          </Badge>
          <Dialog open={stageDialogOpen} onOpenChange={setStageDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-stage-weights">
                <Settings2 className="w-4 h-4" />
                {isRTL ? "أوزان المراحل" : "Stage Weights"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {isRTL ? "تخصيص أوزان الاحتمالات" : "Customize Probability Weights"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  {isRTL
                    ? "قم بتخصيص احتمالية الفوز لكل مرحلة من مراحل خط الأنابيب"
                    : "Customize the win probability for each pipeline stage"}
                </p>
                {pipelineStages?.sort((a, b) => a.order - b.order).map((stage) => (
                  <div key={stage.id} className="flex items-center gap-4">
                    <div
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: stage.color || "#6366f1" }}
                    />
                    <Label className="flex-1 text-sm">{stage.name}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        className="w-20 text-center"
                        value={editedWeights[stage.id] ?? stage.defaultProbability}
                        onChange={(e) => handleWeightChange(stage.id, e.target.value)}
                        data-testid={`input-weight-${stage.name.toLowerCase().replace(/\s+/g, '-')}`}
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                ))}
                <Button
                  onClick={saveWeights}
                  disabled={updateStageMutation.isPending || Object.keys(editedWeights).length === 0}
                  className="w-full gap-2"
                  data-testid="button-save-weights"
                >
                  <Save className="w-4 h-4" />
                  {updateStageMutation.isPending
                    ? isRTL ? "جاري الحفظ..." : "Saving..."
                    : isRTL ? "حفظ التغييرات" : "Save Changes"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <card.icon className="w-5 h-5 text-primary" />
              </div>
              <Badge
                variant={card.growth >= 0 ? "default" : "secondary"}
                className="gap-1"
              >
                {card.growth >= 0 ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {card.growth >= 0 ? "+" : ""}{card.growth}%
              </Badge>
            </div>
            <div className="mt-3">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-bold" data-testid={`trend-metric-${index}`}>
                {card.format(card.currentValue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {isRTL ? "العام السابق" : "Last year"}: {card.format(card.previousValue)}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-muted-foreground" />
              {isRTL ? "مقارنة الإيرادات السنوية" : "Revenue Year-over-Year"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "شهريًا" : "Monthly"}
            </Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={yoyChartData}>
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
                    name,
                  ]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey={`${trends.previousYear}`}
                  fill="hsl(var(--chart-2)/0.2)"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  name={`${trends.previousYear}`}
                />
                <Line
                  type="monotone"
                  dataKey={`${trends.currentYear}`}
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                  name={`${trends.currentYear}`}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-muted-foreground" />
              {isRTL ? "مقارنة الصفقات" : "Deals Comparison"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "الحالي vs السابق" : "Current vs Previous"}
            </Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dealsComparisonData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number, name: string) => [
                    value,
                    name === "current"
                      ? `${trends.currentYear}`
                      : `${trends.previousYear}`,
                  ]}
                />
                <Legend />
                <Bar
                  dataKey="previous"
                  name={`${trends.previousYear}`}
                  fill="hsl(var(--chart-2))"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="current"
                  name={`${trends.currentYear}`}
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <h3 className="text-lg font-semibold">
            {isRTL ? "اتجاه النمو الشهري" : "Monthly Growth Trend"}
          </h3>
          <Badge variant="outline">
            {isRTL ? "النمو %" : "Growth %"}
          </Badge>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthTrendData}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value: number, name: string) => [
                  `${value}%`,
                  name === "revenueGrowth"
                    ? isRTL ? "نمو الإيرادات" : "Revenue Growth"
                    : isRTL ? "نمو الصفقات" : "Deals Growth",
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenueGrowth"
                name={isRTL ? "نمو الإيرادات" : "Revenue Growth"}
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="dealsGrowth"
                name={isRTL ? "نمو الصفقات" : "Deals Growth"}
                stroke="hsl(var(--chart-3))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--chart-3))", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {pipelineStages && pipelineStages.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-lg font-semibold">
              {isRTL ? "أوزان احتمالية المراحل" : "Stage Probability Weights"}
            </h3>
            <Badge variant="outline">
              {isRTL ? "التكوين الحالي" : "Current Configuration"}
            </Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {pipelineStages.sort((a, b) => a.order - b.order).map((stage) => (
              <div
                key={stage.id}
                className="p-4 rounded-lg bg-muted/50 text-center"
              >
                <div
                  className="w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center"
                  style={{ backgroundColor: stage.color || "#6366f1" }}
                >
                  <span className="text-white text-xs font-bold">
                    {stage.defaultProbability}%
                  </span>
                </div>
                <p className="text-sm font-medium truncate">{stage.name}</p>
                <p className="text-xs text-muted-foreground">
                  {isRTL ? "احتمالية" : "Probability"}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
