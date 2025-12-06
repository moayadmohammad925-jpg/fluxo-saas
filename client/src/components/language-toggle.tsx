import { useLanguage } from "@/lib/language-context";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLanguage(language === "en" ? "ar" : "en")}
      className="gap-2"
      data-testid="button-language-toggle"
    >
      <Globe className="h-4 w-4" />
      <span className="font-medium">
        {language === "en" ? "العربية" : "English"}
      </span>
    </Button>
  );
}

export function LanguagePill() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-background/80 backdrop-blur-sm rounded-full p-1 border border-border/50">
      <button
        onClick={() => setLanguage("en")}
        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
          language === "en"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
        data-testid="button-language-en"
      >
        English
      </button>
      <button
        onClick={() => setLanguage("ar")}
        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all font-arabic ${
          language === "ar"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
        data-testid="button-language-ar"
      >
        العربية
      </button>
    </div>
  );
}
