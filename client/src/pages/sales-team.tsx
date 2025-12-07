import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLanguage } from "@/lib/language-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SalesRep, InsertSalesRep } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Users,
  DollarSign,
  TrendingUp,
  Target,
  MoreVertical,
  Trash2,
  Edit,
  Trophy,
  Briefcase,
  Mail,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

interface SalesRepPerformance extends SalesRep {
  totalDeals: number;
  activeDeals: number;
  wonDeals: number;
  lostDeals: number;
  totalRevenue: number;
  pipelineValue: number;
  winRate: number;
  avgDealSize: number;
}

const salesRepFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  avatar: z.string().optional(),
  role: z.string().default("sales_rep"),
  isActive: z.boolean().default(true),
});

type SalesRepFormData = z.infer<typeof salesRepFormSchema>;

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getRoleLabel(role: string, isRTL: boolean): string {
  const roles: Record<string, { en: string; ar: string }> = {
    sales_rep: { en: "Sales Rep", ar: "مندوب مبيعات" },
    manager: { en: "Manager", ar: "مدير" },
    admin: { en: "Admin", ar: "مسؤول" },
  };
  return isRTL ? roles[role]?.ar || role : roles[role]?.en || role;
}

export default function SalesTeam() {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRep, setEditingRep] = useState<SalesRep | null>(null);

  const { data: repsPerformance = [], isLoading } = useQuery<SalesRepPerformance[]>({
    queryKey: ["/api/sales-reps-performance"],
  });

  const form = useForm<SalesRepFormData>({
    resolver: zodResolver(salesRepFormSchema),
    defaultValues: {
      name: "",
      email: "",
      avatar: "",
      role: "sales_rep",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertSalesRep) =>
      apiRequest("POST", "/api/sales-reps", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps-performance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: isRTL ? "تم إنشاء مندوب المبيعات" : "Sales rep created",
        description: isRTL ? "تم إضافة مندوب المبيعات بنجاح" : "Sales rep has been added successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إنشاء مندوب المبيعات" : "Failed to create sales rep",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertSalesRep> }) =>
      apiRequest("PATCH", `/api/sales-reps/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps-performance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps"] });
      setIsDialogOpen(false);
      setEditingRep(null);
      form.reset();
      toast({
        title: isRTL ? "تم تحديث مندوب المبيعات" : "Sales rep updated",
        description: isRTL ? "تم تحديث مندوب المبيعات بنجاح" : "Sales rep has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في تحديث مندوب المبيعات" : "Failed to update sales rep",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("DELETE", `/api/sales-reps/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps-performance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-reps"] });
      toast({
        title: isRTL ? "تم حذف مندوب المبيعات" : "Sales rep deleted",
        description: isRTL ? "تم حذف مندوب المبيعات بنجاح" : "Sales rep has been deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في حذف مندوب المبيعات" : "Failed to delete sales rep",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (rep: SalesRep) => {
    setEditingRep(rep);
    form.reset({
      name: rep.name,
      email: rep.email,
      avatar: rep.avatar || "",
      role: rep.role || "sales_rep",
      isActive: rep.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(isRTL ? "هل أنت متأكد من حذف مندوب المبيعات؟" : "Are you sure you want to delete this sales rep?")) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data: SalesRepFormData) => {
    if (editingRep) {
      updateMutation.mutate({ id: editingRep.id, data });
    } else {
      createMutation.mutate(data as InsertSalesRep);
    }
  };

  const handleOpenDialog = () => {
    setEditingRep(null);
    form.reset({
      name: "",
      email: "",
      avatar: "",
      role: "sales_rep",
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  const totalRevenue = repsPerformance.reduce((sum, r) => sum + r.totalRevenue, 0);
  const totalPipeline = repsPerformance.reduce((sum, r) => sum + r.pipelineValue, 0);
  const totalDeals = repsPerformance.reduce((sum, r) => sum + r.totalDeals, 0);
  const avgWinRate = repsPerformance.length > 0
    ? Math.round(repsPerformance.reduce((sum, r) => sum + r.winRate, 0) / repsPerformance.length)
    : 0;

  const topPerformer = repsPerformance.length > 0
    ? repsPerformance.reduce((top, r) => r.totalRevenue > top.totalRevenue ? r : top, repsPerformance[0])
    : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            {isRTL ? "فريق المبيعات" : "Sales Team"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "إدارة فريق المبيعات وتتبع الأداء" : "Manage your sales team and track performance"}
          </p>
        </div>
        <Button onClick={handleOpenDialog} data-testid="button-add-rep">
          <Plus className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
          {isRTL ? "إضافة مندوب" : "Add Rep"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? "إجمالي الفريق" : "Team Size"}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-team-size">{repsPerformance.length}</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? "مندوب مبيعات نشط" : "active sales reps"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? "إجمالي الإيرادات" : "Total Revenue"}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-revenue">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? "من الصفقات المغلقة" : "from closed deals"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? "قيمة خط الأنابيب" : "Pipeline Value"}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pipeline-value">{formatCurrency(totalPipeline)}</div>
            <p className="text-xs text-muted-foreground">
              {totalDeals} {isRTL ? "صفقة نشطة" : "active deals"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? "متوسط معدل الفوز" : "Avg Win Rate"}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-win-rate">{avgWinRate}%</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? "عبر الفريق" : "across team"}
            </p>
          </CardContent>
        </Card>
      </div>

      {topPerformer && (
        <Card className="border-chart-3/50 bg-gradient-to-r from-chart-3/5 to-transparent">
          <CardHeader className="flex flex-row items-center gap-4 pb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-chart-3/20">
              <Trophy className="w-5 h-5 text-chart-3" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {isRTL ? "أفضل مندوب هذا الشهر" : "Top Performer"}
              </CardTitle>
              <div className="flex items-center gap-3 mt-1">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-chart-3 text-white text-xs">
                    {getInitials(topPerformer.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold" data-testid="text-top-performer">{topPerformer.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(topPerformer.totalRevenue)} {isRTL ? "إيرادات" : "revenue"} | {topPerformer.wonDeals} {isRTL ? "صفقات" : "deals won"}
                  </p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? "أداء الفريق" : "Team Performance"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isRTL ? "المندوب" : "Rep"}</TableHead>
                  <TableHead>{isRTL ? "الدور" : "Role"}</TableHead>
                  <TableHead className="text-center">{isRTL ? "الصفقات النشطة" : "Active Deals"}</TableHead>
                  <TableHead className="text-center">{isRTL ? "الصفقات الناجحة" : "Won"}</TableHead>
                  <TableHead className="text-center">{isRTL ? "معدل الفوز" : "Win Rate"}</TableHead>
                  <TableHead className={isRTL ? "text-left" : "text-right"}>{isRTL ? "الإيرادات" : "Revenue"}</TableHead>
                  <TableHead className={isRTL ? "text-left" : "text-right"}>{isRTL ? "خط الأنابيب" : "Pipeline"}</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repsPerformance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {isRTL ? "لا يوجد مندوبين مبيعات بعد" : "No sales reps yet"}
                    </TableCell>
                  </TableRow>
                ) : (
                  repsPerformance.map((rep) => (
                    <TableRow key={rep.id} data-testid={`row-rep-${rep.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {getInitials(rep.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium" data-testid={`text-rep-name-${rep.id}`}>{rep.name}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {rep.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={rep.role === "manager" ? "default" : "secondary"}>
                          {getRoleLabel(rep.role || "sales_rep", isRTL)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{rep.activeDeals}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          {rep.wonDeals}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-2">
                          <Progress value={rep.winRate} className="w-16 h-2" />
                          <span className="text-sm text-muted-foreground">{rep.winRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell className={isRTL ? "text-left" : "text-right"}>
                        <span className="font-medium" data-testid={`text-rep-revenue-${rep.id}`}>
                          {formatCurrency(rep.totalRevenue)}
                        </span>
                      </TableCell>
                      <TableCell className={isRTL ? "text-left" : "text-right"}>
                        <span className="text-muted-foreground">
                          {formatCurrency(rep.pipelineValue)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-menu-${rep.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align={isRTL ? "start" : "end"}>
                            <DropdownMenuItem onClick={() => handleEdit(rep)} data-testid={`button-edit-${rep.id}`}>
                              <Edit className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                              {isRTL ? "تعديل" : "Edit"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(rep.id)}
                              className="text-destructive"
                              data-testid={`button-delete-${rep.id}`}
                            >
                              <Trash2 className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                              {isRTL ? "حذف" : "Delete"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingRep
                ? (isRTL ? "تعديل مندوب المبيعات" : "Edit Sales Rep")
                : (isRTL ? "إضافة مندوب مبيعات" : "Add Sales Rep")}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "الاسم" : "Name"}</FormLabel>
                    <FormControl>
                      <Input placeholder={isRTL ? "أدخل الاسم" : "Enter name"} {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "البريد الإلكتروني" : "Email"}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={isRTL ? "أدخل البريد الإلكتروني" : "Enter email"} {...field} data-testid="input-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "الدور" : "Role"}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-role">
                          <SelectValue placeholder={isRTL ? "اختر الدور" : "Select role"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sales_rep">{isRTL ? "مندوب مبيعات" : "Sales Rep"}</SelectItem>
                        <SelectItem value="manager">{isRTL ? "مدير" : "Manager"}</SelectItem>
                        <SelectItem value="admin">{isRTL ? "مسؤول" : "Admin"}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>{isRTL ? "نشط" : "Active"}</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        {isRTL ? "هل هذا المندوب نشط؟" : "Is this rep active?"}
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-active"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel"
                >
                  {isRTL ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? (isRTL ? "جاري الحفظ..." : "Saving...")
                    : (editingRep ? (isRTL ? "حفظ التغييرات" : "Save Changes") : (isRTL ? "إضافة مندوب" : "Add Rep"))}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
