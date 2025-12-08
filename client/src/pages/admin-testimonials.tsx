import { useLanguage } from "@/lib/language-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Star, CheckCircle, XCircle, Clock, Loader2, MessageSquare } from "lucide-react";
import type { Testimonial } from "@shared/schema";
import { FeedbackForm } from "@/components/feedback-form";

export default function AdminTestimonials() {
  const { isRTL } = useLanguage();
  const { toast } = useToast();

  const { data: testimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/testimonials/${id}/approve`, {
        method: "PATCH",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials/approved"] });
      toast({
        title: isRTL ? "تمت الموافقة" : "Approved",
        description: isRTL ? "تمت الموافقة على التقييم بنجاح" : "Testimonial approved successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في الموافقة على التقييم" : "Failed to approve testimonial",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/testimonials/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ adminNotes: "Rejected by admin" }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials"] });
      toast({
        title: isRTL ? "تم الرفض" : "Rejected",
        description: isRTL ? "تم رفض التقييم" : "Testimonial rejected",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في رفض التقييم" : "Failed to reject testimonial",
        variant: "destructive",
      });
    },
  });

  const pendingTestimonials = testimonials.filter(t => t.status === "pending");
  const approvedTestimonials = testimonials.filter(t => t.status === "approved");
  const rejectedTestimonials = testimonials.filter(t => t.status === "rejected");

  const TestimonialCard = ({ testimonial, showActions = false }: { testimonial: Testimonial; showActions?: boolean }) => (
    <Card key={testimonial.id} className="p-4" data-testid={`card-admin-testimonial-${testimonial.id}`}>
      <div className="flex items-start gap-4">
        <Avatar className="w-10 h-10 shrink-0">
          <AvatarFallback className="bg-primary/10 text-primary text-sm">
            {testimonial.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2 justify-between flex-wrap">
            <div>
              <p className="font-medium">{testimonial.name}</p>
              {testimonial.companyName && (
                <p className="text-xs text-muted-foreground">{testimonial.companyName}</p>
              )}
            </div>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star}
                  className={`w-4 h-4 ${
                    star <= testimonial.rating 
                      ? "fill-chart-4 text-chart-4" 
                      : "text-muted-foreground"
                  }`}
                />
              ))}
            </div>
          </div>

          {testimonial.textEn && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">English:</p>
              <p className="text-sm">{testimonial.textEn}</p>
            </div>
          )}

          {testimonial.textAr && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Arabic:</p>
              <p className="text-sm font-arabic" dir="rtl">{testimonial.textAr}</p>
            </div>
          )}

          <div className="flex items-center gap-2 justify-between flex-wrap pt-2">
            <span className="text-xs text-muted-foreground">
              {testimonial.createdAt && new Date(testimonial.createdAt).toLocaleDateString()}
            </span>

            {showActions && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => approveMutation.mutate(testimonial.id)}
                  disabled={approveMutation.isPending}
                  data-testid={`button-approve-${testimonial.id}`}
                >
                  {approveMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-chart-2" />
                  )}
                  <span className="ml-1">{isRTL ? "موافقة" : "Approve"}</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => rejectMutation.mutate(testimonial.id)}
                  disabled={rejectMutation.isPending}
                  data-testid={`button-reject-${testimonial.id}`}
                >
                  {rejectMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive" />
                  )}
                  <span className="ml-1">{isRTL ? "رفض" : "Reject"}</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            {isRTL ? "إدارة التقييمات" : "Testimonials Management"}
          </h1>
          <p className="text-muted-foreground">
            {isRTL ? "قم بمراجعة والموافقة على تقييمات العملاء" : "Review and approve customer testimonials"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center gap-4 justify-between pb-2">
            <CardTitle className="text-sm font-medium">{isRTL ? "قيد المراجعة" : "Pending"}</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-count">{pendingTestimonials.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-4 justify-between pb-2">
            <CardTitle className="text-sm font-medium">{isRTL ? "تمت الموافقة" : "Approved"}</CardTitle>
            <CheckCircle className="w-4 h-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-approved-count">{approvedTestimonials.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-4 justify-between pb-2">
            <CardTitle className="text-sm font-medium">{isRTL ? "مرفوض" : "Rejected"}</CardTitle>
            <XCircle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-rejected-count">{rejectedTestimonials.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs defaultValue="pending">
            <TabsList>
              <TabsTrigger value="pending" data-testid="tab-pending">
                {isRTL ? "قيد المراجعة" : "Pending"}
                {pendingTestimonials.length > 0 && (
                  <Badge variant="secondary" className="ml-2">{pendingTestimonials.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="approved" data-testid="tab-approved">
                {isRTL ? "تمت الموافقة" : "Approved"}
              </TabsTrigger>
              <TabsTrigger value="rejected" data-testid="tab-rejected">
                {isRTL ? "مرفوض" : "Rejected"}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4 mt-4">
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : pendingTestimonials.length === 0 ? (
                <Card className="p-8 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {isRTL ? "لا توجد تقييمات قيد المراجعة" : "No pending testimonials"}
                  </p>
                </Card>
              ) : (
                pendingTestimonials.map((testimonial) => (
                  <TestimonialCard key={testimonial.id} testimonial={testimonial} showActions={true} />
                ))
              )}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4 mt-4">
              {approvedTestimonials.length === 0 ? (
                <Card className="p-8 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {isRTL ? "لا توجد تقييمات موافق عليها" : "No approved testimonials"}
                  </p>
                </Card>
              ) : (
                approvedTestimonials.map((testimonial) => (
                  <TestimonialCard key={testimonial.id} testimonial={testimonial} />
                ))
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4 mt-4">
              {rejectedTestimonials.length === 0 ? (
                <Card className="p-8 text-center">
                  <XCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {isRTL ? "لا توجد تقييمات مرفوضة" : "No rejected testimonials"}
                  </p>
                </Card>
              ) : (
                rejectedTestimonials.map((testimonial) => (
                  <TestimonialCard key={testimonial.id} testimonial={testimonial} />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div>
          <FeedbackForm />
        </div>
      </div>
    </div>
  );
}
