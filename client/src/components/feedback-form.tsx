import { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Star, Loader2, CheckCircle } from "lucide-react";
import type { Testimonial } from "@shared/schema";

const feedbackSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  companyName: z.string().optional(),
  textEn: z.string().min(10, "Feedback must be at least 10 characters"),
  textAr: z.string().optional(),
  rating: z.number().min(1).max(5),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

export function FeedbackForm() {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);

  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      name: "",
      companyName: "",
      textEn: "",
      textAr: "",
      rating: 5,
    },
  });

  const { data: myTestimonials = [] } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials/my"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: FeedbackFormData) => {
      return apiRequest("/api/testimonials", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/testimonials/my"] });
      form.reset();
      setRating(5);
      toast({
        title: isRTL ? "شكراً لك!" : "Thank you!",
        description: isRTL 
          ? "تم إرسال تقييمك وسيتم مراجعته من قبل فريقنا." 
          : "Your feedback has been submitted and will be reviewed by our team.",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "حدث خطأ في إرسال التقييم" : "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FeedbackFormData) => {
    data.rating = rating;
    submitMutation.mutate(data);
  };

  const pendingTestimonials = myTestimonials.filter(t => t.status === "pending");
  const approvedTestimonials = myTestimonials.filter(t => t.status === "approved");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle data-testid="text-feedback-title">
            {isRTL ? "شاركنا رأيك" : "Share Your Feedback"}
          </CardTitle>
          <CardDescription>
            {isRTL 
              ? "نحب أن نسمع عن تجربتك مع FLUXO" 
              : "We'd love to hear about your experience with FLUXO"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "الاسم" : "Name"}</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder={isRTL ? "اسمك الكامل" : "Your name"} 
                        data-testid="input-feedback-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "اسم الشركة (اختياري)" : "Company Name (optional)"}</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder={isRTL ? "اسم شركتك" : "Your company"} 
                        data-testid="input-feedback-company"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium">{isRTL ? "التقييم" : "Rating"}</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="p-1"
                      data-testid={`button-rating-${star}`}
                    >
                      <Star 
                        className={`w-6 h-6 transition-colors ${
                          star <= (hoveredRating || rating) 
                            ? "fill-chart-4 text-chart-4" 
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <FormField
                control={form.control}
                name="textEn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "الرأي (بالإنجليزية)" : "Feedback (English)"}</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder={isRTL ? "اكتب رأيك بالإنجليزية..." : "Write your feedback in English..."} 
                        rows={4}
                        data-testid="input-feedback-content-en"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="textAr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isRTL ? "الرأي (بالعربية) - اختياري" : "Feedback (Arabic) - optional"}</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder={isRTL ? "اكتب رأيك بالعربية..." : "Write your feedback in Arabic..."} 
                        rows={4}
                        className="font-arabic"
                        dir="rtl"
                        data-testid="input-feedback-content-ar"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                disabled={submitMutation.isPending}
                className="w-full"
                data-testid="button-submit-feedback"
              >
                {submitMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {isRTL ? "إرسال التقييم" : "Submit Feedback"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {myTestimonials.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{isRTL ? "تقييماتي" : "My Testimonials"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {myTestimonials.map((testimonial) => (
              <div 
                key={testimonial.id} 
                className="p-4 rounded-lg border space-y-2"
                data-testid={`card-testimonial-${testimonial.id}`}
              >
                <div className="flex items-center gap-2 justify-between flex-wrap">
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
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    testimonial.status === "approved" 
                      ? "bg-chart-2/20 text-chart-2" 
                      : testimonial.status === "rejected"
                      ? "bg-destructive/20 text-destructive"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {testimonial.status === "approved" 
                      ? (isRTL ? "تمت الموافقة" : "Approved")
                      : testimonial.status === "rejected"
                      ? (isRTL ? "مرفوض" : "Rejected")
                      : (isRTL ? "قيد المراجعة" : "Pending")
                    }
                  </span>
                </div>
                <p className="text-sm">{isRTL ? (testimonial.textAr || testimonial.textEn) : testimonial.textEn}</p>
                {testimonial.status === "approved" && (
                  <div className="flex items-center gap-1 text-xs text-chart-2">
                    <CheckCircle className="w-3 h-3" />
                    {isRTL ? "يظهر على الصفحة الرئيسية" : "Displayed on landing page"}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
