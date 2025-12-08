import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Edit, Trash2, BarChart, Loader2, MessageSquare } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Reply, InsertReply } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function RepliesPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReply, setEditingReply] = useState<Reply | null>(null);
  const [newReplyAr, setNewReplyAr] = useState("");
  const [newReplyEn, setNewReplyEn] = useState("");
  const [newKeywordsAr, setNewKeywordsAr] = useState("");
  const [newKeywordsEn, setNewKeywordsEn] = useState("");
  const [newSentiment, setNewSentiment] = useState("");

  const { data: replies, isLoading, error } = useQuery<Reply[]>({
    queryKey: ['/api/replies']
  });

  const createReply = useMutation({
    mutationFn: async (data: InsertReply) => {
      const res = await apiRequest('POST', '/api/replies', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/replies'] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم إضافة الرد" : "Reply added successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إضافة الرد" : "Failed to add reply",
        variant: "destructive",
      });
    }
  });

  const updateReply = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertReply> }) => {
      const res = await apiRequest('PATCH', `/api/replies/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/replies'] });
      setIsDialogOpen(false);
      setEditingReply(null);
      resetForm();
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم تحديث الرد" : "Reply updated successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في تحديث الرد" : "Failed to update reply",
        variant: "destructive",
      });
    }
  });

  const deleteReply = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/replies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/replies'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم حذف الرد" : "Reply deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في حذف الرد" : "Failed to delete reply",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setNewReplyAr("");
    setNewReplyEn("");
    setNewKeywordsAr("");
    setNewKeywordsEn("");
    setNewSentiment("");
    setEditingReply(null);
  };

  const openEditDialog = (reply: Reply) => {
    setEditingReply(reply);
    setNewReplyAr(reply.replyAr);
    setNewReplyEn(reply.replyEn);
    setNewKeywordsAr(reply.keywordsAr?.join(", ") || "");
    setNewKeywordsEn(reply.keywordsEn?.join(", ") || "");
    setNewSentiment(reply.sentiment || "neutral");
    setIsDialogOpen(true);
  };

  const openNewDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const getSentimentBadge = (sentiment: string | null) => {
    const colors: Record<string, string> = {
      positive: "bg-chart-2/20 text-chart-2",
      neutral: "bg-chart-4/20 text-chart-4",
      inquiry: "bg-primary/20 text-primary",
      complaint: "bg-chart-5/20 text-chart-5",
    };
    return colors[sentiment || "neutral"] || colors.neutral;
  };

  const filteredReplies = replies?.filter(reply => 
    reply.replyAr.includes(searchQuery) || 
    reply.replyEn.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSaveReply = () => {
    if (!newReplyAr || !newReplyEn) {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "يرجى ملء حقول الرد" : "Please fill reply fields",
        variant: "destructive",
      });
      return;
    }
    const replyData = {
      replyAr: newReplyAr,
      replyEn: newReplyEn,
      keywordsAr: newKeywordsAr.split(',').map(k => k.trim()).filter(Boolean),
      keywordsEn: newKeywordsEn.split(',').map(k => k.trim()).filter(Boolean),
      sentiment: newSentiment || "neutral",
      isActive: true,
    };
    if (editingReply) {
      updateReply.mutate({ id: editingReply.id, data: replyData });
    } else {
      createReply.mutate(replyData);
    }
  };

  if (error) {
    return (
      <div className="p-6 text-center text-destructive">
        {isRTL ? "خطأ في تحميل الردود" : "Error loading replies"}
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-replies-title">
            {t("replies.title")}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "إدارة قوالب الردود الآلية بالعربية والإنجليزية" : "Manage automated reply templates in Arabic and English"}
          </p>
        </div>
        
        <Button className="gap-2" onClick={openNewDialog} data-testid="button-add-reply">
          <Plus className="w-4 h-4" />
          {t("replies.addNew")}
        </Button>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsDialogOpen(open); }}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingReply ? (isRTL ? "تعديل الرد" : "Edit Reply") : t("replies.addNew")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t("replies.arabic")}</label>
                  <Textarea 
                    placeholder="اكتب الرد بالعربية..."
                    rows={3}
                    className="font-arabic"
                    dir="rtl"
                    value={newReplyAr}
                    onChange={(e) => setNewReplyAr(e.target.value)}
                    data-testid="input-reply-ar"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t("replies.english")}</label>
                  <Textarea 
                    placeholder="Write the reply in English..."
                    rows={3}
                    dir="ltr"
                    value={newReplyEn}
                    onChange={(e) => setNewReplyEn(e.target.value)}
                    data-testid="input-reply-en"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">{isRTL ? "كلمات مفتاحية عربية" : "Arabic Keywords"}</label>
                  <Input 
                    placeholder={isRTL ? "كلمة1، كلمة2، كلمة3" : "keyword1, keyword2, keyword3"}
                    value={newKeywordsAr}
                    onChange={(e) => setNewKeywordsAr(e.target.value)}
                    data-testid="input-keywords-ar"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">{isRTL ? "كلمات مفتاحية إنجليزية" : "English Keywords"}</label>
                  <Input 
                    placeholder="keyword1, keyword2, keyword3"
                    value={newKeywordsEn}
                    onChange={(e) => setNewKeywordsEn(e.target.value)}
                    data-testid="input-keywords-en"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("replies.sentiment")}</label>
                <Select value={newSentiment} onValueChange={setNewSentiment}>
                  <SelectTrigger data-testid="select-sentiment">
                    <SelectValue placeholder={isRTL ? "اختر نوع المشاعر" : "Select sentiment type"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">{t("analytics.positive")}</SelectItem>
                    <SelectItem value="neutral">{t("analytics.neutral")}</SelectItem>
                    <SelectItem value="inquiry">{isRTL ? "استفسار" : "Inquiry"}</SelectItem>
                    <SelectItem value="complaint">{isRTL ? "شكوى" : "Complaint"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { resetForm(); setIsDialogOpen(false); }}>
                  {t("common.cancel")}
                </Button>
                <Button 
                  onClick={handleSaveReply} 
                  disabled={createReply.isPending || updateReply.isPending}
                  data-testid="button-save-reply"
                >
                  {(createReply.isPending || updateReply.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  {t("common.save")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("common.search")}
            className="ps-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-replies"
          />
        </div>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[250px]">{t("replies.arabic")}</TableHead>
              <TableHead className="min-w-[250px]">{t("replies.english")}</TableHead>
              <TableHead>{t("replies.keywords")}</TableHead>
              <TableHead>{t("replies.sentiment")}</TableHead>
              <TableHead>{t("replies.usage")}</TableHead>
              <TableHead className="text-right">{isRTL ? "الإجراءات" : "Actions"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredReplies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <MessageSquare className="w-12 h-12 text-muted-foreground/50" />
                    <div className="space-y-1">
                      <p className="font-medium">
                        {isRTL ? "لا توجد ردود" : "No replies yet"}
                      </p>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        {isRTL 
                          ? "أنشئ قوالب ردود آلية بالعربية والإنجليزية لتسريع التواصل مع العملاء"
                          : "Create automated reply templates in Arabic and English to speed up customer communication"}
                      </p>
                    </div>
                    <Button onClick={openNewDialog} className="gap-2" data-testid="button-add-first-reply">
                      <Plus className="w-4 h-4" />
                      {t("replies.addNew")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredReplies.map((reply) => (
                <TableRow key={reply.id} data-testid={`row-reply-${reply.id}`}>
                  <TableCell>
                    <p className="font-arabic text-sm" dir="rtl">{reply.replyAr}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{reply.replyEn}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(isRTL ? reply.keywordsAr : reply.keywordsEn)?.slice(0, 2).map((kw, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {kw}
                        </Badge>
                      ))}
                      {((isRTL ? reply.keywordsAr : reply.keywordsEn)?.length || 0) > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{((isRTL ? reply.keywordsAr : reply.keywordsEn)?.length || 0) - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getSentimentBadge(reply.sentiment)}>
                      {reply.sentiment || "neutral"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <BarChart className="w-3 h-3" />
                      {reply.usageCount || 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(reply)} data-testid={`button-edit-reply-${reply.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteReply.mutate(reply.id)}
                        disabled={deleteReply.isPending}
                        data-testid={`button-delete-reply-${reply.id}`}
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
