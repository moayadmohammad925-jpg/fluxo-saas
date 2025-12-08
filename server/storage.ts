import {
  type User,
  type UpsertUser,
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
  type SalesRep,
  type InsertSalesRep,
  type Opportunity,
  type InsertOpportunity,
  type PipelineStage,
  type InsertPipelineStage,
  type SalesForecast,
  type PlatformConnection,
  type InsertPlatformConnection,
  type WebhookEvent,
  type InsertWebhookEvent,
  type TwoFactorAuth,
  type InsertTwoFactorAuth,
  type TwoFactorSettings,
  type StoreInsights,
  type InsertStoreInsights,
  type PostReplyMapping,
  type InsertPostReplyMapping,
  type Testimonial,
  type InsertTestimonial,
  users,
  posts,
  replies,
  keywords,
  conversations,
  messages,
  salesReps,
  opportunities,
  pipelineStages,
  platformConnections,
  webhookEvents,
  twoFactorAuth,
  storeInsights,
  postReplyMappings,
  testimonials,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Posts - Multi-tenant (scoped by userId)
  getPosts(userId: string): Promise<Post[]>;
  getPost(userId: string, id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(userId: string, id: string, post: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(userId: string, id: string): Promise<boolean>;

  // Replies - Multi-tenant (scoped by userId)
  getReplies(userId: string): Promise<Reply[]>;
  getReply(userId: string, id: string): Promise<Reply | undefined>;
  createReply(reply: InsertReply): Promise<Reply>;
  updateReply(userId: string, id: string, reply: Partial<InsertReply>): Promise<Reply | undefined>;
  deleteReply(userId: string, id: string): Promise<boolean>;

  // Keywords - Multi-tenant (scoped by userId)
  getKeywords(userId: string): Promise<Keyword[]>;
  getKeyword(userId: string, id: string): Promise<Keyword | undefined>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(userId: string, id: string, keyword: Partial<InsertKeyword>): Promise<Keyword | undefined>;
  deleteKeyword(userId: string, id: string): Promise<boolean>;

  // Conversations - Multi-tenant (scoped by userId)
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(userId: string, id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(userId: string, id: string, conversation: Partial<InsertConversation>): Promise<Conversation | undefined>;

  // Messages - Multi-tenant (scoped by userId)
  getMessages(userId: string, conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Analytics - Multi-tenant (scoped by userId)
  getAnalytics(userId: string): Promise<Analytics>;
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<Settings>): Promise<Settings>;

  // Sales Rep methods
  getSalesReps(): Promise<SalesRep[]>;
  getSalesRep(id: string): Promise<SalesRep | undefined>;
  createSalesRep(salesRep: InsertSalesRep): Promise<SalesRep>;
  updateSalesRep(id: string, salesRep: Partial<InsertSalesRep>): Promise<SalesRep | undefined>;
  deleteSalesRep(id: string): Promise<boolean>;

  // Opportunity methods
  getOpportunities(): Promise<Opportunity[]>;
  getOpportunity(id: string): Promise<Opportunity | undefined>;
  createOpportunity(opportunity: InsertOpportunity): Promise<Opportunity>;
  updateOpportunity(id: string, opportunity: Partial<InsertOpportunity>): Promise<Opportunity | undefined>;
  deleteOpportunity(id: string): Promise<boolean>;

  // Pipeline Stage methods
  getPipelineStages(): Promise<PipelineStage[]>;
  getPipelineStage(id: string): Promise<PipelineStage | undefined>;
  createPipelineStage(stage: InsertPipelineStage): Promise<PipelineStage>;
  updatePipelineStage(id: string, stage: Partial<InsertPipelineStage>): Promise<PipelineStage | undefined>;
  deletePipelineStage(id: string): Promise<boolean>;

  // Forecast methods
  getSalesForecast(): Promise<SalesForecast>;

  // Platform Connection methods
  getPlatformConnections(userId: string): Promise<PlatformConnection[]>;
  getPlatformConnection(id: string): Promise<PlatformConnection | undefined>;
  getPlatformConnectionByUserAndPlatform(userId: string, platform: string): Promise<PlatformConnection | undefined>;
  createPlatformConnection(connection: InsertPlatformConnection): Promise<PlatformConnection>;
  updatePlatformConnection(id: string, connection: Partial<InsertPlatformConnection>): Promise<PlatformConnection | undefined>;
  deletePlatformConnection(id: string): Promise<boolean>;

  // Webhook Event methods
  getWebhookEvents(): Promise<WebhookEvent[]>;
  getWebhookEventsByStatus(status: string): Promise<WebhookEvent[]>;
  getWebhookEvent(id: string): Promise<WebhookEvent | undefined>;
  createWebhookEvent(event: InsertWebhookEvent): Promise<WebhookEvent>;
  updateWebhookEvent(id: string, event: Partial<InsertWebhookEvent>): Promise<WebhookEvent | undefined>;

  // Platform Connection lookup for tenant identification
  getPlatformConnectionByPageId(pageId: string): Promise<PlatformConnection | undefined>;

  // Post lookup by external ID for comment matching - scoped by userId for tenant isolation
  getPostByExternalPostId(userId: string, externalPostId: string): Promise<Post | undefined>;

  // Two-Factor Authentication methods
  getTwoFactorAuth(userId: string): Promise<TwoFactorAuth | undefined>;
  createTwoFactorAuth(twoFactor: InsertTwoFactorAuth): Promise<TwoFactorAuth>;
  updateTwoFactorAuth(userId: string, twoFactor: Partial<InsertTwoFactorAuth>): Promise<TwoFactorAuth | undefined>;
  deleteTwoFactorAuth(userId: string): Promise<boolean>;
  getTwoFactorSettings(userId: string): Promise<TwoFactorSettings>;

  // Store Insights methods (AI Analysis - Multi-tenant)
  getStoreInsights(userId: string): Promise<StoreInsights | undefined>;
  createStoreInsights(insights: InsertStoreInsights): Promise<StoreInsights>;
  updateStoreInsights(userId: string, insights: Partial<Omit<InsertStoreInsights, 'userId'>>): Promise<StoreInsights | undefined>;

  // Post-Reply Mappings - Multi-tenant (scoped by userId)
  getPostReplyMappings(userId: string): Promise<PostReplyMapping[]>;
  getPostReplyMappingsByPost(userId: string, postId: string): Promise<PostReplyMapping[]>;
  createPostReplyMapping(mapping: InsertPostReplyMapping): Promise<PostReplyMapping>;
  deletePostReplyMapping(userId: string, id: string): Promise<boolean>;
  deletePostReplyMappingsByPostAndReply(userId: string, postId: string, replyId: string): Promise<boolean>;

  // Testimonials - Multi-tenant with admin approval
  getTestimonials(): Promise<Testimonial[]>;
  getApprovedTestimonials(): Promise<Testimonial[]>;
  getUserTestimonials(userId: string): Promise<Testimonial[]>;
  getTestimonial(id: string): Promise<Testimonial | undefined>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  updateTestimonial(id: string, testimonial: Partial<Testimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(userId: string, id: string): Promise<boolean>;
  approveTestimonial(id: string, adminUserId: string): Promise<Testimonial | undefined>;
  rejectTestimonial(id: string, adminUserId: string, adminNotes?: string): Promise<Testimonial | undefined>;
}

export class DatabaseStorage implements IStorage {
  private settings: Settings;

  constructor() {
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
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db.insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  // Posts - Multi-tenant methods
  async getPosts(userId: string): Promise<Post[]> {
    return db.select().from(posts).where(eq(posts.userId, userId)).orderBy(desc(posts.createdAt));
  }

  async getPost(userId: string, id: string): Promise<Post | undefined> {
    const result = await db.select().from(posts).where(and(eq(posts.id, id), eq(posts.userId, userId)));
    return result[0];
  }

  async createPost(post: InsertPost): Promise<Post> {
    const result = await db.insert(posts).values(post).returning();
    return result[0];
  }

  async updatePost(userId: string, id: string, post: Partial<InsertPost>): Promise<Post | undefined> {
    const result = await db.update(posts).set(post).where(and(eq(posts.id, id), eq(posts.userId, userId))).returning();
    return result[0];
  }

  async deletePost(userId: string, id: string): Promise<boolean> {
    const result = await db.delete(posts).where(and(eq(posts.id, id), eq(posts.userId, userId))).returning();
    return result.length > 0;
  }

  // Replies - Multi-tenant methods
  async getReplies(userId: string): Promise<Reply[]> {
    return db.select().from(replies).where(eq(replies.userId, userId)).orderBy(desc(replies.createdAt));
  }

  async getReply(userId: string, id: string): Promise<Reply | undefined> {
    const result = await db.select().from(replies).where(and(eq(replies.id, id), eq(replies.userId, userId)));
    return result[0];
  }

  async createReply(reply: InsertReply): Promise<Reply> {
    const result = await db.insert(replies).values(reply).returning();
    return result[0];
  }

  async updateReply(userId: string, id: string, reply: Partial<InsertReply>): Promise<Reply | undefined> {
    const result = await db.update(replies).set(reply).where(and(eq(replies.id, id), eq(replies.userId, userId))).returning();
    return result[0];
  }

  async deleteReply(userId: string, id: string): Promise<boolean> {
    const result = await db.delete(replies).where(and(eq(replies.id, id), eq(replies.userId, userId))).returning();
    return result.length > 0;
  }

  // Keywords - Multi-tenant methods
  async getKeywords(userId: string): Promise<Keyword[]> {
    return db.select().from(keywords).where(eq(keywords.userId, userId)).orderBy(asc(keywords.priority));
  }

  async getKeyword(userId: string, id: string): Promise<Keyword | undefined> {
    const result = await db.select().from(keywords).where(and(eq(keywords.id, id), eq(keywords.userId, userId)));
    return result[0];
  }

  async createKeyword(keyword: InsertKeyword): Promise<Keyword> {
    const result = await db.insert(keywords).values(keyword).returning();
    return result[0];
  }

  async updateKeyword(userId: string, id: string, keyword: Partial<InsertKeyword>): Promise<Keyword | undefined> {
    const result = await db.update(keywords).set(keyword).where(and(eq(keywords.id, id), eq(keywords.userId, userId))).returning();
    return result[0];
  }

  async deleteKeyword(userId: string, id: string): Promise<boolean> {
    const result = await db.delete(keywords).where(and(eq(keywords.id, id), eq(keywords.userId, userId))).returning();
    return result.length > 0;
  }

  // Conversations - Multi-tenant methods
  async getConversations(userId: string): Promise<Conversation[]> {
    return db.select().from(conversations).where(eq(conversations.userId, userId)).orderBy(desc(conversations.lastMessageTime));
  }

  async getConversation(userId: string, id: string): Promise<Conversation | undefined> {
    const result = await db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
    return result[0];
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const result = await db.insert(conversations).values(conversation).returning();
    return result[0];
  }

  async updateConversation(userId: string, id: string, conversation: Partial<InsertConversation>): Promise<Conversation | undefined> {
    const result = await db.update(conversations).set(conversation).where(and(eq(conversations.id, id), eq(conversations.userId, userId))).returning();
    return result[0];
  }

  // Messages - Multi-tenant methods
  async getMessages(userId: string, conversationId: string): Promise<Message[]> {
    return db.select().from(messages).where(and(eq(messages.conversationId, conversationId), eq(messages.userId, userId))).orderBy(asc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(message).returning();
    
    // Update conversation last message - enforce userId to prevent cross-tenant tampering
    await db.update(conversations)
      .set({ 
        lastMessage: message.content, 
        lastMessageTime: new Date() 
      })
      .where(and(eq(conversations.id, message.conversationId), eq(conversations.userId, message.userId)));
    
    return result[0];
  }

  // Analytics - Multi-tenant method
  async getAnalytics(userId: string): Promise<Analytics> {
    const allConversations = await this.getConversations(userId);
    const aiHandled = allConversations.filter((c) => c.isAiHandled).length;

    return {
      totalConversations: allConversations.length,
      aiHandledPercentage: allConversations.length > 0 ? Math.round((aiHandled / allConversations.length) * 100) : 0,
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

  // Sales Rep methods
  async getSalesReps(): Promise<SalesRep[]> {
    return db.select().from(salesReps).orderBy(asc(salesReps.name));
  }

  async getSalesRep(id: string): Promise<SalesRep | undefined> {
    const result = await db.select().from(salesReps).where(eq(salesReps.id, id));
    return result[0];
  }

  async createSalesRep(salesRep: InsertSalesRep): Promise<SalesRep> {
    const result = await db.insert(salesReps).values(salesRep).returning();
    return result[0];
  }

  async updateSalesRep(id: string, salesRep: Partial<InsertSalesRep>): Promise<SalesRep | undefined> {
    const result = await db.update(salesReps).set(salesRep).where(eq(salesReps.id, id)).returning();
    return result[0];
  }

  async deleteSalesRep(id: string): Promise<boolean> {
    const result = await db.delete(salesReps).where(eq(salesReps.id, id)).returning();
    return result.length > 0;
  }

  // Opportunity methods
  async getOpportunities(): Promise<Opportunity[]> {
    return db.select().from(opportunities).orderBy(desc(opportunities.createdAt));
  }

  async getOpportunity(id: string): Promise<Opportunity | undefined> {
    const result = await db.select().from(opportunities).where(eq(opportunities.id, id));
    return result[0];
  }

  async createOpportunity(opportunity: InsertOpportunity): Promise<Opportunity> {
    const result = await db.insert(opportunities).values(opportunity).returning();
    return result[0];
  }

  async updateOpportunity(id: string, opportunity: Partial<InsertOpportunity>): Promise<Opportunity | undefined> {
    const updateData: Record<string, unknown> = { ...opportunity, updatedAt: new Date() };
    
    // If stage is being changed to closed_won or closed_lost, set closedAt
    if (opportunity.stage === 'closed_won' || opportunity.stage === 'closed_lost') {
      updateData.closedAt = new Date();
    }
    
    const result = await db.update(opportunities).set(updateData).where(eq(opportunities.id, id)).returning();
    return result[0];
  }

  async deleteOpportunity(id: string): Promise<boolean> {
    const result = await db.delete(opportunities).where(eq(opportunities.id, id)).returning();
    return result.length > 0;
  }

  // Pipeline Stage methods
  async getPipelineStages(): Promise<PipelineStage[]> {
    return db.select().from(pipelineStages).orderBy(asc(pipelineStages.order));
  }

  async getPipelineStage(id: string): Promise<PipelineStage | undefined> {
    const result = await db.select().from(pipelineStages).where(eq(pipelineStages.id, id));
    return result[0];
  }

  async createPipelineStage(stage: InsertPipelineStage): Promise<PipelineStage> {
    const result = await db.insert(pipelineStages).values(stage).returning();
    return result[0];
  }

  async updatePipelineStage(id: string, stage: Partial<InsertPipelineStage>): Promise<PipelineStage | undefined> {
    const result = await db.update(pipelineStages).set(stage).where(eq(pipelineStages.id, id)).returning();
    return result[0];
  }

  async deletePipelineStage(id: string): Promise<boolean> {
    const result = await db.delete(pipelineStages).where(eq(pipelineStages.id, id)).returning();
    return result.length > 0;
  }

  // Sales Forecast
  async getSalesForecast(): Promise<SalesForecast> {
    const allOpportunities = await this.getOpportunities();
    
    // Calculate totals
    const totalPipelineValue = allOpportunities
      .filter(o => o.stage !== 'closed_lost')
      .reduce((sum, o) => sum + o.dealValue, 0);
    
    const weightedPipelineValue = allOpportunities
      .filter(o => o.stage !== 'closed_lost' && o.stage !== 'closed_won')
      .reduce((sum, o) => sum + (o.dealValue * (o.probability || 0) / 100), 0);
    
    const closedWonOpps = allOpportunities.filter(o => o.stage === 'closed_won');
    const closedLostOpps = allOpportunities.filter(o => o.stage === 'closed_lost');
    const totalClosed = closedWonOpps.length + closedLostOpps.length;
    
    const winRate = totalClosed > 0 ? Math.round((closedWonOpps.length / totalClosed) * 100) : 0;
    const averageDealSize = closedWonOpps.length > 0 
      ? Math.round(closedWonOpps.reduce((sum, o) => sum + o.dealValue, 0) / closedWonOpps.length) 
      : 0;
    
    // Sales velocity (simplified: deals closed per month * avg deal size * win rate)
    const salesVelocity = Math.round((closedWonOpps.length * averageDealSize * winRate) / 100);
    
    // Stage-based metrics
    const stageValues: Record<string, { value: number; count: number }> = {};
    const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];
    stages.forEach(stage => {
      const stageOpps = allOpportunities.filter(o => o.stage === stage);
      stageValues[stage] = {
        value: stageOpps.reduce((sum, o) => sum + o.dealValue, 0),
        count: stageOpps.length,
      };
    });
    
    // Conversion rates (simplified estimates)
    const leadCount = stageValues['lead']?.count || 0;
    const qualifiedCount = stageValues['qualified']?.count || 0;
    const proposalCount = stageValues['proposal']?.count || 0;
    const negotiationCount = stageValues['negotiation']?.count || 0;
    
    return {
      totalPipelineValue,
      weightedPipelineValue: Math.round(weightedPipelineValue),
      averageDealSize,
      winRate,
      salesVelocity,
      conversionRates: {
        leadToQualified: leadCount > 0 ? Math.round((qualifiedCount / leadCount) * 100) : 0,
        qualifiedToProposal: qualifiedCount > 0 ? Math.round((proposalCount / qualifiedCount) * 100) : 0,
        proposalToNegotiation: proposalCount > 0 ? Math.round((negotiationCount / proposalCount) * 100) : 0,
        negotiationToWon: negotiationCount > 0 ? Math.round((closedWonOpps.length / negotiationCount) * 100) : 0,
      },
      monthlyForecast: [
        { month: "Jan", projected: Math.round(weightedPipelineValue * 0.15), actual: 0 },
        { month: "Feb", projected: Math.round(weightedPipelineValue * 0.12), actual: 0 },
        { month: "Mar", projected: Math.round(weightedPipelineValue * 0.18), actual: 0 },
        { month: "Apr", projected: Math.round(weightedPipelineValue * 0.14), actual: 0 },
        { month: "May", projected: Math.round(weightedPipelineValue * 0.16), actual: 0 },
        { month: "Jun", projected: Math.round(weightedPipelineValue * 0.25), actual: 0 },
      ],
      pipelineByStage: stages.map(stage => ({
        stage,
        value: stageValues[stage]?.value || 0,
        count: stageValues[stage]?.count || 0,
      })),
    };
  }

  // Platform Connection methods
  async getPlatformConnections(userId: string): Promise<PlatformConnection[]> {
    return db.select().from(platformConnections).where(eq(platformConnections.userId, userId)).orderBy(desc(platformConnections.createdAt));
  }

  async getPlatformConnection(id: string): Promise<PlatformConnection | undefined> {
    const result = await db.select().from(platformConnections).where(eq(platformConnections.id, id));
    return result[0];
  }

  async getPlatformConnectionByUserAndPlatform(userId: string, platform: string): Promise<PlatformConnection | undefined> {
    const result = await db.select().from(platformConnections).where(
      and(
        eq(platformConnections.userId, userId),
        eq(platformConnections.platform, platform)
      )
    );
    return result[0];
  }

  async createPlatformConnection(connection: InsertPlatformConnection): Promise<PlatformConnection> {
    const result = await db.insert(platformConnections).values(connection).returning();
    return result[0];
  }

  async updatePlatformConnection(id: string, connection: Partial<InsertPlatformConnection>): Promise<PlatformConnection | undefined> {
    const updateData = { ...connection, updatedAt: new Date() };
    const result = await db.update(platformConnections).set(updateData).where(eq(platformConnections.id, id)).returning();
    return result[0];
  }

  async deletePlatformConnection(id: string): Promise<boolean> {
    const result = await db.delete(platformConnections).where(eq(platformConnections.id, id)).returning();
    return result.length > 0;
  }

  // Webhook Event methods
  async getWebhookEvents(): Promise<WebhookEvent[]> {
    return db.select().from(webhookEvents).orderBy(desc(webhookEvents.createdAt)).limit(100);
  }

  async getWebhookEvent(id: string): Promise<WebhookEvent | undefined> {
    const result = await db.select().from(webhookEvents).where(eq(webhookEvents.id, id));
    return result[0];
  }

  async createWebhookEvent(event: InsertWebhookEvent): Promise<WebhookEvent> {
    const result = await db.insert(webhookEvents).values(event).returning();
    return result[0];
  }

  async updateWebhookEvent(id: string, event: Partial<InsertWebhookEvent>): Promise<WebhookEvent | undefined> {
    const result = await db.update(webhookEvents).set(event).where(eq(webhookEvents.id, id)).returning();
    return result[0];
  }

  async getWebhookEventsByStatus(status: string): Promise<WebhookEvent[]> {
    return db.select().from(webhookEvents).where(eq(webhookEvents.status, status)).orderBy(asc(webhookEvents.createdAt)).limit(100);
  }

  async getPlatformConnectionByPageId(pageId: string): Promise<PlatformConnection | undefined> {
    const result = await db.select().from(platformConnections).where(eq(platformConnections.pageId, pageId));
    return result[0];
  }

  async getPostByExternalPostId(userId: string, externalPostId: string): Promise<Post | undefined> {
    const result = await db.select().from(posts).where(
      and(eq(posts.userId, userId), eq(posts.postId, externalPostId))
    );
    return result[0];
  }

  // Two-Factor Authentication methods
  async getTwoFactorAuth(userId: string): Promise<TwoFactorAuth | undefined> {
    const result = await db.select().from(twoFactorAuth).where(eq(twoFactorAuth.userId, userId));
    return result[0];
  }

  async createTwoFactorAuth(twoFactor: InsertTwoFactorAuth): Promise<TwoFactorAuth> {
    const result = await db.insert(twoFactorAuth).values(twoFactor).returning();
    return result[0];
  }

  async updateTwoFactorAuth(userId: string, twoFactor: Partial<InsertTwoFactorAuth>): Promise<TwoFactorAuth | undefined> {
    const updateData = { ...twoFactor, updatedAt: new Date() };
    const result = await db.update(twoFactorAuth).set(updateData).where(eq(twoFactorAuth.userId, userId)).returning();
    return result[0];
  }

  async deleteTwoFactorAuth(userId: string): Promise<boolean> {
    const result = await db.delete(twoFactorAuth).where(eq(twoFactorAuth.userId, userId)).returning();
    return result.length > 0;
  }

  async getTwoFactorSettings(userId: string): Promise<TwoFactorSettings> {
    const twoFactorRecord = await this.getTwoFactorAuth(userId);
    
    if (!twoFactorRecord) {
      return {
        isEnabled: false,
        hasBackupCodes: false,
        lastUsedAt: null,
      };
    }
    
    return {
      isEnabled: twoFactorRecord.isEnabled ?? false,
      hasBackupCodes: (twoFactorRecord.backupCodes?.length ?? 0) > 0,
      lastUsedAt: twoFactorRecord.lastUsedAt?.toISOString() ?? null,
    };
  }

  // Store Insights methods (AI Analysis - Multi-tenant)
  async getStoreInsights(userId: string): Promise<StoreInsights | undefined> {
    const result = await db.select().from(storeInsights).where(eq(storeInsights.userId, userId));
    return result[0];
  }

  async createStoreInsights(insights: InsertStoreInsights): Promise<StoreInsights> {
    const result = await db.insert(storeInsights).values(insights).returning();
    return result[0];
  }

  async updateStoreInsights(userId: string, insights: Partial<Omit<InsertStoreInsights, 'userId'>>): Promise<StoreInsights | undefined> {
    const { userId: _ignoredUserId, ...safeInsights } = insights as any;
    const updateData = { ...safeInsights, updatedAt: new Date() };
    const result = await db.update(storeInsights).set(updateData).where(eq(storeInsights.userId, userId)).returning();
    return result[0];
  }

  // Post-Reply Mappings - Multi-tenant methods
  async getPostReplyMappings(userId: string): Promise<PostReplyMapping[]> {
    return db.select().from(postReplyMappings).where(eq(postReplyMappings.userId, userId)).orderBy(desc(postReplyMappings.createdAt));
  }

  async getPostReplyMappingsByPost(userId: string, postId: string): Promise<PostReplyMapping[]> {
    return db.select().from(postReplyMappings).where(and(eq(postReplyMappings.userId, userId), eq(postReplyMappings.postId, postId)));
  }

  async createPostReplyMapping(mapping: InsertPostReplyMapping): Promise<PostReplyMapping> {
    const result = await db.insert(postReplyMappings).values(mapping).returning();
    return result[0];
  }

  async deletePostReplyMapping(userId: string, id: string): Promise<boolean> {
    const result = await db.delete(postReplyMappings).where(and(eq(postReplyMappings.id, id), eq(postReplyMappings.userId, userId))).returning();
    return result.length > 0;
  }

  async deletePostReplyMappingsByPostAndReply(userId: string, postId: string, replyId: string): Promise<boolean> {
    const result = await db.delete(postReplyMappings).where(
      and(
        eq(postReplyMappings.userId, userId),
        eq(postReplyMappings.postId, postId),
        eq(postReplyMappings.replyId, replyId)
      )
    ).returning();
    return result.length > 0;
  }

  // Testimonials methods
  async getTestimonials(): Promise<Testimonial[]> {
    return db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
  }

  async getApprovedTestimonials(): Promise<Testimonial[]> {
    return db.select().from(testimonials).where(eq(testimonials.status, "approved")).orderBy(desc(testimonials.createdAt));
  }

  async getUserTestimonials(userId: string): Promise<Testimonial[]> {
    return db.select().from(testimonials).where(eq(testimonials.userId, userId)).orderBy(desc(testimonials.createdAt));
  }

  async getTestimonial(id: string): Promise<Testimonial | undefined> {
    const result = await db.select().from(testimonials).where(eq(testimonials.id, id));
    return result[0];
  }

  async createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial> {
    const result = await db.insert(testimonials).values({
      ...testimonial,
      status: "pending",
    }).returning();
    return result[0];
  }

  async updateTestimonial(id: string, testimonial: Partial<Testimonial>): Promise<Testimonial | undefined> {
    const updateData = { ...testimonial, updatedAt: new Date() };
    const result = await db.update(testimonials).set(updateData).where(eq(testimonials.id, id)).returning();
    return result[0];
  }

  async deleteTestimonial(userId: string, id: string): Promise<boolean> {
    const result = await db.delete(testimonials).where(and(eq(testimonials.id, id), eq(testimonials.userId, userId))).returning();
    return result.length > 0;
  }

  async approveTestimonial(id: string, adminUserId: string): Promise<Testimonial | undefined> {
    const result = await db.update(testimonials).set({
      status: "approved",
      approvedBy: adminUserId,
      approvedAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(testimonials.id, id)).returning();
    return result[0];
  }

  async rejectTestimonial(id: string, adminUserId: string, adminNotes?: string): Promise<Testimonial | undefined> {
    const result = await db.update(testimonials).set({
      status: "rejected",
      approvedBy: adminUserId,
      approvedAt: new Date(),
      adminNotes: adminNotes || null,
      updatedAt: new Date(),
    }).where(eq(testimonials.id, id)).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
