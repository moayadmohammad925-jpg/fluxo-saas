import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Social Media Posts
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(), // facebook, instagram, messenger
  content: text("content").notNull(),
  mediaUrl: text("media_url"),
  status: text("status").notNull().default("active"), // active, paused, archived
  commentsCount: integer("comments_count").default(0),
  likesCount: integer("likes_count").default(0),
  reachCount: integer("reach_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPostSchema = createInsertSchema(posts).omit({ id: true, createdAt: true });
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Reply Bank (Bilingual)
export const replies = pgTable("replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  replyAr: text("reply_ar").notNull(),
  replyEn: text("reply_en").notNull(),
  keywordsAr: text("keywords_ar").array().default(sql`'{}'::text[]`),
  keywordsEn: text("keywords_en").array().default(sql`'{}'::text[]`),
  productTypeAr: text("product_type_ar"),
  productTypeEn: text("product_type_en"),
  sentiment: text("sentiment"), // positive, neutral, inquiry, complaint
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReplySchema = createInsertSchema(replies).omit({ id: true, createdAt: true, usageCount: true });
export type InsertReply = z.infer<typeof insertReplySchema>;
export type Reply = typeof replies.$inferSelect;

// Keywords for detection
export const keywords = pgTable("keywords", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keywordAr: text("keyword_ar"),
  keywordEn: text("keyword_en"),
  category: text("category").notNull(), // product, pricing, shipping, support, complaint
  intent: text("intent").notNull(), // purchase, inquiry, complaint, feedback
  priority: integer("priority").default(1),
  isActive: boolean("is_active").default(true),
  matchCount: integer("match_count").default(0),
});

export const insertKeywordSchema = createInsertSchema(keywords).omit({ id: true, matchCount: true });
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type Keyword = typeof keywords.$inferSelect;

// Conversations/Inbox
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(),
  customerName: text("customer_name").notNull(),
  customerAvatar: text("customer_avatar"),
  lastMessage: text("last_message"),
  lastMessageTime: timestamp("last_message_time").defaultNow(),
  status: text("status").default("open"), // open, resolved, pending
  sentiment: text("sentiment"), // positive, neutral, negative
  language: text("language").default("en"), // en, ar
  unreadCount: integer("unread_count").default(0),
  isAiHandled: boolean("is_ai_handled").default(false),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true });
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Messages within conversations
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull(),
  content: text("content").notNull(),
  isFromCustomer: boolean("is_from_customer").default(true),
  isAiGenerated: boolean("is_ai_generated").default(false),
  sentiment: text("sentiment"),
  detectedLanguage: text("detected_language"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Analytics data
export const analyticsSchema = z.object({
  totalConversations: z.number(),
  aiHandledPercentage: z.number(),
  averageResponseTime: z.number(),
  sentimentBreakdown: z.object({
    positive: z.number(),
    neutral: z.number(),
    negative: z.number(),
  }),
  platformBreakdown: z.object({
    facebook: z.number(),
    instagram: z.number(),
    messenger: z.number(),
  }),
  topKeywords: z.array(z.object({
    keyword: z.string(),
    count: z.number(),
  })),
  dailyStats: z.array(z.object({
    date: z.string(),
    conversations: z.number(),
    aiReplies: z.number(),
    manualReplies: z.number(),
  })),
});

export type Analytics = z.infer<typeof analyticsSchema>;

// Settings
export const settingsSchema = z.object({
  aiEnabled: z.boolean(),
  autoReplyDelay: z.number(),
  defaultLanguage: z.enum(["en", "ar"]),
  notificationsEnabled: z.boolean(),
  workingHours: z.object({
    enabled: z.boolean(),
    start: z.string(),
    end: z.string(),
  }),
  connectedPlatforms: z.object({
    facebook: z.boolean(),
    instagram: z.boolean(),
    messenger: z.boolean(),
  }),
});

export type Settings = z.infer<typeof settingsSchema>;
