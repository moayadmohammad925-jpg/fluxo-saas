import { storage } from "../server/storage";

async function seedData() {
  console.log("Starting seed data insertion...");

  // Seed Posts
  const posts = [
    {
      platform: "facebook",
      content: "Check out our latest summer collection! Fresh styles for the season.",
      status: "active",
      commentsCount: 45,
      likesCount: 230,
      reachCount: 1500,
    },
    {
      platform: "instagram",
      content: "New arrivals are here! Shop now and get 20% off your first order.",
      status: "active",
      commentsCount: 120,
      likesCount: 890,
      reachCount: 5000,
    },
    {
      platform: "facebook",
      content: "Customer appreciation week! Special discounts for our loyal followers.",
      status: "active",
      commentsCount: 67,
      likesCount: 345,
      reachCount: 2200,
    },
  ];

  for (const post of posts) {
    await storage.createPost(post);
    console.log(`Created post: ${post.content.substring(0, 30)}...`);
  }

  // Seed Replies (Bilingual)
  const replies = [
    {
      replyEn: "Thank you for your interest! Our team will get back to you shortly with more details.",
      replyAr: "شكراً لاهتمامك! سيتواصل معك فريقنا قريباً مع مزيد من التفاصيل.",
      keywordsEn: ["info", "details", "more"],
      keywordsAr: ["معلومات", "تفاصيل", "المزيد"],
      productTypeEn: "General",
      productTypeAr: "عام",
      sentiment: "neutral",
      isActive: true,
    },
    {
      replyEn: "Great choice! This item is priced at $49.99 with free shipping on orders over $50.",
      replyAr: "اختيار رائع! سعر هذا المنتج 49.99$ مع شحن مجاني للطلبات فوق 50$.",
      keywordsEn: ["price", "cost", "how much"],
      keywordsAr: ["سعر", "كم", "بكم"],
      productTypeEn: "Pricing",
      productTypeAr: "التسعير",
      sentiment: "positive",
      isActive: true,
    },
    {
      replyEn: "We're sorry to hear that. Please DM us your order number and we'll resolve this immediately.",
      replyAr: "نأسف لسماع ذلك. الرجاء إرسال رقم طلبك وسنحل المشكلة فوراً.",
      keywordsEn: ["problem", "issue", "broken", "damaged"],
      keywordsAr: ["مشكلة", "عيب", "تالف", "مكسور"],
      productTypeEn: "Support",
      productTypeAr: "الدعم",
      sentiment: "complaint",
      isActive: true,
    },
    {
      replyEn: "Yes, we ship internationally! Delivery takes 7-14 business days depending on location.",
      replyAr: "نعم، نشحن دولياً! التوصيل يستغرق 7-14 يوم عمل حسب الموقع.",
      keywordsEn: ["shipping", "delivery", "ship", "international"],
      keywordsAr: ["شحن", "توصيل", "دولي", "الشحن"],
      productTypeEn: "Shipping",
      productTypeAr: "الشحن",
      sentiment: "neutral",
      isActive: true,
    },
    {
      replyEn: "Hello! Welcome to our store. How can we help you today?",
      replyAr: "مرحباً! أهلاً بك في متجرنا. كيف يمكننا مساعدتك اليوم؟",
      keywordsEn: ["hi", "hello", "hey"],
      keywordsAr: ["مرحبا", "السلام", "أهلا"],
      productTypeEn: "Greeting",
      productTypeAr: "ترحيب",
      sentiment: "positive",
      isActive: true,
    },
  ];

  for (const reply of replies) {
    await storage.createReply(reply);
    console.log(`Created reply: ${reply.replyEn.substring(0, 30)}...`);
  }

  // Seed Keywords
  const keywords = [
    { keywordEn: "price", keywordAr: "سعر", category: "pricing", intent: "purchase", priority: 5 },
    { keywordEn: "shipping", keywordAr: "شحن", category: "shipping", intent: "inquiry", priority: 4 },
    { keywordEn: "problem", keywordAr: "مشكلة", category: "support", intent: "complaint", priority: 5 },
    { keywordEn: "order", keywordAr: "طلب", category: "product", intent: "purchase", priority: 4 },
    { keywordEn: "available", keywordAr: "متاح", category: "product", intent: "inquiry", priority: 3 },
    { keywordEn: "discount", keywordAr: "خصم", category: "pricing", intent: "purchase", priority: 4 },
    { keywordEn: "return", keywordAr: "إرجاع", category: "support", intent: "complaint", priority: 5 },
    { keywordEn: "size", keywordAr: "مقاس", category: "product", intent: "inquiry", priority: 3 },
  ];

  for (const keyword of keywords) {
    await storage.createKeyword({ ...keyword, isActive: true });
    console.log(`Created keyword: ${keyword.keywordEn}`);
  }

  // Seed Conversations
  const conversations = [
    {
      platform: "messenger",
      customerName: "Ahmed Hassan",
      lastMessage: "What's the price for the blue jacket?",
      status: "open",
      sentiment: "neutral",
      language: "en",
      unreadCount: 1,
      isAiHandled: false,
    },
    {
      platform: "instagram",
      customerName: "Sara Mohammed",
      lastMessage: "شكراً على الخدمة الممتازة!",
      status: "resolved",
      sentiment: "positive",
      language: "ar",
      unreadCount: 0,
      isAiHandled: true,
    },
    {
      platform: "facebook",
      customerName: "John Smith",
      lastMessage: "Do you ship to Canada?",
      status: "pending",
      sentiment: "neutral",
      language: "en",
      unreadCount: 2,
      isAiHandled: false,
    },
  ];

  for (const conv of conversations) {
    await storage.createConversation(conv);
    console.log(`Created conversation with: ${conv.customerName}`);
  }

  // Seed Sales Reps
  const salesReps = [
    { name: "Omar Khalil", email: "omar@fluxo.com", role: "manager", isActive: true },
    { name: "Fatima Ali", email: "fatima@fluxo.com", role: "sales_rep", isActive: true },
    { name: "David Chen", email: "david@fluxo.com", role: "sales_rep", isActive: true },
  ];

  const createdReps: string[] = [];
  for (const rep of salesReps) {
    const created = await storage.createSalesRep(rep);
    createdReps.push(created.id);
    console.log(`Created sales rep: ${rep.name}`);
  }

  // Seed Pipeline Stages
  const stages = [
    { name: "Lead", order: 1, defaultProbability: 10, color: "#6366f1" },
    { name: "Qualified", order: 2, defaultProbability: 25, color: "#8b5cf6" },
    { name: "Proposal", order: 3, defaultProbability: 50, color: "#a855f7" },
    { name: "Negotiation", order: 4, defaultProbability: 75, color: "#d946ef" },
    { name: "Closed Won", order: 5, defaultProbability: 100, color: "#22c55e" },
    { name: "Closed Lost", order: 6, defaultProbability: 0, color: "#ef4444" },
  ];

  for (const stage of stages) {
    await storage.createPipelineStage(stage);
    console.log(`Created pipeline stage: ${stage.name}`);
  }

  // Seed Opportunities
  const opportunities = [
    {
      companyName: "TechCorp Solutions",
      contactName: "Michael Brown",
      contactEmail: "michael@techcorp.com",
      dealValue: 25000,
      stage: "qualified",
      probability: 25,
      salesRepId: createdReps[0],
      source: "website",
    },
    {
      companyName: "Global Retail Inc",
      contactName: "Lisa Wang",
      contactEmail: "lisa@globalretail.com",
      dealValue: 75000,
      stage: "proposal",
      probability: 50,
      salesRepId: createdReps[1],
      source: "referral",
    },
    {
      companyName: "StartupXYZ",
      contactName: "Alex Johnson",
      contactEmail: "alex@startupxyz.com",
      dealValue: 15000,
      stage: "negotiation",
      probability: 75,
      salesRepId: createdReps[2],
      source: "social_media",
    },
  ];

  for (const opp of opportunities) {
    await storage.createOpportunity(opp);
    console.log(`Created opportunity: ${opp.companyName}`);
  }

  console.log("\nSeed data insertion complete!");
  console.log("Summary:");
  console.log(`  - ${posts.length} posts`);
  console.log(`  - ${replies.length} replies`);
  console.log(`  - ${keywords.length} keywords`);
  console.log(`  - ${conversations.length} conversations`);
  console.log(`  - ${salesReps.length} sales reps`);
  console.log(`  - ${stages.length} pipeline stages`);
  console.log(`  - ${opportunities.length} opportunities`);
}

seedData().catch(console.error);
