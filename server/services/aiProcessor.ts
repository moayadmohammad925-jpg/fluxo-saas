import { storage } from "../storage";
import type { Reply, Keyword, WebhookEvent } from "@shared/schema";

export interface TextAnalysisResult {
  language: "en" | "ar";
  intent: "purchase" | "inquiry" | "complaint" | "feedback" | "greeting";
  keywords: string[];
  sentiment: "positive" | "neutral" | "negative";
  confidence: number;
}

export interface ReplyMatch {
  reply: Reply;
  score: number;
  matchedKeywords: string[];
}

export async function analyzeText(text: string): Promise<TextAnalysisResult> {
  const openaiKey = process.env.OPENAI_API_KEY;
  
  if (!openaiKey) {
    return fallbackAnalysis(text);
  }
  
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a text analysis assistant for a social commerce platform. Analyze the given message and return a JSON object with:
- language: "en" or "ar" (detect if Arabic or English)
- intent: one of "purchase", "inquiry", "complaint", "feedback", "greeting"
- keywords: array of key topics/products mentioned (max 5)
- sentiment: "positive", "neutral", or "negative"
- confidence: number between 0 and 100

Respond ONLY with valid JSON, no markdown or explanation.`
          },
          {
            role: "user",
            content: text
          }
        ],
        temperature: 0.3,
        max_tokens: 200,
      }),
    });
    
    const data = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message: string };
    };
    
    if (data.error) {
      console.error("OpenAI API error:", data.error.message);
      return fallbackAnalysis(text);
    }
    
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return fallbackAnalysis(text);
    }
    
    const result = JSON.parse(content) as TextAnalysisResult;
    return {
      language: result.language || detectLanguage(text),
      intent: result.intent || "inquiry",
      keywords: result.keywords || [],
      sentiment: result.sentiment || "neutral",
      confidence: result.confidence || 50,
    };
  } catch (error) {
    console.error("AI analysis failed:", error);
    return fallbackAnalysis(text);
  }
}

function fallbackAnalysis(text: string): TextAnalysisResult {
  const language = detectLanguage(text);
  const sentiment = detectSentiment(text);
  const intent = detectIntent(text);
  const keywords = extractKeywords(text);
  
  return {
    language,
    intent,
    keywords,
    sentiment,
    confidence: 40,
  };
}

function detectLanguage(text: string): "en" | "ar" {
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  const arabicMatches = (text.match(arabicPattern) || []).length;
  const totalChars = text.replace(/\s/g, "").length;
  return arabicMatches / totalChars > 0.3 ? "ar" : "en";
}

function detectSentiment(text: string): "positive" | "neutral" | "negative" {
  const lowerText = text.toLowerCase();
  const positiveWords = ["thank", "great", "love", "excellent", "شكرا", "ممتاز", "رائع"];
  const negativeWords = ["bad", "terrible", "hate", "problem", "issue", "سيء", "مشكلة"];
  
  const positiveCount = positiveWords.filter(w => lowerText.includes(w)).length;
  const negativeCount = negativeWords.filter(w => lowerText.includes(w)).length;
  
  if (positiveCount > negativeCount) return "positive";
  if (negativeCount > positiveCount) return "negative";
  return "neutral";
}

function detectIntent(text: string): TextAnalysisResult["intent"] {
  const lowerText = text.toLowerCase();
  
  if (/price|cost|how much|كم سعر|السعر|بكم/.test(lowerText)) return "purchase";
  if (/buy|order|purchase|أريد|اطلب|شراء/.test(lowerText)) return "purchase";
  if (/problem|issue|broken|لا يعمل|مشكلة|عيب/.test(lowerText)) return "complaint";
  if (/thank|شكر|ممتاز|رائع/.test(lowerText)) return "feedback";
  if (/hi|hello|مرحبا|السلام/.test(lowerText)) return "greeting";
  return "inquiry";
}

function extractKeywords(text: string): string[] {
  const words = text.toLowerCase().split(/\s+/);
  const stopWords = new Set(["the", "a", "an", "is", "are", "was", "were", "do", "does", "هل", "هذا", "هذه"]);
  return words
    .filter(w => w.length > 3 && !stopWords.has(w))
    .slice(0, 5);
}

export async function findBestReply(
  userId: string,
  analysis: TextAnalysisResult
): Promise<ReplyMatch | null> {
  const replies = await storage.getReplies(userId);
  const keywords = await storage.getKeywords(userId);
  
  if (replies.length === 0) {
    return null;
  }
  
  const scoredReplies: ReplyMatch[] = [];
  
  for (const reply of replies) {
    if (!reply.isActive) continue;
    
    let score = 0;
    const matchedKeywords: string[] = [];
    
    const replyKeywords = analysis.language === "ar" 
      ? (reply.keywordsAr || [])
      : (reply.keywordsEn || []);
    
    for (const kw of analysis.keywords) {
      if (replyKeywords.some(rk => rk.toLowerCase().includes(kw.toLowerCase()))) {
        score += 20;
        matchedKeywords.push(kw);
      }
    }
    
    if (reply.sentiment === analysis.sentiment) {
      score += 15;
    }
    
    const matchingDbKeywords = keywords.filter(k => {
      const kwText = analysis.language === "ar" ? k.keywordAr : k.keywordEn;
      return kwText && analysis.keywords.some(ak => 
        kwText.toLowerCase().includes(ak.toLowerCase())
      );
    });
    
    for (const dbKw of matchingDbKeywords) {
      if (dbKw.intent === analysis.intent) {
        score += 25;
      }
      score += (dbKw.priority || 1) * 5;
    }
    
    if (score > 0) {
      scoredReplies.push({ reply, score, matchedKeywords });
    }
  }
  
  if (scoredReplies.length === 0) {
    const defaultReply = replies.find(r => 
      r.sentiment === "neutral" || r.isActive
    );
    if (defaultReply) {
      return { reply: defaultReply, score: 1, matchedKeywords: [] };
    }
    return null;
  }
  
  scoredReplies.sort((a, b) => b.score - a.score);
  return scoredReplies[0];
}

export async function processWebhookMessage(userId: string, event: WebhookEvent): Promise<{
  success: boolean;
  analysis?: TextAnalysisResult;
  reply?: Reply;
  error?: string;
}> {
  try {
    const payload = event.payload as { message?: { text?: string } };
    const messageText = payload?.message?.text;
    
    if (!messageText) {
      return { success: false, error: "No message text found" };
    }
    
    const analysis = await analyzeText(messageText);
    
    const match = await findBestReply(userId, analysis);
    
    if (match) {
      console.log(`Matched reply ${match.reply.id} with score ${match.score}, keywords: ${match.matchedKeywords.join(', ')}`);
    }
    
    await storage.updateWebhookEvent(event.id, {
      status: "processed",
      processedAt: new Date(),
    });
    
    return {
      success: true,
      analysis,
      reply: match?.reply,
    };
  } catch (error) {
    console.error("Failed to process webhook message:", error);
    
    await storage.updateWebhookEvent(event.id, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });
    
    return { success: false, error: "Processing failed" };
  }
}

export async function sendMetaReply(
  platform: string,
  recipientId: string,
  message: string,
  pageAccessToken: string
): Promise<boolean> {
  try {
    let endpoint: string;
    let body: Record<string, unknown>;
    
    if (platform === "messenger" || platform === "facebook") {
      endpoint = "https://graph.facebook.com/v18.0/me/messages";
      body = {
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: "RESPONSE",
      };
    } else if (platform === "instagram") {
      endpoint = "https://graph.facebook.com/v18.0/me/messages";
      body = {
        recipient: { id: recipientId },
        message: { text: message },
      };
    } else {
      console.error("Unsupported platform:", platform);
      return false;
    }
    
    const response = await fetch(`${endpoint}?access_token=${pageAccessToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    
    if (!response.ok) {
      const error = await response.json();
      console.error("Failed to send Meta reply:", error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("Error sending Meta reply:", error);
    return false;
  }
}

export interface StoreAnalysisResult {
  storeCategory: string;
  storeCategoryAr: string;
  topQuestions: string[];
  topQuestionsAr: string[];
  suggestedKeywords: string[];
  suggestedKeywordsAr: string[];
  customerIntents: Array<{
    intent: string;
    percentage: number;
  }>;
  suggestedReplies: Array<{
    trigger: string;
    replyEn: string;
    replyAr: string;
  }>;
}

export async function analyzeStorePatterns(
  userId: string,
  posts: Array<{ content: string; productType?: string | null }>,
  conversations: Array<{ lastMessage?: string | null; language?: string | null }>
): Promise<StoreAnalysisResult> {
  const openaiKey = process.env.OPENAI_API_KEY;
  
  const postContents = posts.map(p => p.content).slice(0, 20).join('\n---\n');
  const customerMessages = conversations
    .filter(c => c.lastMessage)
    .map(c => c.lastMessage)
    .slice(0, 30)
    .join('\n');
  
  if (!openaiKey || (!postContents && !customerMessages)) {
    return getDefaultStoreAnalysis();
  }
  
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an AI assistant analyzing a social commerce store. Based on the store's posts and customer messages, identify:
1. Store category (e.g., "Fashion & Clothing", "Electronics", "Food & Beverages", "Beauty & Cosmetics")
2. Arabic translation of the store category
3. Top 5 customer questions/inquiries patterns
4. Arabic translations of top questions
5. Suggested keywords for auto-reply matching (max 10)
6. Arabic keywords
7. Customer intent breakdown (percentages for: purchase, inquiry, complaint, feedback)
8. 3-5 suggested auto-reply templates with triggers

Respond ONLY with valid JSON in this exact format:
{
  "storeCategory": "string",
  "storeCategoryAr": "string",
  "topQuestions": ["string"],
  "topQuestionsAr": ["string"],
  "suggestedKeywords": ["string"],
  "suggestedKeywordsAr": ["string"],
  "customerIntents": [{"intent": "string", "percentage": number}],
  "suggestedReplies": [{"trigger": "string", "replyEn": "string", "replyAr": "string"}]
}`
          },
          {
            role: "user",
            content: `Store Posts:\n${postContents || 'No posts available'}\n\nCustomer Messages:\n${customerMessages || 'No messages available'}`
          }
        ],
        temperature: 0.4,
        max_tokens: 1500,
      }),
    });
    
    const data = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message: string };
    };
    
    if (data.error) {
      console.error("OpenAI API error in store analysis:", data.error.message);
      return getDefaultStoreAnalysis();
    }
    
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return getDefaultStoreAnalysis();
    }
    
    const result = JSON.parse(content) as StoreAnalysisResult;
    return {
      storeCategory: result.storeCategory || "General Store",
      storeCategoryAr: result.storeCategoryAr || "متجر عام",
      topQuestions: result.topQuestions || [],
      topQuestionsAr: result.topQuestionsAr || [],
      suggestedKeywords: result.suggestedKeywords || [],
      suggestedKeywordsAr: result.suggestedKeywordsAr || [],
      customerIntents: result.customerIntents || [],
      suggestedReplies: result.suggestedReplies || [],
    };
  } catch (error) {
    console.error("Store analysis failed:", error);
    return getDefaultStoreAnalysis();
  }
}

function getDefaultStoreAnalysis(): StoreAnalysisResult {
  return {
    storeCategory: "General Store",
    storeCategoryAr: "متجر عام",
    topQuestions: [
      "What is the price?",
      "Is this available?",
      "How long is delivery?",
      "Do you ship internationally?",
      "What are the payment methods?"
    ],
    topQuestionsAr: [
      "كم السعر؟",
      "هل هذا متوفر؟",
      "كم مدة التوصيل؟",
      "هل تشحنون دولياً؟",
      "ما هي طرق الدفع؟"
    ],
    suggestedKeywords: ["price", "available", "delivery", "shipping", "payment", "order", "buy", "size", "color", "stock"],
    suggestedKeywordsAr: ["سعر", "متوفر", "توصيل", "شحن", "دفع", "طلب", "شراء", "مقاس", "لون", "مخزون"],
    customerIntents: [
      { intent: "inquiry", percentage: 50 },
      { intent: "purchase", percentage: 30 },
      { intent: "complaint", percentage: 10 },
      { intent: "feedback", percentage: 10 },
    ],
    suggestedReplies: [
      {
        trigger: "price",
        replyEn: "Thank you for your interest! The price for this item is shown in the post. Would you like to place an order?",
        replyAr: "شكراً لاهتمامك! السعر موضح في المنشور. هل تريد الطلب؟"
      },
      {
        trigger: "available",
        replyEn: "Yes, this item is currently available! Would you like to order?",
        replyAr: "نعم، هذا المنتج متوفر حالياً! هل تريد الطلب؟"
      },
      {
        trigger: "delivery",
        replyEn: "We offer delivery within 2-3 business days. Where would you like us to ship?",
        replyAr: "نوفر التوصيل خلال 2-3 أيام عمل. أين تريد أن نشحن؟"
      }
    ],
  };
}
