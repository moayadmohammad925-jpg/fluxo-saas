import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, decimal, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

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

// Sales Representatives
export const salesReps = pgTable("sales_reps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  avatar: text("avatar"),
  role: text("role").default("sales_rep"), // sales_rep, manager, admin
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSalesRepSchema = createInsertSchema(salesReps).omit({ id: true, createdAt: true });
export type InsertSalesRep = z.infer<typeof insertSalesRepSchema>;
export type SalesRep = typeof salesReps.$inferSelect;

// Sales Opportunities (Deals)
export const opportunities = pgTable("opportunities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  dealValue: integer("deal_value").notNull(), // in cents
  stage: text("stage").notNull().default("lead"), // lead, qualified, proposal, negotiation, closed_won, closed_lost
  probability: integer("probability").default(10), // 0-100
  closeDate: date("close_date"),
  notes: text("notes"),
  salesRepId: varchar("sales_rep_id"),
  source: text("source"), // website, referral, cold_call, social_media
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const insertOpportunitySchema = createInsertSchema(opportunities).omit({ id: true, createdAt: true, updatedAt: true, closedAt: true });
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;
export type Opportunity = typeof opportunities.$inferSelect;

// Relations
export const salesRepsRelations = relations(salesReps, ({ many }) => ({
  opportunities: many(opportunities),
}));

export const opportunitiesRelations = relations(opportunities, ({ one }) => ({
  salesRep: one(salesReps, {
    fields: [opportunities.salesRepId],
    references: [salesReps.id],
  }),
}));

// Pipeline Stage Configuration (for custom probability weights)
export const pipelineStages = pgTable("pipeline_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  order: integer("order").notNull(),
  defaultProbability: integer("default_probability").notNull().default(0),
  color: text("color").default("#6366f1"),
});

export const insertPipelineStageSchema = createInsertSchema(pipelineStages).omit({ id: true });
export type InsertPipelineStage = z.infer<typeof insertPipelineStageSchema>;
export type PipelineStage = typeof pipelineStages.$inferSelect;

// Sales Forecasting Schema
export const salesForecastSchema = z.object({
  totalPipelineValue: z.number(),
  weightedPipelineValue: z.number(),
  averageDealSize: z.number(),
  winRate: z.number(),
  salesVelocity: z.number(),
  conversionRates: z.object({
    leadToQualified: z.number(),
    qualifiedToProposal: z.number(),
    proposalToNegotiation: z.number(),
    negotiationToWon: z.number(),
  }),
  monthlyForecast: z.array(z.object({
    month: z.string(),
    projected: z.number(),
    actual: z.number(),
  })),
  pipelineByStage: z.array(z.object({
    stage: z.string(),
    value: z.number(),
    count: z.number(),
  })),
});

export type SalesForecast = z.infer<typeof salesForecastSchema>;

// Meta Platform Connections (Facebook, Instagram, Messenger OAuth)
export const platformConnections = pgTable("platform_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  platform: text("platform").notNull(), // facebook, instagram, messenger
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  pageId: text("page_id"),
  pageName: text("page_name"),
  pageAccessToken: text("page_access_token"),
  instagramAccountId: text("instagram_account_id"),
  permissions: text("permissions").array().default(sql`'{}'::text[]`),
  isConnected: boolean("is_connected").default(false),
  connectionStatus: text("connection_status").default("disconnected"), // disconnected, pending, connected, error
  lastError: text("last_error"),
  connectedAt: timestamp("connected_at"),
  lastSyncAt: timestamp("last_sync_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPlatformConnectionSchema = createInsertSchema(platformConnections).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export type InsertPlatformConnection = z.infer<typeof insertPlatformConnectionSchema>;
export type PlatformConnection = typeof platformConnections.$inferSelect;

// Webhook Events Log (for Meta webhook callbacks)
export const webhookEvents = pgTable("webhook_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(),
  eventType: text("event_type").notNull(), // message, comment, reaction, etc.
  payload: jsonb("payload"),
  processedAt: timestamp("processed_at"),
  status: text("status").default("pending"), // pending, processed, failed
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWebhookEventSchema = createInsertSchema(webhookEvents).omit({ 
  id: true, 
  createdAt: true 
});
export type InsertWebhookEvent = z.infer<typeof insertWebhookEventSchema>;
export type WebhookEvent = typeof webhookEvents.$inferSelect;

// Two-Factor Authentication (2FA) Setup
export const twoFactorAuth = pgTable("two_factor_auth", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  secret: text("secret").notNull(),
  isEnabled: boolean("is_enabled").default(false),
  backupCodes: text("backup_codes").array().default(sql`'{}'::text[]`),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTwoFactorAuthSchema = createInsertSchema(twoFactorAuth).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true 
});
export type InsertTwoFactorAuth = z.infer<typeof insertTwoFactorAuthSchema>;
export type TwoFactorAuth = typeof twoFactorAuth.$inferSelect;

// 2FA Settings Schema (for client-side state)
export const twoFactorSettingsSchema = z.object({
  isEnabled: z.boolean(),
  hasBackupCodes: z.boolean(),
  lastUsedAt: z.string().nullable(),
});

export type TwoFactorSettings = z.infer<typeof twoFactorSettingsSchema>;
