import { useLanguage } from "@/lib/language-context";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, Quote } from "lucide-react";
import type { Testimonial } from "@shared/schema";

export function TestimonialsSection() {
  const { isRTL } = useLanguage();

  const { data: testimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials/approved"],
  });

  if (isLoading || testimonials.length === 0) {
    return null;
  }

  return (
    <section id="testimonials" className="py-24 bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            {isRTL ? "آراء العملاء" : "Testimonials"}
          </Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            {isRTL ? "ماذا يقول عملاؤنا" : "What Our Customers Say"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {isRTL 
              ? "اكتشف كيف ساعد FLUXO الآلاف من أصحاب الأعمال على تنمية مبيعاتهم" 
              : "Discover how FLUXO has helped thousands of business owners grow their sales"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.slice(0, 6).map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="p-6 relative"
              data-testid={`card-testimonial-${testimonial.id}`}
            >
              <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/10" />
              
              <div className="flex gap-0.5 mb-4">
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

              <p className={`text-muted-foreground mb-6 ${isRTL ? "font-arabic" : ""}`}>
                "{isRTL ? (testimonial.textAr || testimonial.textEn) : testimonial.textEn}"
              </p>

              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {testimonial.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{testimonial.name}</p>
                  {testimonial.companyName && (
                    <p className="text-xs text-muted-foreground">{testimonial.companyName}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
