import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLanguage } from "@/lib/language-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Opportunity, SalesRep, InsertOpportunity } from "@shared/schema";
import { Card } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  DollarSign,
  Building2,
  User,
  Mail,
  Phone,
  Calendar,
  MoreVertical,
  Trash2,
  Edit,
  GripVertical,
  Download,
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
  exportOpportunitiesToCSV,
  exportOpportunitiesToExcel,
  generatePipelinePDF,
} from "@/lib/export-utils";

const PIPELINE_STAGES = [
  { id: "lead", name: "Lead", nameAr: "عميل محتمل", color: "bg-slate-500", probability: 10 },
  { id: "qualified", name: "Qualified", nameAr: "مؤهل", color: "bg-blue-500", probability: 25 },
  { id: "proposal", name: "Proposal", nameAr: "عرض السعر", color: "bg-yellow-500", probability: 50 },
  { id: "negotiation", name: "Negotiation", nameAr: "التفاوض", color: "bg-orange-500", probability: 75 },
  { id: "closed_won", name: "Closed Won", nameAr: "صفقة ناجحة", color: "bg-green-500", probability: 100 },
  { id: "closed_lost", name: "Closed Lost", nameAr: "صفقة خاسرة", color: "bg-red-500", probability: 0 },
];

const opportunityFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  contactName: z.string().min(1, "Contact name is required"),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  dealValue: z.coerce.number().min(1, "Deal value must be greater than 0"),
  stage: z.string().default("lead"),
  probability: z.coerce.number().min(0).max(100).default(10),
  closeDate: z.string().optional(),
  notes: z.string().optional(),
  salesRepId: z.string().optional(),
  source: z.string().optional(),
});

type OpportunityFormData = z.infer<typeof opportunityFormSchema>;

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function OpportunityCard({
  opportunity,
  onEdit,
  onDelete,
  onDragStart,
  isRTL,
}: {
  opportunity: Opportunity;
  onEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, opp: Opportunity) => void;
  isRTL: boolean;
}) {
  return (
    <Card
      className="p-3 cursor-grab active:cursor-grabbing hover-elevate"
      draggable
      onDragStart={(e) => onDragStart(e, opportunity)}
      data-testid={`card-opportunity-${opportunity.id}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <h4 className="font-medium text-sm truncate" data-testid={`text-company-${opportunity.id}`}>
              {opportunity.companyName}
            </h4>
            <p className="text-xs text-muted-foreground truncate">
              {opportunity.contactName}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-menu-${opportunity.id}`}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRTL ? "start" : "end"}>
            <DropdownMenuItem onClick={() => onEdit(opportunity)} data-testid={`button-edit-${opportunity.id}`}>
              <Edit className="w-4 h-4 mr-2" />
              {isRTL ? "تعديل" : "Edit"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(opportunity.id)}
              className="text-destructive"
              data-testid={`button-delete-${opportunity.id}`}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isRTL ? "حذف" : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="text-xs gap-1">
            <DollarSign className="w-3 h-3" />
            {formatCurrency(opportunity.dealValue)}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {opportunity.probability}%
          </span>
        </div>

        {opportunity.closeDate && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            {new Date(opportunity.closeDate).toLocaleDateString()}
          </div>
        )}

        {opportunity.source && (
          <Badge variant="outline" className="text-xs">
            {opportunity.source}
          </Badge>
        )}
      </div>
    </Card>
  );
}

