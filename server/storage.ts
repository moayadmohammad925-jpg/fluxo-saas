import {
  type User,
  type InsertUser,
  type Post,
  type InsertPost,
  type Reply,
  type InsertReply,
  type Keyword,
  type InsertKeyword,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type Analytics,
  type Settings,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getPosts(): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  getReplies(): Promise<Reply[]>;
  getReply(id: string): Promise<Reply | undefined>;
  createReply(reply: InsertReply): Promise<Reply>;
  updateReply(id: string, reply: Partial<InsertReply>): Promise<Reply | undefined>;
  deleteReply(id: string): Promise<boolean>;

  getKeywords(): Promise<Keyword[]>;
  getKeyword(id: string): Promise<Keyword | undefined>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(id: string, keyword: Partial<InsertKeyword>): Promise<Keyword | undefined>;
  deleteKeyword(id: string): Promise<boolean>;

  getConversations(): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, conversation: Partial<InsertConversation>): Promise<Conversation | undefined>;

  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  getAnalytics(): Promise<Analytics>;
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<Settings>): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private replies: Map<string, Reply>;
  private keywords: Map<string, Keyword>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private settings: Settings;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.replies = new Map();
    this.keywords = new Map();
    this.conversations = new Map();
    this.messages = new Map();

    this.settings = {
      aiEnabled: true,
      autoReplyDelay: 2,
      defaultLanguage: "en",
      notificationsEnabled: true,
      workingHours: {
        enabled: false,
        start: "09:00",
        end: "18:00",
      },
      connectedPlatforms: {
        facebook: true,
        instagram: true,
        messenger: true,
      },
    };

    this.seedData();
  }

  private seedData() {
    const posts: InsertPost[] = [
      {
        platform: "facebook",
        content: "Check out our new summer collection! Fresh styles at amazing prices.",
        status: "active",
        commentsCount: 45,
        likesCount: 234,
        reachCount: 1250,
      },
      {
        platform: "instagram",
        content: "Limited time offer: 20% off all items this weekend only!",
        status: "active",
        commentsCount: 89,
        likesCount: 567,
        reachCount: 3400,
      },
      {
        platform: "facebook",
        content: "New arrivals are here! Shop the latest trends today.",
        status: "paused",
        commentsCount: 23,
        likesCount: 156,
        reachCount: 890,
      },
    ];

    posts.forEach((post) => {
      const id = randomUUID();
      this.posts.set(id, { ...post, id, createdAt: new Date() });
    });

    const replies: InsertReply[] = [
      {
        replyAr: "مرحباً! سعر المنتج 150 ريال مع التوصيل المجاني.",
        replyEn: "Hi! The price is 150 SAR with free shipping.",
        keywordsAr: ["سعر", "كم", "ثمن"],
        keywordsEn: ["price", "cost", "how much"],
        productTypeAr: "عام",
        productTypeEn: "General",
        sentiment: "inquiry",
        isActive: true,
      },
      {
        replyAr: "نعم، التوصيل متوفر لجميع مناطق المملكة خلال 3-5 أيام عمل.",
        replyEn: "Yes, delivery is available to all regions within 3-5 business days.",
        keywordsAr: ["توصيل", "شحن", "delivery"],
        keywordsEn: ["delivery", "shipping", "ship"],
        productTypeAr: "توصيل",
        productTypeEn: "Shipping",
        sentiment: "inquiry",
        isActive: true,
      },
      {
        replyAr: "نعم، جميع منتجاتنا تأتي مع ضمان لمدة سنة كاملة.",
        replyEn: "Yes, all our products come with a full one-year warranty.",
        keywordsAr: ["ضمان", "warranty"],
        keywordsEn: ["warranty", "guarantee"],
        productTypeAr: "ضمان",
        productTypeEn: "Warranty",
        sentiment: "inquiry",
        isActive: true,
      },
      {
        replyAr: "متوفر باللون الأسود والأبيض والأزرق. أي لون تفضل؟",
        replyEn: "Available in Black, White, and Navy Blue. Which color interests you?",
        keywordsAr: ["لون", "ألوان", "متوفر"],
        keywordsEn: ["color", "colors", "available"],
        productTypeAr: "منتج",
        productTypeEn: "Product",
        sentiment: "inquiry",
        isActive: true,
      },
    ];

    replies.forEach((reply) => {
      const id = randomUUID();
      this.replies.set(id, { ...reply, id, usageCount: Math.floor(Math.random() * 100), createdAt: new Date() });
    });

    const keywords: InsertKeyword[] = [
      { keywordAr: "سعر", keywordEn: "price", category: "pricing", intent: "purchase", priority: 1, isActive: true },
      { keywordAr: "كم", keywordEn: "how much", category: "pricing", intent: "purchase", priority: 1, isActive: true },
      { keywordAr: "توصيل", keywordEn: "delivery", category: "shipping", intent: "inquiry", priority: 2, isActive: true },
      { keywordAr: "شحن", keywordEn: "shipping", category: "shipping", intent: "inquiry", priority: 2, isActive: true },
      { keywordAr: "ضمان", keywordEn: "warranty", category: "support", intent: "inquiry", priority: 2, isActive: true },
      { keywordAr: "مشكلة", keywordEn: "problem", category: "support", intent: "complaint", priority: 3, isActive: true },
      { keywordAr: "متوفر", keywordEn: "available", category: "product", intent: "inquiry", priority: 1, isActive: true },
      { keywordAr: "خصم", keywordEn: "discount", category: "pricing", intent: "purchase", priority: 1, isActive: true },
    ];

    keywords.forEach((kw) => {
      const id = randomUUID();
      this.keywords.set(id, { ...kw, id, matchCount: Math.floor(Math.random() * 200) });
    });

    const conversations: InsertConversation[] = [
      {
        platform: "facebook",
        customerName: "Ahmed Mohamed",
        lastMessage: "كم سعر المنتج؟",
        lastMessageTime: new Date(),
        status: "open",
        sentiment: "positive",
        language: "ar",
        unreadCount: 1,
        isAiHandled: false,
      },
      {
        platform: "instagram",
        customerName: "Sarah Johnson",
        lastMessage: "Do you ship internationally?",
        lastMessageTime: new Date(Date.now() - 300000),
        status: "open",
        sentiment: "neutral",
        language: "en",
        unreadCount: 0,
        isAiHandled: true,
      },
      {
        platform: "messenger",
        customerName: "محمد علي",
        lastMessage: "هل يوجد ضمان؟",
        lastMessageTime: new Date(Date.now() - 720000),
        status: "resolved",
        sentiment: "positive",
        language: "ar",
        unreadCount: 0,
        isAiHandled: true,
      },
      {
        platform: "facebook",
        customerName: "John Smith",
        lastMessage: "Product not as described",
        lastMessageTime: new Date(Date.now() - 1500000),
        status: "pending",
        sentiment: "negative",
        language: "en",
        unreadCount: 2,
        isAiHandled: false,
      },
    ];

    conversations.forEach((conv) => {
      const id = randomUUID();
      this.conversations.set(id, { ...conv, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getPosts(): Promise<Post[]> {
    return Array.from(this.posts.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async createPost(post: InsertPost): Promise<Post> {
    const id = randomUUID();
    const newPost: Post = { ...post, id, createdAt: new Date() };
    this.posts.set(id, newPost);
    return newPost;
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined> {
    const existing = this.posts.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...post };
    this.posts.set(id, updated);
    return updated;
  }

  async deletePost(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }

  async getReplies(): Promise<Reply[]> {
    return Array.from(this.replies.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getReply(id: string): Promise<Reply | undefined> {
    return this.replies.get(id);
  }

  async createReply(reply: InsertReply): Promise<Reply> {
    const id = randomUUID();
    const newReply: Reply = { ...reply, id, usageCount: 0, createdAt: new Date() };
    this.replies.set(id, newReply);
    return newReply;
  }

  async updateReply(id: string, reply: Partial<InsertReply>): Promise<Reply | undefined> {
    const existing = this.replies.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...reply };
    this.replies.set(id, updated);
    return updated;
  }

  async deleteReply(id: string): Promise<boolean> {
    return this.replies.delete(id);
  }

  async getKeywords(): Promise<Keyword[]> {
    return Array.from(this.keywords.values()).sort((a, b) => a.priority! - b.priority!);
  }

  async getKeyword(id: string): Promise<Keyword | undefined> {
    return this.keywords.get(id);
  }

  async createKeyword(keyword: InsertKeyword): Promise<Keyword> {
    const id = randomUUID();
    const newKeyword: Keyword = { ...keyword, id, matchCount: 0 };
    this.keywords.set(id, newKeyword);
    return newKeyword;
  }

  async updateKeyword(id: string, keyword: Partial<InsertKeyword>): Promise<Keyword | undefined> {
    const existing = this.keywords.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...keyword };
    this.keywords.set(id, updated);
    return updated;
  }

  async deleteKeyword(id: string): Promise<boolean> {
    return this.keywords.delete(id);
  }

  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => new Date(b.lastMessageTime!).getTime() - new Date(a.lastMessageTime!).getTime()
    );
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const newConversation: Conversation = { ...conversation, id };
    this.conversations.set(id, newConversation);
    return newConversation;
  }

  async updateConversation(id: string, conversation: Partial<InsertConversation>): Promise<Conversation | undefined> {
    const existing = this.conversations.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...conversation };
    this.conversations.set(id, updated);
    return updated;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const newMessage: Message = { ...message, id, createdAt: new Date() };
    this.messages.set(id, newMessage);

    const conversation = this.conversations.get(message.conversationId);
    if (conversation) {
      conversation.lastMessage = message.content;
      conversation.lastMessageTime = new Date();
      this.conversations.set(message.conversationId, conversation);
    }

    return newMessage;
  }

  async getAnalytics(): Promise<Analytics> {
    const conversations = await this.getConversations();
    const aiHandled = conversations.filter((c) => c.isAiHandled).length;

    return {
      totalConversations: conversations.length,
      aiHandledPercentage: conversations.length > 0 ? Math.round((aiHandled / conversations.length) * 100) : 0,
      averageResponseTime: 2.3,
      sentimentBreakdown: {
        positive: 65,
        neutral: 25,
        negative: 10,
      },
      platformBreakdown: {
        facebook: 245,
        instagram: 189,
        messenger: 108,
      },
      topKeywords: [
        { keyword: "price", count: 342 },
        { keyword: "delivery", count: 256 },
        { keyword: "available", count: 198 },
        { keyword: "warranty", count: 145 },
        { keyword: "discount", count: 132 },
      ],
      dailyStats: [
        { date: "Mon", conversations: 45, aiReplies: 40, manualReplies: 5 },
        { date: "Tue", conversations: 52, aiReplies: 48, manualReplies: 4 },
        { date: "Wed", conversations: 38, aiReplies: 35, manualReplies: 3 },
        { date: "Thu", conversations: 65, aiReplies: 60, manualReplies: 5 },
        { date: "Fri", conversations: 72, aiReplies: 68, manualReplies: 4 },
        { date: "Sat", conversations: 55, aiReplies: 50, manualReplies: 5 },
        { date: "Sun", conversations: 48, aiReplies: 44, manualReplies: 4 },
      ],
    };
  }

  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(settings: Partial<Settings>): Promise<Settings> {
    this.settings = { ...this.settings, ...settings };
    return this.settings;
  }
}

export const storage = new MemStorage();
