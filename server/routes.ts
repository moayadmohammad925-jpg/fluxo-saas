import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeStorePatterns } from "./services/aiProcessor";
import {
  insertPostSchema,
  insertReplySchema,
  insertKeywordSchema,
  insertConversationSchema,
  insertMessageSchema,
  settingsSchema,
  insertSalesRepSchema,
  insertOpportunitySchema,
  insertPipelineStageSchema,
  insertPlatformConnectionSchema,
  insertWebhookEventSchema,
  insertPostReplyMappingSchema,
  insertTestimonialSchema,
} from "@shared/schema";

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => 
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  await setupAuth(app);

  app.get('/api/auth/user', isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  }));

  // Posts API - Protected with multi-tenant isolation
  app.get("/api/posts", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const posts = await storage.getPosts(userId);
    res.json(posts);
  }));

  app.get("/api/posts/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const post = await storage.getPost(userId, req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  }));

  app.post("/api/posts", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const postData = { ...req.body, userId };
    const result = insertPostSchema.safeParse(postData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid post data", errors: result.error.errors });
    }
    const post = await storage.createPost(result.data);
    res.status(201).json(post);
  }));

  app.patch("/api/posts/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const post = await storage.updatePost(userId, req.params.id, req.body);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  }));

  app.delete("/api/posts/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const deleted = await storage.deletePost(userId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(204).send();
  }));

  // Replies API - Protected with multi-tenant isolation
  app.get("/api/replies", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const replies = await storage.getReplies(userId);
    res.json(replies);
  }));

  app.get("/api/replies/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const reply = await storage.getReply(userId, req.params.id);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  }));

  app.post("/api/replies", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const replyData = { ...req.body, userId };
    const result = insertReplySchema.safeParse(replyData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid reply data", errors: result.error.errors });
    }
    const reply = await storage.createReply(result.data);
    res.status(201).json(reply);
  }));

  app.patch("/api/replies/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const reply = await storage.updateReply(userId, req.params.id, req.body);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  }));

  app.delete("/api/replies/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const deleted = await storage.deleteReply(userId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.status(204).send();
  }));

  // Keywords API - Protected with multi-tenant isolation
  app.get("/api/keywords", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const keywords = await storage.getKeywords(userId);
    res.json(keywords);
  }));

  app.get("/api/keywords/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const keyword = await storage.getKeyword(userId, req.params.id);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  }));

  app.post("/api/keywords", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const keywordData = { ...req.body, userId };
    const result = insertKeywordSchema.safeParse(keywordData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid keyword data", errors: result.error.errors });
    }
    const keyword = await storage.createKeyword(result.data);
    res.status(201).json(keyword);
  }));

  app.patch("/api/keywords/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const keyword = await storage.updateKeyword(userId, req.params.id, req.body);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  }));

  app.delete("/api/keywords/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const deleted = await storage.deleteKeyword(userId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.status(204).send();
  }));

  // Conversations API - Protected with multi-tenant isolation
  app.get("/api/conversations", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const conversations = await storage.getConversations(userId);
    res.json(conversations);
  }));

  app.get("/api/conversations/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const conversation = await storage.getConversation(userId, req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  }));

  app.post("/api/conversations", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const conversationData = { ...req.body, userId };
    const result = insertConversationSchema.safeParse(conversationData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid conversation data", errors: result.error.errors });
    }
    const conversation = await storage.createConversation(result.data);
    res.status(201).json(conversation);
  }));

  app.patch("/api/conversations/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const conversation = await storage.updateConversation(userId, req.params.id, req.body);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  }));

  app.get("/api/conversations/:id/messages", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const messages = await storage.getMessages(userId, req.params.id);
    res.json(messages);
  }));

  app.post("/api/conversations/:id/messages", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const messageData = { ...req.body, conversationId: req.params.id, userId };
    const result = insertMessageSchema.safeParse(messageData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid message data", errors: result.error.errors });
    }
    const message = await storage.createMessage(result.data);
    res.status(201).json(message);
  }));

  // Analytics API - Protected with multi-tenant isolation
  app.get("/api/analytics", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const analytics = await storage.getAnalytics(userId);
    res.json(analytics);
  }));

  // Settings API
  app.get("/api/settings", asyncHandler(async (_req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  }));

  app.patch("/api/settings", asyncHandler(async (req, res) => {
    const result = settingsSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid settings data", errors: result.error.errors });
    }
    const settings = await storage.updateSettings(result.data);
    res.json(settings);
  }));

  // Sales Reps API
  app.get("/api/sales-reps", asyncHandler(async (_req, res) => {
    const salesReps = await storage.getSalesReps();
    res.json(salesReps);
  }));

  app.get("/api/sales-reps/:id", asyncHandler(async (req, res) => {
    const salesRep = await storage.getSalesRep(req.params.id);
    if (!salesRep) {
      return res.status(404).json({ message: "Sales rep not found" });
    }
    res.json(salesRep);
  }));

  app.post("/api/sales-reps", asyncHandler(async (req, res) => {
    const result = insertSalesRepSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid sales rep data", errors: result.error.errors });
    }
    const salesRep = await storage.createSalesRep(result.data);
    res.status(201).json(salesRep);
  }));

  app.patch("/api/sales-reps/:id", asyncHandler(async (req, res) => {
    const salesRep = await storage.updateSalesRep(req.params.id, req.body);
    if (!salesRep) {
      return res.status(404).json({ message: "Sales rep not found" });
    }
    res.json(salesRep);
  }));

  app.delete("/api/sales-reps/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deleteSalesRep(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Sales rep not found" });
    }
    res.status(204).send();
  }));

  // Opportunities API
  app.get("/api/opportunities", asyncHandler(async (_req, res) => {
    const opportunities = await storage.getOpportunities();
    res.json(opportunities);
  }));

  app.get("/api/opportunities/:id", asyncHandler(async (req, res) => {
    const opportunity = await storage.getOpportunity(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity not found" });
    }
    res.json(opportunity);
  }));

  app.post("/api/opportunities", asyncHandler(async (req, res) => {
    const result = insertOpportunitySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid opportunity data", errors: result.error.errors });
    }
    const opportunity = await storage.createOpportunity(result.data);
    res.status(201).json(opportunity);
  }));

  app.patch("/api/opportunities/:id", asyncHandler(async (req, res) => {
    const opportunity = await storage.updateOpportunity(req.params.id, req.body);
    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity not found" });
    }
    res.json(opportunity);
  }));

  app.delete("/api/opportunities/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deleteOpportunity(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Opportunity not found" });
    }
    res.status(204).send();
  }));

  // Pipeline Stages API
  app.get("/api/pipeline-stages", asyncHandler(async (_req, res) => {
    const stages = await storage.getPipelineStages();
    res.json(stages);
  }));

  app.get("/api/pipeline-stages/:id", asyncHandler(async (req, res) => {
    const stage = await storage.getPipelineStage(req.params.id);
    if (!stage) {
      return res.status(404).json({ message: "Pipeline stage not found" });
    }
    res.json(stage);
  }));

  app.post("/api/pipeline-stages", asyncHandler(async (req, res) => {
    const result = insertPipelineStageSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid pipeline stage data", errors: result.error.errors });
    }
    const stage = await storage.createPipelineStage(result.data);
    res.status(201).json(stage);
  }));

  app.patch("/api/pipeline-stages/:id", asyncHandler(async (req, res) => {
    const stage = await storage.updatePipelineStage(req.params.id, req.body);
    if (!stage) {
      return res.status(404).json({ message: "Pipeline stage not found" });
    }
    res.json(stage);
  }));

  app.delete("/api/pipeline-stages/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deletePipelineStage(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Pipeline stage not found" });
    }
    res.status(204).send();
  }));

  // Sales Forecast API
  app.get("/api/sales-forecast", asyncHandler(async (_req, res) => {
    const forecast = await storage.getSalesForecast();
    res.json(forecast);
  }));

  // Sales Rep Performance API
  app.get("/api/sales-reps-performance", asyncHandler(async (_req, res) => {
    const salesReps = await storage.getSalesReps();
    const opportunities = await storage.getOpportunities();
    
    const repPerformance = salesReps.map(rep => {
      const repOpps = opportunities.filter(o => o.salesRepId === rep.id);
      const wonOpps = repOpps.filter(o => o.stage === 'closed_won');
      const lostOpps = repOpps.filter(o => o.stage === 'closed_lost');
      const activeOpps = repOpps.filter(o => o.stage !== 'closed_won' && o.stage !== 'closed_lost');
      
      const totalRevenue = wonOpps.reduce((sum, o) => sum + o.dealValue, 0);
      const pipelineValue = activeOpps.reduce((sum, o) => sum + o.dealValue, 0);
      const totalClosed = wonOpps.length + lostOpps.length;
      const winRate = totalClosed > 0 ? Math.round((wonOpps.length / totalClosed) * 100) : 0;
      const avgDealSize = wonOpps.length > 0 ? Math.round(totalRevenue / wonOpps.length) : 0;
      
      return {
        ...rep,
        totalDeals: repOpps.length,
        activeDeals: activeOpps.length,
        wonDeals: wonOpps.length,
        lostDeals: lostOpps.length,
        totalRevenue,
        pipelineValue,
        winRate,
        avgDealSize,
      };
    });
    
    res.json(repPerformance);
  }));

  // Historical Trend Analysis API
  app.get("/api/historical-trends", asyncHandler(async (_req, res) => {
    const opportunities = await storage.getOpportunities();
    const stages = await storage.getPipelineStages();
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;
    
    // Build stage probability map
    const stageProbabilityMap: Record<string, number> = {};
    stages.forEach(s => {
      stageProbabilityMap[s.name.toLowerCase().replace(/\s+/g, '_')] = s.defaultProbability;
    });
    
    // Group opportunities by month and year based on closedAt for closed deals, createdAt for others
    const monthlyData: Record<string, { 
      year: number; 
      month: number; 
      deals: number; 
      revenue: number; 
      weightedRevenue: number;
      wonDeals: number; 
      lostDeals: number; 
      pipelineValue: number;
      weightedPipelineValue: number;
    }> = {};
    
    // Initialize months for current and previous year
    for (let y = previousYear; y <= currentYear; y++) {
      for (let m = 0; m < 12; m++) {
        const key = `${y}-${m}`;
        monthlyData[key] = { year: y, month: m, deals: 0, revenue: 0, weightedRevenue: 0, wonDeals: 0, lostDeals: 0, pipelineValue: 0, weightedPipelineValue: 0 };
      }
    }
    
    // Process opportunities - use closedAt for closed deals, createdAt for open deals
    opportunities.forEach(opp => {
      let dateToUse: Date | null = null;
      
      if ((opp.stage === 'closed_won' || opp.stage === 'closed_lost') && opp.closedAt) {
        dateToUse = new Date(opp.closedAt);
      } else if (opp.createdAt) {
        dateToUse = new Date(opp.createdAt);
      }
      
      // Skip if no valid date
      if (!dateToUse) return;
      
      const year = dateToUse.getFullYear();
      const month = dateToUse.getMonth();
      const key = `${year}-${month}`;
      
      if (monthlyData[key]) {
        monthlyData[key].deals++;
        monthlyData[key].pipelineValue += opp.dealValue;
        
        // Calculate weighted pipeline value using stage probability
        const probability = opp.probability || stageProbabilityMap[opp.stage] || 0;
        monthlyData[key].weightedPipelineValue += Math.round(opp.dealValue * probability / 100);
        
        if (opp.stage === 'closed_won') {
          monthlyData[key].wonDeals++;
          monthlyData[key].revenue += opp.dealValue;
          monthlyData[key].weightedRevenue += opp.dealValue;
        } else if (opp.stage === 'closed_lost') {
          monthlyData[key].lostDeals++;
        } else {
          monthlyData[key].weightedRevenue += Math.round(opp.dealValue * probability / 100);
        }
      }
    });
    
    const currentYearData = Object.values(monthlyData)
      .filter(d => d.year === currentYear)
      .sort((a, b) => a.month - b.month)
      .map(d => ({
        monthIndex: d.month,
        deals: d.deals,
        revenue: d.revenue,
        weightedRevenue: d.weightedRevenue,
        wonDeals: d.wonDeals,
        lostDeals: d.lostDeals,
        pipelineValue: d.pipelineValue,
        weightedPipelineValue: d.weightedPipelineValue,
      }));
    
    const previousYearData = Object.values(monthlyData)
      .filter(d => d.year === previousYear)
      .sort((a, b) => a.month - b.month)
      .map(d => ({
        monthIndex: d.month,
        deals: d.deals,
        revenue: d.revenue,
        weightedRevenue: d.weightedRevenue,
        wonDeals: d.wonDeals,
        lostDeals: d.lostDeals,
        pipelineValue: d.pipelineValue,
        weightedPipelineValue: d.weightedPipelineValue,
      }));
    
    // Year-over-year comparison
    const yoyComparison = currentYearData.map((curr, idx) => {
      const prev = previousYearData[idx];
      return {
        monthIndex: curr.monthIndex,
        currentDeals: curr.deals,
        previousDeals: prev?.deals || 0,
        currentRevenue: curr.revenue,
        previousRevenue: prev?.revenue || 0,
        currentWeightedRevenue: curr.weightedRevenue,
        previousWeightedRevenue: prev?.weightedRevenue || 0,
        dealsGrowth: prev?.deals > 0 ? Math.round(((curr.deals - prev.deals) / prev.deals) * 100) : (curr.deals > 0 ? 100 : 0),
        revenueGrowth: prev?.revenue > 0 ? Math.round(((curr.revenue - prev.revenue) / prev.revenue) * 100) : (curr.revenue > 0 ? 100 : 0),
      };
    });
    
    // Calculate cumulative totals - only count opportunities with valid dates
    const currentYearOpps = opportunities.filter(o => {
      if ((o.stage === 'closed_won' || o.stage === 'closed_lost') && o.closedAt) {
        return new Date(o.closedAt).getFullYear() === currentYear;
      }
      return o.createdAt && new Date(o.createdAt).getFullYear() === currentYear;
    });
    
    const previousYearOpps = opportunities.filter(o => {
      if ((o.stage === 'closed_won' || o.stage === 'closed_lost') && o.closedAt) {
        return new Date(o.closedAt).getFullYear() === previousYear;
      }
      return o.createdAt && new Date(o.createdAt).getFullYear() === previousYear;
    });
    
    const currentYearTotals = {
      deals: currentYearOpps.length,
      revenue: currentYearOpps.filter(o => o.stage === 'closed_won').reduce((sum, o) => sum + o.dealValue, 0),
      weightedRevenue: currentYearOpps.reduce((sum, o) => {
        if (o.stage === 'closed_won') return sum + o.dealValue;
        const prob = o.probability || stageProbabilityMap[o.stage] || 0;
        return sum + Math.round(o.dealValue * prob / 100);
      }, 0),
      wonDeals: currentYearOpps.filter(o => o.stage === 'closed_won').length,
    };
    
    const previousYearTotals = {
      deals: previousYearOpps.length,
      revenue: previousYearOpps.filter(o => o.stage === 'closed_won').reduce((sum, o) => sum + o.dealValue, 0),
      weightedRevenue: previousYearOpps.reduce((sum, o) => {
        if (o.stage === 'closed_won') return sum + o.dealValue;
        const prob = o.probability || stageProbabilityMap[o.stage] || 0;
        return sum + Math.round(o.dealValue * prob / 100);
      }, 0),
      wonDeals: previousYearOpps.filter(o => o.stage === 'closed_won').length,
    };
    
    // Stage probability weights
    const stageWeights = stages.map(s => ({
      id: s.id,
      name: s.name,
      order: s.order,
      defaultProbability: s.defaultProbability,
      color: s.color,
    }));
    
    res.json({
      currentYear,
      previousYear,
      currentYearData,
      previousYearData,
      yoyComparison,
      currentYearTotals,
      previousYearTotals,
      stageWeights,
    });
  }));

  // Platform Connections API (Meta OAuth Foundation) - Protected by authentication
  app.get("/api/platform-connections", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const connections = await storage.getPlatformConnections(userId);
    res.json(connections);
  }));

  app.get("/api/platform-connections/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const connection = await storage.getPlatformConnection(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: "Platform connection not found" });
    }
    // Ensure user can only access their own connections
    if (connection.userId !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.json(connection);
  }));

  app.post("/api/platform-connections", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    // Only allow specific fields from request body, enforce userId from session
    const allowedData = {
      userId, // Always from session, not request
      platform: req.body.platform,
      isConnected: req.body.isConnected ?? false,
      connectionStatus: req.body.connectionStatus ?? 'disconnected',
    };
    const result = insertPlatformConnectionSchema.safeParse(allowedData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid platform connection data", errors: result.error.errors });
    }
    const connection = await storage.createPlatformConnection(result.data);
    res.status(201).json(connection);
  }));

  app.patch("/api/platform-connections/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const existing = await storage.getPlatformConnection(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Platform connection not found" });
    }
    // Ensure user can only update their own connections
    if (existing.userId !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    // Whitelist allowed fields - prevent userId modification and sensitive token updates via API
    const allowedUpdates: Record<string, any> = {};
    const safeFields = ['isConnected', 'connectionStatus', 'lastError', 'permissions'];
    for (const field of safeFields) {
      if (req.body[field] !== undefined) {
        allowedUpdates[field] = req.body[field];
      }
    }
    // Block any attempt to modify userId or tokens via API
    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }
    const connection = await storage.updatePlatformConnection(req.params.id, allowedUpdates);
    res.json(connection);
  }));

  app.delete("/api/platform-connections/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const existing = await storage.getPlatformConnection(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Platform connection not found" });
    }
    // Ensure user can only delete their own connections
    if (existing.userId !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    const deleted = await storage.deletePlatformConnection(req.params.id);
    res.status(204).send();
  }));

  // OAuth Initiation endpoint - generates authorization URL for Meta platforms
  app.get("/api/oauth/meta/authorize", isAuthenticated, asyncHandler(async (req: any, res) => {
    const { platform, redirectUri } = req.query;
    const userId = req.user.claims.sub;
    
    if (!platform) {
      return res.status(400).json({ message: "platform is required" });
    }
    
    // Meta OAuth configuration
    const clientId = process.env.META_APP_ID;
    const baseRedirectUri = redirectUri || `${req.protocol}://${req.get('host')}/api/oauth/meta/callback`;
    
    if (!clientId) {
      return res.status(500).json({ 
        message: "Meta App ID not configured. Please set META_APP_ID environment variable.",
        configured: false
      });
    }
    
    // Define scopes based on platform
    let scopes: string[] = [];
    if (platform === 'facebook' || platform === 'messenger') {
      scopes = [
        'pages_show_list',
        'pages_read_engagement', 
        'pages_manage_metadata',
        'pages_messaging',
        'pages_read_user_content',
      ];
    } else if (platform === 'instagram') {
      scopes = [
        'instagram_basic',
        'instagram_manage_comments',
        'instagram_manage_messages',
        'pages_show_list',
      ];
    }
    
    // Create OAuth state with userId and platform
    const state = Buffer.from(JSON.stringify({ userId, platform })).toString('base64');
    
    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${clientId}` +
      `&redirect_uri=${encodeURIComponent(baseRedirectUri as string)}` +
      `&scope=${encodeURIComponent(scopes.join(','))}` +
      `&state=${state}` +
      `&response_type=code`;
    
    res.json({ authUrl, configured: true });
  }));

  // OAuth Callback endpoint - exchanges code for access token
  app.get("/api/oauth/meta/callback", asyncHandler(async (req, res) => {
    const { code, state, error, error_description } = req.query;
    
    if (error) {
      return res.redirect(`/settings?oauth_error=${encodeURIComponent(error_description as string || error as string)}`);
    }
    
    if (!code || !state) {
      return res.redirect('/settings?oauth_error=Missing authorization code or state');
    }
    
    try {
      // Decode state to get userId and platform
      const stateData = JSON.parse(Buffer.from(state as string, 'base64').toString());
      const { userId, platform } = stateData;
      
      const clientId = process.env.META_APP_ID;
      const clientSecret = process.env.META_APP_SECRET;
      const redirectUri = `${req.protocol}://${req.get('host')}/api/oauth/meta/callback`;
      
      if (!clientId || !clientSecret) {
        return res.redirect('/settings?oauth_error=Meta app credentials not configured');
      }
      
      // Exchange code for access token
      const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?` +
        `client_id=${clientId}` +
        `&client_secret=${clientSecret}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&code=${code}`;
      
      const tokenResponse = await fetch(tokenUrl);
      const tokenData = await tokenResponse.json() as { access_token?: string; error?: { message: string } };
      
      if (tokenData.error) {
        return res.redirect(`/settings?oauth_error=${encodeURIComponent(tokenData.error.message)}`);
      }
      
      const accessToken = tokenData.access_token;
      
      // Fetch user's pages to get page access token
      let pageId: string | undefined;
      let pageName: string | undefined;
      let pageAccessToken: string | undefined;
      let instagramAccountId: string | undefined;
      
      try {
        // Get user's pages
        const pagesResponse = await fetch(
          `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`
        );
        const pagesData = await pagesResponse.json() as { 
          data?: Array<{ id: string; name: string; access_token: string }>;
        };
        
        if (pagesData.data && pagesData.data.length > 0) {
          const page = pagesData.data[0]; // Use first page
          pageId = page.id;
          pageName = page.name;
          pageAccessToken = page.access_token;
          
          // For Instagram, get the linked Instagram Business Account
          if (platform === 'instagram') {
            const igResponse = await fetch(
              `https://graph.facebook.com/v18.0/${pageId}?fields=instagram_business_account&access_token=${pageAccessToken}`
            );
            const igData = await igResponse.json() as { 
              instagram_business_account?: { id: string } 
            };
            instagramAccountId = igData.instagram_business_account?.id;
          }
        }
      } catch (pageErr) {
        console.error('Failed to fetch page details:', pageErr);
      }
      
      // Check if connection already exists
      let connection = await storage.getPlatformConnectionByUserAndPlatform(userId, platform);
      
      if (connection) {
        // Update existing connection
        connection = await storage.updatePlatformConnection(connection.id, {
          accessToken,
          pageId,
          pageName,
          pageAccessToken,
          instagramAccountId,
          isConnected: true,
          connectionStatus: 'connected',
          connectedAt: new Date(),
          lastSyncAt: new Date(),
          lastError: null,
        });
      } else {
        // Create new connection
        connection = await storage.createPlatformConnection({
          userId,
          platform,
          accessToken,
          pageId,
          pageName,
          pageAccessToken,
          instagramAccountId,
          isConnected: true,
          connectionStatus: 'connected',
          connectedAt: new Date(),
          lastSyncAt: new Date(),
        });
      }
      
      res.redirect('/settings?oauth_success=true&platform=' + platform);
    } catch (err) {
      console.error('OAuth callback error:', err);
      res.redirect('/settings?oauth_error=Failed to complete authentication');
    }
  }));

  // Disconnect platform - Protected by authentication
  app.post("/api/oauth/meta/disconnect", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { connectionId } = req.body;
    
    if (!connectionId) {
      return res.status(400).json({ message: "connectionId is required" });
    }
    
    // Verify ownership before disconnecting
    const existing = await storage.getPlatformConnection(connectionId);
    if (!existing) {
      return res.status(404).json({ message: "Platform connection not found" });
    }
    if (existing.userId !== userId) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    const connection = await storage.updatePlatformConnection(connectionId, {
      isConnected: false,
      connectionStatus: 'disconnected',
      accessToken: null,
      refreshToken: null,
      pageAccessToken: null,
    });
    
    res.json({ success: true, connection });
  }));

  // Webhook Events API
  app.get("/api/webhook-events", asyncHandler(async (_req, res) => {
    const events = await storage.getWebhookEvents();
    res.json(events);
  }));

  app.post("/api/webhook-events", asyncHandler(async (req, res) => {
    const result = insertWebhookEventSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid webhook event data", errors: result.error.errors });
    }
    const event = await storage.createWebhookEvent(result.data);
    res.status(201).json(event);
  }));

  // Meta Webhook Verification (GET) - Facebook verifies webhook endpoint
  app.get("/api/webhooks/meta", asyncHandler(async (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
    
    if (!verifyToken) {
      console.warn('META_WEBHOOK_VERIFY_TOKEN not configured');
      return res.status(500).json({ message: "Webhook verify token not configured" });
    }
    
    if (mode === 'subscribe' && token === verifyToken) {
      console.log('Webhook verified successfully');
      return res.status(200).send(challenge);
    }
    
    console.warn('Webhook verification failed', { mode, tokenMatch: token === verifyToken });
    return res.status(403).json({ message: "Webhook verification failed" });
  }));

  // Meta Webhook Handler (POST) - Receives webhook events with signature verification
  app.post("/api/webhooks/meta", asyncHandler(async (req, res) => {
    const signature = req.headers['x-hub-signature-256'] as string;
    const appSecret = process.env.META_APP_SECRET;
    
    // Verify signature if app secret is configured
    if (appSecret && signature) {
      const crypto = await import('crypto');
      const rawBody = JSON.stringify(req.body);
      const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', appSecret)
        .update(rawBody)
        .digest('hex');
      
      if (signature !== expectedSignature) {
        console.warn('Webhook signature verification failed');
        return res.status(401).json({ message: "Invalid signature" });
      }
    } else if (appSecret && !signature) {
      console.warn('No signature provided for webhook');
      return res.status(401).json({ message: "Missing signature header" });
    }
    
    const body = req.body;
    
    // Process different object types
    if (body.object === 'page' || body.object === 'instagram') {
      const entries = body.entry || [];
      
      for (const entry of entries) {
        // Handle messaging events (Messenger/Instagram DM)
        if (entry.messaging) {
          for (const messagingEvent of entry.messaging) {
            await storage.createWebhookEvent({
              platform: body.object === 'page' ? 'messenger' : 'instagram',
              eventType: messagingEvent.message ? 'message' : 'other',
              payload: messagingEvent,
              status: 'pending',
            });
          }
        }
        
        // Handle changes (comments, reactions, etc.)
        if (entry.changes) {
          for (const change of entry.changes) {
            await storage.createWebhookEvent({
              platform: body.object === 'page' ? 'facebook' : 'instagram',
              eventType: change.field || 'change',
              payload: change.value,
              status: 'pending',
            });
          }
        }
      }
    }
    
    // Always respond with 200 OK to acknowledge receipt
    res.status(200).json({ received: true });
  }));

  // Webhook configuration status endpoint
  app.get("/api/webhooks/status", asyncHandler(async (_req, res) => {
    const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
    const appSecret = process.env.META_APP_SECRET;
    
    res.json({
      configured: {
        verifyToken: !!verifyToken,
        appSecret: !!appSecret,
      },
      endpoints: {
        verification: '/api/webhooks/meta',
        handler: '/api/webhooks/meta',
      },
    });
  }));

  // AI Text Analysis API - Protected with multi-tenant isolation
  app.post("/api/ai/analyze", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ message: "text is required" });
    }
    
    const { analyzeText, findBestReply } = await import("./services/aiProcessor");
    const analysis = await analyzeText(text);
    const replyMatch = await findBestReply(userId, analysis);
    
    res.json({
      analysis,
      suggestedReply: replyMatch ? {
        id: replyMatch.reply.id,
        text: analysis.language === "ar" ? replyMatch.reply.replyAr : replyMatch.reply.replyEn,
        score: replyMatch.score,
        matchedKeywords: replyMatch.matchedKeywords,
      } : null,
    });
  }));

  // Process pending webhook events with tenant-aware auto-reply engine
  app.post("/api/ai/process-webhooks", asyncHandler(async (_req, res) => {
    const { processAutoReplies } = await import("./services/autoReplyEngine");
    const results = await processAutoReplies();
    
    res.json({
      processed: results.length,
      results,
    });
  }));

  // Health check endpoint
  app.get("/api/health", asyncHandler(async (_req, res) => {
    const dbCheck = await storage.getSettings().then(() => true).catch(() => false);
    const openaiConfigured = !!process.env.OPENAI_API_KEY;
    const metaConfigured = !!process.env.META_APP_ID && !!process.env.META_APP_SECRET;
    
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      checks: {
        database: dbCheck,
        openai: openaiConfigured,
        meta: metaConfigured,
      },
    });
  }));

  // Two-Factor Authentication API
  app.get("/api/2fa/status", asyncHandler(async (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) {
      return res.status(400).json({ message: "userId query parameter is required" });
    }
    const settings = await storage.getTwoFactorSettings(userId);
    res.json(settings);
  }));

  app.post("/api/2fa/setup", asyncHandler(async (req, res) => {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    
    const crypto = await import('crypto');
    const secret = crypto.randomBytes(20).toString('hex').toUpperCase();
    
    const existing = await storage.getTwoFactorAuth(userId);
    
    if (existing) {
      await storage.updateTwoFactorAuth(userId, { secret, isEnabled: false });
    } else {
      await storage.createTwoFactorAuth({
        userId,
        secret,
        isEnabled: false,
        backupCodes: [],
      });
    }
    
    const issuer = encodeURIComponent('FLUXO');
    const accountName = encodeURIComponent(userId);
    const otpauthUrl = `otpauth://totp/${issuer}:${accountName}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
    
    res.json({
      secret,
      otpauthUrl,
      message: "2FA setup initiated. Scan the QR code with your authenticator app.",
    });
  }));

  app.post("/api/2fa/verify", asyncHandler(async (req, res) => {
    const { userId, code } = req.body;
    if (!userId || !code) {
      return res.status(400).json({ message: "userId and code are required" });
    }
    
    const twoFactor = await storage.getTwoFactorAuth(userId);
    if (!twoFactor) {
      return res.status(404).json({ message: "2FA not set up for this user" });
    }
    
    const isValid = verifyTOTP(twoFactor.secret, code);
    
    if (!isValid) {
      return res.status(400).json({ message: "Invalid verification code", verified: false });
    }
    
    res.json({ verified: true, message: "Code verified successfully" });
  }));

  app.post("/api/2fa/enable", asyncHandler(async (req, res) => {
    const { userId, code } = req.body;
    if (!userId || !code) {
      return res.status(400).json({ message: "userId and code are required" });
    }
    
    const twoFactor = await storage.getTwoFactorAuth(userId);
    if (!twoFactor) {
      return res.status(404).json({ message: "2FA not set up for this user" });
    }
    
    const isValid = verifyTOTP(twoFactor.secret, code);
    
    if (!isValid) {
      return res.status(400).json({ message: "Invalid verification code" });
    }
    
    const crypto = await import('crypto');
    const backupCodes = Array.from({ length: 10 }, () => 
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );
    
    await storage.updateTwoFactorAuth(userId, {
      isEnabled: true,
      backupCodes,
    });
    
    res.json({
      enabled: true,
      backupCodes,
      message: "2FA has been enabled. Save your backup codes in a secure location.",
    });
  }));

  app.post("/api/2fa/disable", asyncHandler(async (req, res) => {
    const { userId, code } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    
    const twoFactor = await storage.getTwoFactorAuth(userId);
    if (!twoFactor) {
      return res.status(404).json({ message: "2FA not set up for this user" });
    }
    
    if (twoFactor.isEnabled && code) {
      const isValid = verifyTOTP(twoFactor.secret, code);
      if (!isValid) {
        const isBackupCode = twoFactor.backupCodes?.includes(code);
        if (!isBackupCode) {
          return res.status(400).json({ message: "Invalid verification code" });
        }
      }
    }
    
    await storage.deleteTwoFactorAuth(userId);
    
    res.json({ disabled: true, message: "2FA has been disabled" });
  }));

  app.post("/api/2fa/backup-codes", asyncHandler(async (req, res) => {
    const { userId, code } = req.body;
    if (!userId || !code) {
      return res.status(400).json({ message: "userId and code are required" });
    }
    
    const twoFactor = await storage.getTwoFactorAuth(userId);
    if (!twoFactor || !twoFactor.isEnabled) {
      return res.status(404).json({ message: "2FA not enabled for this user" });
    }
    
    const isValid = verifyTOTP(twoFactor.secret, code);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid verification code" });
    }
    
    const crypto = await import('crypto');
    const backupCodes = Array.from({ length: 10 }, () => 
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );
    
    await storage.updateTwoFactorAuth(userId, { backupCodes });
    
    res.json({
      backupCodes,
      message: "New backup codes generated. Save them in a secure location.",
    });
  }));

  // Store Insights API - AI Analysis for store pattern detection
  app.get("/api/store-insights", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const insights = await storage.getStoreInsights(userId);
    res.json(insights || null);
  }));

  app.post("/api/store-insights/analyze", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    // Get user's posts and conversations for analysis
    const posts = await storage.getPosts(userId);
    const conversations = await storage.getConversations(userId);
    
    // Run AI analysis
    const analysis = await analyzeStorePatterns(userId, posts, conversations);
    
    // Check if insights exist
    const existing = await storage.getStoreInsights(userId);
    
    if (existing) {
      // Update existing
      const updated = await storage.updateStoreInsights(userId, {
        storeCategory: analysis.storeCategory,
        storeCategoryAr: analysis.storeCategoryAr,
        topQuestions: analysis.topQuestions,
        topQuestionsAr: analysis.topQuestionsAr,
        suggestedKeywords: analysis.suggestedKeywords,
        suggestedKeywordsAr: analysis.suggestedKeywordsAr,
        customerIntents: analysis.customerIntents,
        suggestedReplies: analysis.suggestedReplies,
        analysisStatus: 'completed',
        lastAnalyzedAt: new Date(),
      });
      res.json(updated);
    } else {
      // Create new
      const created = await storage.createStoreInsights({
        userId,
        storeCategory: analysis.storeCategory,
        storeCategoryAr: analysis.storeCategoryAr,
        topQuestions: analysis.topQuestions,
        topQuestionsAr: analysis.topQuestionsAr,
        suggestedKeywords: analysis.suggestedKeywords,
        suggestedKeywordsAr: analysis.suggestedKeywordsAr,
        customerIntents: analysis.customerIntents,
        suggestedReplies: analysis.suggestedReplies,
        analysisStatus: 'completed',
        lastAnalyzedAt: new Date(),
      });
      res.status(201).json(created);
    }
  }));

  // Post-Reply Mappings API - Protected with multi-tenant isolation
  app.get("/api/post-reply-mappings", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const mappings = await storage.getPostReplyMappings(userId);
    res.json(mappings);
  }));

  app.get("/api/post-reply-mappings/by-post/:postId", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const mappings = await storage.getPostReplyMappingsByPost(userId, req.params.postId);
    res.json(mappings);
  }));

  app.post("/api/post-reply-mappings", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { postId, replyId } = req.body;
    
    // Verify postId belongs to the authenticated user
    const post = await storage.getPost(userId, postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found or access denied" });
    }
    
    // Verify replyId belongs to the authenticated user
    const reply = await storage.getReply(userId, replyId);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found or access denied" });
    }
    
    const mappingData = { postId, replyId, userId };
    const result = insertPostReplyMappingSchema.safeParse(mappingData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid mapping data", errors: result.error.errors });
    }
    const mapping = await storage.createPostReplyMapping(result.data);
    res.status(201).json(mapping);
  }));

  app.delete("/api/post-reply-mappings/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const deleted = await storage.deletePostReplyMapping(userId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Mapping not found" });
    }
    res.status(204).send();
  }));

  app.delete("/api/post-reply-mappings/by-post-reply/:postId/:replyId", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { postId, replyId } = req.params;
    
    // Verify postId belongs to the authenticated user
    const post = await storage.getPost(userId, postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found or access denied" });
    }
    
    // Verify replyId belongs to the authenticated user
    const reply = await storage.getReply(userId, replyId);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found or access denied" });
    }
    
    const deleted = await storage.deletePostReplyMappingsByPostAndReply(userId, postId, replyId);
    if (!deleted) {
      return res.status(404).json({ message: "Mapping not found" });
    }
    res.status(204).send();
  }));

  // Testimonials API
  // Public: Get approved testimonials for landing page
  app.get("/api/testimonials/approved", asyncHandler(async (_req, res) => {
    const testimonials = await storage.getApprovedTestimonials();
    res.json(testimonials);
  }));

  // Authenticated: Get current user's testimonials
  app.get("/api/testimonials/my", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const testimonials = await storage.getUserTestimonials(userId);
    res.json(testimonials);
  }));

  // Admin: Get all testimonials
  app.get("/api/testimonials", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    if (!user?.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    const testimonials = await storage.getTestimonials();
    res.json(testimonials);
  }));

  // Authenticated: Submit a testimonial
  app.post("/api/testimonials", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const testimonialData = { ...req.body, userId };
    const result = insertTestimonialSchema.safeParse(testimonialData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid testimonial data", errors: result.error.errors });
    }
    const testimonial = await storage.createTestimonial(result.data);
    res.status(201).json(testimonial);
  }));

  // Admin: Approve a testimonial
  app.patch("/api/testimonials/:id/approve", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    if (!user?.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    const testimonial = await storage.approveTestimonial(req.params.id, userId);
    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    res.json(testimonial);
  }));

  // Admin: Reject a testimonial
  app.patch("/api/testimonials/:id/reject", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    if (!user?.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    const { adminNotes } = req.body;
    const testimonial = await storage.rejectTestimonial(req.params.id, userId, adminNotes);
    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    res.json(testimonial);
  }));

  // Delete a testimonial (owner or admin)
  app.delete("/api/testimonials/:id", isAuthenticated, asyncHandler(async (req: any, res) => {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    const testimonial = await storage.getTestimonial(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    
    // Allow deletion if user is owner or admin
    if (testimonial.userId !== userId && !user?.isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    const deleted = await storage.deleteTestimonial(userId, req.params.id);
    if (!deleted && !user?.isAdmin) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    res.status(204).send();
  }));

  return httpServer;
}

function verifyTOTP(secret: string, code: string): boolean {
  const crypto = require('crypto');
  const period = 30;
  const digits = 6;
  const currentTime = Math.floor(Date.now() / 1000);
  
  for (let window = -1; window <= 1; window++) {
    const timeStep = Math.floor(currentTime / period) + window;
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeBigInt64BE(BigInt(timeStep));
    
    const secretBuffer = Buffer.from(secret, 'hex');
    const hmac = crypto.createHmac('sha1', secretBuffer);
    hmac.update(timeBuffer);
    const hash = hmac.digest();
    
    const offset = hash[hash.length - 1] & 0xf;
    const binary = 
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff);
    
    const otp = (binary % Math.pow(10, digits)).toString().padStart(digits, '0');
    
    if (otp === code) {
      return true;
    }
  }
  
  return false;
}