function PipelineColumn({
  stage,
  opportunities,
  onEdit,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
  isRTL,
  totalValue,
}: {
  stage: (typeof PIPELINE_STAGES)[0];
  opportunities: Opportunity[];
  onEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, opp: Opportunity) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, stageId: string) => void;
  isRTL: boolean;
  totalValue: number;
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
    onDragOver(e);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    setIsDragOver(false);
    onDrop(e, stage.id);
  };

  return (
    <div
      className={`flex flex-col min-w-[280px] max-w-[320px] rounded-lg bg-muted/30 ${
        isDragOver ? "ring-2 ring-primary ring-offset-2" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid={`column-${stage.id}`}
    >
      <div className="p-3 border-b">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${stage.color}`} />
            <h3 className="font-semibold text-sm">
              {isRTL ? stage.nameAr : stage.name}
            </h3>
          </div>
          <Badge variant="secondary" className="text-xs">
            {opportunities.length}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {formatCurrency(totalValue)}
        </p>
      </div>

      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-280px)]">
        {opportunities.map((opp) => (
          <OpportunityCard
            key={opp.id}
            opportunity={opp}
            onEdit={onEdit}
            onDelete={onDelete}
            onDragStart={onDragStart}
            isRTL={isRTL}
          />
        ))}
        {opportunities.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            {isRTL ? "لا توجد صفقات" : "No deals"}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SalesPipeline() {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);

  const { data: opportunities = [], isLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  const { data: salesReps = [] } = useQuery<SalesRep[]>({
    queryKey: ["/api/sales-reps"],
  });

  const form = useForm<OpportunityFormData>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: {
      companyName: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      dealValue: 0,
      stage: "lead",
      probability: 10,
      closeDate: "",
      notes: "",
      salesRepId: "",
      source: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: OpportunityFormData) => {
      const payload: InsertOpportunity = {
        ...data,
        dealValue: Math.round(data.dealValue * 100),
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        closeDate: data.closeDate || null,
        notes: data.notes || null,
        salesRepId: data.salesRepId || null,
        source: data.source || null,
      };
      const res = await apiRequest("POST", "/api/opportunities", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: isRTL ? "تم الإنشاء" : "Created",
        description: isRTL ? "تم إنشاء الصفقة بنجاح" : "Opportunity created successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إنشاء الصفقة" : "Failed to create opportunity",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<OpportunityFormData> }) => {
      const payload: Partial<InsertOpportunity> = {
        ...data,
        dealValue: data.dealValue ? Math.round(data.dealValue * 100) : undefined,
      };
      const res = await apiRequest("PATCH", `/api/opportunities/${id}`, payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
      setIsDialogOpen(false);
      setEditingOpportunity(null);
      form.reset();
      toast({
        title: isRTL ? "تم التحديث" : "Updated",
        description: isRTL ? "تم تحديث الصفقة بنجاح" : "Opportunity updated successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في تحديث الصفقة" : "Failed to update opportunity",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/opportunities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
      toast({
        title: isRTL ? "تم الحذف" : "Deleted",
        description: isRTL ? "تم حذف الصفقة بنجاح" : "Opportunity deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في حذف الصفقة" : "Failed to delete opportunity",
        variant: "destructive",
      });
    },
  });

  const stageMutation = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const stageConfig = PIPELINE_STAGES.find((s) => s.id === stage);
      const res = await apiRequest("PATCH", `/api/opportunities/${id}`, {
        stage,
        probability: stageConfig?.probability || 10,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
    },
  });

  const handleDragStart = (e: React.DragEvent, opportunity: Opportunity) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ id: opportunity.id, currentStage: opportunity.stage }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data.id && data.currentStage !== stageId) {
        stageMutation.mutate({ id: data.id, stage: stageId });
      }
    } catch {
      // Ignore invalid drop
    }
  };

  const handleEdit = (opportunity: Opportunity) => {
    setEditingOpportunity(opportunity);
    form.reset({
      companyName: opportunity.companyName,
      contactName: opportunity.contactName,
      contactEmail: opportunity.contactEmail || "",
      contactPhone: opportunity.contactPhone || "",
      dealValue: opportunity.dealValue / 100,
      stage: opportunity.stage,
      probability: opportunity.probability || 10,
      closeDate: opportunity.closeDate || "",
      notes: opportunity.notes || "",
      salesRepId: opportunity.salesRepId || "",
      source: opportunity.source || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleAddNew = () => {
    setEditingOpportunity(null);
    form.reset({
      companyName: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      dealValue: 0,
      stage: "lead",
      probability: 10,
      closeDate: "",
      notes: "",
      salesRepId: "",
      source: "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: OpportunityFormData) => {
    if (editingOpportunity) {
      updateMutation.mutate({ id: editingOpportunity.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getOpportunitiesByStage = (stageId: string) => {
    return opportunities.filter((opp) => opp.stage === stageId);
  };

  const getTotalValueByStage = (stageId: string) => {
    return getOpportunitiesByStage(stageId).reduce((sum, opp) => sum + opp.dealValue, 0);
  };

  const totalPipelineValue = opportunities.reduce((sum, opp) => sum + opp.dealValue, 0);
  const weightedPipelineValue = opportunities.reduce(
    (sum, opp) => sum + (opp.dealValue * (opp.probability || 0)) / 100,
    0
  );

  if (isLoading) {
    return (
      <div className={`p-6 ${isRTL ? "font-arabic" : ""}`}>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="flex gap-4 overflow-x-auto">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="min-w-[280px] h-96 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-pipeline-title">
            {isRTL ? "خط أنابيب المبيعات" : "Sales Pipeline"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL
              ? "إدارة وتتبع صفقات المبيعات الخاصة بك"
              : "Manage and track your sales deals"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2" data-testid="button-export-pipeline">
                <Download className="w-4 h-4" />
                {isRTL ? "تصدير" : "Export"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={isRTL ? "start" : "end"}>
              <DropdownMenuItem
                onClick={() => exportOpportunitiesToCSV(opportunities, isRTL)}
                data-testid="button-export-csv"
              >
                <FileText className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير CSV" : "Export to CSV"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => exportOpportunitiesToExcel(opportunities, isRTL)}
                data-testid="button-export-excel"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير Excel" : "Export to Excel"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => generatePipelinePDF(opportunities, isRTL)}
                data-testid="button-export-pdf"
              >
                <FileText className="w-4 h-4 mr-2" />
                {isRTL ? "تصدير PDF" : "Export to PDF"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={handleAddNew} className="gap-2" data-testid="button-add-opportunity">
            <Plus className="w-4 h-4" />
            {isRTL ? "صفقة جديدة" : "New Deal"}
          </Button>
        </div>
      </div>

      {/* Pipeline Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isRTL ? "إجمالي القيمة" : "Total Value"}
            </span>
          </div>
          <p className="text-2xl font-bold" data-testid="text-total-value">
            {formatCurrency(totalPipelineValue)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isRTL ? "القيمة المرجحة" : "Weighted Value"}
            </span>
          </div>
          <p className="text-2xl font-bold" data-testid="text-weighted-value">
            {formatCurrency(weightedPipelineValue)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isRTL ? "الصفقات النشطة" : "Active Deals"}
            </span>
          </div>
          <p className="text-2xl font-bold" data-testid="text-active-deals">
            {opportunities.filter((o) => !["closed_won", "closed_lost"].includes(o.stage)).length}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {isRTL ? "الصفقات المغلقة" : "Closed Won"}
            </span>
          </div>
          <p className="text-2xl font-bold text-green-600" data-testid="text-closed-won">
            {opportunities.filter((o) => o.stage === "closed_won").length}
          </p>
        </Card>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => (
          <PipelineColumn
            key={stage.id}
            stage={stage}
            opportunities={getOpportunitiesByStage(stage.id)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            isRTL={isRTL}
            totalValue={getTotalValueByStage(stage.id)}
          />
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="dialog-title">
              {editingOpportunity
                ? isRTL
                  ? "تعديل الصفقة"
                  : "Edit Opportunity"
                : isRTL
                ? "صفقة جديدة"
                : "New Opportunity"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <Building2 className="w-4 h-4 inline mr-2" />
                        {isRTL ? "اسم الشركة" : "Company Name"}
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={isRTL ? "أدخل اسم الشركة" : "Enter company name"} data-testid="input-company-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <User className="w-4 h-4 inline mr-2" />
                        {isRTL ? "اسم جهة الاتصال" : "Contact Name"}
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={isRTL ? "أدخل اسم جهة الاتصال" : "Enter contact name"} data-testid="input-contact-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <Mail className="w-4 h-4 inline mr-2" />
                        {isRTL ? "البريد الإلكتروني" : "Email"}
                      </FormLabel>
                      <FormControl>
                        <Input {...field} type="email" placeholder={isRTL ? "أدخل البريد الإلكتروني" : "Enter email"} data-testid="input-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <Phone className="w-4 h-4 inline mr-2" />
                        {isRTL ? "رقم الهاتف" : "Phone"}
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={isRTL ? "أدخل رقم الهاتف" : "Enter phone"} data-testid="input-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dealValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <DollarSign className="w-4 h-4 inline mr-2" />
                        {isRTL ? "قيمة الصفقة ($)" : "Deal Value ($)"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          placeholder="0"
                          data-testid="input-deal-value"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{isRTL ? "المرحلة" : "Stage"}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-stage">
                            <SelectValue placeholder={isRTL ? "اختر المرحلة" : "Select stage"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PIPELINE_STAGES.map((stage) => (
                            <SelectItem key={stage.id} value={stage.id}>
                              {isRTL ? stage.nameAr : stage.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="probability"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{isRTL ? "الاحتمالية (%)" : "Probability (%)"}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          min={0}
                          max={100}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-probability"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="closeDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <Calendar className="w-4 h-4 inline mr-2" />
                        {isRTL ? "تاريخ الإغلاق المتوقع" : "Expected Close Date"}
                      </FormLabel>
                      <FormControl>
                        <Input {...field} type="date" data-testid="input-close-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{isRTL ? "المصدر" : "Source"}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-source">
                            <SelectValue placeholder={isRTL ? "اختر المصدر" : "Select source"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="website">{isRTL ? "موقع الويب" : "Website"}</SelectItem>
                          <SelectItem value="referral">{isRTL ? "إحالة" : "Referral"}</SelectItem>
                          <SelectItem value="cold_call">{isRTL ? "مكالمة باردة" : "Cold Call"}</SelectItem>
                          <SelectItem value="social_media">{isRTL ? "وسائل التواصل" : "Social Media"}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {salesReps.length > 0 && (
                  <FormField
                    control={form.control}
                    name="salesRepId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{isRTL ? "مندوب المبيعات" : "Sales Rep"}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-sales-rep">
                              <SelectValue placeholder={isRTL ? "اختر المندوب" : "Select rep"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {salesReps.map((rep) => (
                              <SelectItem key={rep.id} value={rep.id}>
                                {rep.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "ملاحظات" : "Notes"}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder={isRTL ? "أضف ملاحظات..." : "Add notes..."}
                        rows={3}
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="gap-2">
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
                  data-testid="button-save"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? isRTL
                      ? "جاري الحفظ..."
                      : "Saving..."
                    : editingOpportunity
                    ? isRTL
                      ? "تحديث"
                      : "Update"
                    : isRTL
                    ? "إنشاء"
                    : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
