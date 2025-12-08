import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Edit, Trash2, TrendingUp, ShoppingCart, HelpCircle, AlertTriangle, MessageCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Keyword, InsertKeyword } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function KeywordsPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<Keyword | null>(null);
  const [newKeywordAr, setNewKeywordAr] = useState("");
  const [newKeywordEn, setNewKeywordEn] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newIntent, setNewIntent] = useState("");
  const [newPriority, setNewPriority] = useState("");

  const { data: keywords, isLoading, error } = useQuery<Keyword[]>({
    queryKey: ['/api/keywords']
  });

  const createKeyword = useMutation({
    mutationFn: async (data: InsertKeyword) => {
      const res = await apiRequest('POST', '/api/keywords', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/keywords'] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم إضافة الكلمة المفتاحية" : "Keyword added successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إضافة الكلمة المفتاحية" : "Failed to add keyword",
        variant: "destructive",
      });
    }
  });

  const updateKeyword = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertKeyword> }) => {
      const res = await apiRequest('PATCH', `/api/keywords/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/keywords'] });
      setIsDialogOpen(false);
      setEditingKeyword(null);
      resetForm();
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم تحديث الكلمة المفتاحية" : "Keyword updated successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في تحديث الكلمة المفتاحية" : "Failed to update keyword",
        variant: "destructive",
      });
    }
  });

  const toggleKeyword = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest('PATCH', `/api/keywords/${id}`, { isActive: !isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/keywords'] });
    }
  });

  const deleteKeyword = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/keywords/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/keywords'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم حذف الكلمة المفتاحية" : "Keyword deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في حذف الكلمة المفتاحية" : "Failed to delete keyword",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setNewKeywordAr("");
    setNewKeywordEn("");
    setNewCategory("");
    setNewIntent("");
    setNewPriority("");
    setEditingKeyword(null);
  };

  const openEditDialog = (keyword: Keyword) => {
    setEditingKeyword(keyword);
    setNewKeywordAr(keyword.keywordAr || "");
    setNewKeywordEn(keyword.keywordEn || "");
    setNewCategory(keyword.category);
    setNewIntent(keyword.intent);
    setNewPriority(String(keyword.priority || 1));
    setIsDialogOpen(true);
  };

  const openNewDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, typeof ShoppingCart> = {
      product: ShoppingCart,
      pricing: TrendingUp,
      shipping: MessageCircle,
      support: HelpCircle,
      complaint: AlertTriangle,
    };
    const Icon = icons[category] || HelpCircle;
    return <Icon className="w-4 h-4" />;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      product: "bg-primary/20 text-primary",
      pricing: "bg-chart-2/20 text-chart-2",
      shipping: "bg-chart-4/20 text-chart-4",
      support: "bg-chart-3/20 text-chart-3",
      complaint: "bg-chart-5/20 text-chart-5",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const getIntentColor = (intent: string) => {
    const colors: Record<string, string> = {
      purchase: "bg-chart-2/20 text-chart-2",
      inquiry: "bg-primary/20 text-primary",
      complaint: "bg-chart-5/20 text-chart-5",
      feedback: "bg-chart-4/20 text-chart-4",
    };
    return colors[intent] || "bg-muted text-muted-foreground";
  };

  const filteredKeywords = keywords?.filter(kw => 
    (kw.keywordAr || "").includes(searchQuery) || 
    (kw.keywordEn || "").toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSaveKeyword = () => {
    if (!newCategory || !newIntent) {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "يرجى ملء الحقول المطلوبة" : "Please fill required fields",
        variant: "destructive",
      });
      return;
    }
    const keywordData = {
      keywordAr: newKeywordAr || null,
      keywordEn: newKeywordEn || null,
      category: newCategory,
      intent: newIntent,
      priority: parseInt(newPriority) || 1,
      isActive: true,
    };
    if (editingKeyword) {
      updateKeyword.mutate({ id: editingKeyword.id, data: keywordData });
    } else {
      createKeyword.mutate(keywordData);
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center text-destructive">
        {isRTL ? "خطأ في تحميل الكلمات المفتاحية" : "Error loading keywords"}
      </div>
    );
  }

  const activeCount = keywords?.filter(k => k.isActive).length || 0;
  const purchaseIntentCount = keywords?.filter(k => k.intent === "purchase").length || 0;
  const totalMatches = keywords?.reduce((sum, k) => sum + (k.matchCount || 0), 0) || 0;

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-keywords-title">
            {t("keywords.title")}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "إدارة الكلمات المفتاحية للكشف التلقائي عن نية العميل" : "Manage keywords for automatic customer intent detection"}
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsDialogOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={openNewDialog} data-testid="button-add-keyword">
              <Plus className="w-4 h-4" />
              {t("keywords.addNew")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingKeyword ? (isRTL ? "تعديل الكلمة المفتاحية" : "Edit Keyword") : t("keywords.addNew")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">{isRTL ? "الكلمة بالعربية" : "Arabic Keyword"}</label>
                  <Input 
                    placeholder="كلمة"
                    className="font-arabic"
                    dir="rtl"
                    value={newKeywordAr}
                    onChange={(e) => setNewKeywordAr(e.target.value)}
                    data-testid="input-keyword-ar"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">{isRTL ? "الكلمة بالإنجليزية" : "English Keyword"}</label>
                  <Input 
                    placeholder="keyword"
                    dir="ltr"
                    value={newKeywordEn}
                    onChange={(e) => setNewKeywordEn(e.target.value)}
                    data-testid="input-keyword-en"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("keywords.category")}</label>
                <Select value={newCategory} onValueChange={setNewCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder={isRTL ? "اختر الفئة" : "Select category"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">{isRTL ? "منتج" : "Product"}</SelectItem>
                    <SelectItem value="pricing">{isRTL ? "تسعير" : "Pricing"}</SelectItem>
                    <SelectItem value="shipping">{isRTL ? "شحن" : "Shipping"}</SelectItem>
                    <SelectItem value="support">{isRTL ? "دعم" : "Support"}</SelectItem>
                    <SelectItem value="complaint">{isRTL ? "شكوى" : "Complaint"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("keywords.intent")}</label>
                <Select value={newIntent} onValueChange={setNewIntent}>
                  <SelectTrigger data-testid="select-intent">
                    <SelectValue placeholder={isRTL ? "اختر النية" : "Select intent"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="purchase">{isRTL ? "شراء" : "Purchase"}</SelectItem>
                    <SelectItem value="inquiry">{isRTL ? "استفسار" : "Inquiry"}</SelectItem>
                    <SelectItem value="complaint">{isRTL ? "شكوى" : "Complaint"}</SelectItem>
                    <SelectItem value="feedback">{isRTL ? "ملاحظات" : "Feedback"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("keywords.priority")}</label>
                <Select value={newPriority} onValueChange={setNewPriority}>
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue placeholder={isRTL ? "اختر الأولوية" : "Select priority"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">{isRTL ? "عالية" : "High"}</SelectItem>
                    <SelectItem value="2">{isRTL ? "متوسطة" : "Medium"}</SelectItem>
                    <SelectItem value="3">{isRTL ? "منخفضة" : "Low"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { resetForm(); setIsDialogOpen(false); }}>
                  {t("common.cancel")}
                </Button>
                <Button 
                  onClick={handleSaveKeyword} 
                  disabled={createKeyword.isPending || updateKeyword.isPending}
                  data-testid="button-save-keyword"
                >
                  {(createKeyword.isPending || updateKeyword.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  {t("common.save")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isRTL ? "إجمالي الكلمات" : "Total Keywords", value: keywords?.length || 0, color: "text-primary" },
          { label: isRTL ? "نشطة" : "Active", value: activeCount, color: "text-chart-2" },
          { label: isRTL ? "إجمالي المطابقات" : "Total Matches", value: totalMatches.toLocaleString(), color: "text-chart-4" },
          { label: isRTL ? "نية شراء" : "Purchase Intent", value: purchaseIntentCount, color: "text-chart-3" },
        ].map((stat, index) => (
          <Card key={index} className="p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            )}
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("common.search")}
            className="ps-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-keywords"
          />
        </div>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{isRTL ? "عربي" : "Arabic"}</TableHead>
              <TableHead>{isRTL ? "إنجليزي" : "English"}</TableHead>
              <TableHead>{t("keywords.category")}</TableHead>
              <TableHead>{t("keywords.intent")}</TableHead>
              <TableHead>{t("keywords.priority")}</TableHead>
              <TableHead>{t("keywords.matches")}</TableHead>
              <TableHead>{t("posts.status")}</TableHead>
              <TableHead className="text-right">{isRTL ? "الإجراءات" : "Actions"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredKeywords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <Search className="w-12 h-12 text-muted-foreground/50" />
                    <div className="space-y-1">
                      <p className="font-medium">
                        {isRTL ? "لا توجد كلمات مفتاحية" : "No keywords yet"}
                      </p>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        {isRTL 
                          ? "أضف كلمات مفتاحية للكشف التلقائي عن نية العميل وتوجيه الردود المناسبة"
                          : "Add keywords to automatically detect customer intent and route appropriate responses"}
                      </p>
                    </div>
                    <Button onClick={openNewDialog} className="gap-2" data-testid="button-add-first-keyword">
                      <Plus className="w-4 h-4" />
                      {t("keywords.addNew")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredKeywords.map((keyword) => (
                <TableRow key={keyword.id} data-testid={`row-keyword-${keyword.id}`}>
                  <TableCell className="font-arabic" dir="rtl">{keyword.keywordAr || "-"}</TableCell>
                  <TableCell>{keyword.keywordEn || "-"}</TableCell>
                  <TableCell>
                    <Badge className={getCategoryColor(keyword.category)}>
                      <span className="flex items-center gap-1">
                        {getCategoryIcon(keyword.category)}
                        {keyword.category}
                      </span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getIntentColor(keyword.intent)}>
                      {keyword.intent}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={(keyword.priority || 1) === 1 ? "default" : "outline"}>
                      {(keyword.priority || 1) === 1 ? (isRTL ? "عالي" : "High") : 
                       (keyword.priority || 1) === 2 ? (isRTL ? "متوسط" : "Medium") : 
                       (isRTL ? "منخفض" : "Low")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">{keyword.matchCount || 0}</span>
                  </TableCell>
                  <TableCell>
                    <Switch 
                      checked={keyword.isActive ?? true}
                      onCheckedChange={() => toggleKeyword.mutate({ id: keyword.id, isActive: keyword.isActive ?? true })}
                      disabled={toggleKeyword.isPending}
                      data-testid={`switch-keyword-${keyword.id}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(keyword)} data-testid={`button-edit-keyword-${keyword.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteKeyword.mutate(keyword.id)}
                        disabled={deleteKeyword.isPending}
                        data-testid={`button-delete-keyword-${keyword.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
