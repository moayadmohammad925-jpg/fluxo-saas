import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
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
} from "@shared/schema";

// Async handler wrapper to catch errors and forward to error middleware
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => 
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Posts API
  app.get("/api/posts", asyncHandler(async (_req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  }));

  app.get("/api/posts/:id", asyncHandler(async (req, res) => {
    const post = await storage.getPost(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  }));

  app.post("/api/posts", asyncHandler(async (req, res) => {
    const result = insertPostSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid post data", errors: result.error.errors });
    }
    const post = await storage.createPost(result.data);
    res.status(201).json(post);
  }));

  app.patch("/api/posts/:id", asyncHandler(async (req, res) => {
    const post = await storage.updatePost(req.params.id, req.body);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  }));

  app.delete("/api/posts/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deletePost(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(204).send();
  }));

  // Replies API
  app.get("/api/replies", asyncHandler(async (_req, res) => {
    const replies = await storage.getReplies();
    res.json(replies);
  }));

  app.get("/api/replies/:id", asyncHandler(async (req, res) => {
    const reply = await storage.getReply(req.params.id);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  }));

  app.post("/api/replies", asyncHandler(async (req, res) => {
    const result = insertReplySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid reply data", errors: result.error.errors });
    }
    const reply = await storage.createReply(result.data);
    res.status(201).json(reply);
  }));

  app.patch("/api/replies/:id", asyncHandler(async (req, res) => {
    const reply = await storage.updateReply(req.params.id, req.body);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  }));

  app.delete("/api/replies/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deleteReply(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.status(204).send();
  }));

  // Keywords API
  app.get("/api/keywords", asyncHandler(async (_req, res) => {
    const keywords = await storage.getKeywords();
    res.json(keywords);
  }));

  app.get("/api/keywords/:id", asyncHandler(async (req, res) => {
    const keyword = await storage.getKeyword(req.params.id);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  }));

  app.post("/api/keywords", asyncHandler(async (req, res) => {
    const result = insertKeywordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid keyword data", errors: result.error.errors });
    }
    const keyword = await storage.createKeyword(result.data);
    res.status(201).json(keyword);
  }));

  app.patch("/api/keywords/:id", asyncHandler(async (req, res) => {
    const keyword = await storage.updateKeyword(req.params.id, req.body);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  }));

  app.delete("/api/keywords/:id", asyncHandler(async (req, res) => {
    const deleted = await storage.deleteKeyword(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.status(204).send();
  }));

  // Conversations API
  app.get("/api/conversations", asyncHandler(async (_req, res) => {
    const conversations = await storage.getConversations();
    res.json(conversations);
  }));

  app.get("/api/conversations/:id", asyncHandler(async (req, res) => {
    const conversation = await storage.getConversation(req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  }));

  app.post("/api/conversations", asyncHandler(async (req, res) => {
    const result = insertConversationSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid conversation data", errors: result.error.errors });
    }
    const conversation = await storage.createConversation(result.data);
    res.status(201).json(conversation);
  }));

  app.patch("/api/conversations/:id", asyncHandler(async (req, res) => {
    const conversation = await storage.updateConversation(req.params.id, req.body);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  }));

  app.get("/api/conversations/:id/messages", asyncHandler(async (req, res) => {
    const messages = await storage.getMessages(req.params.id);
    res.json(messages);
  }));

  app.post("/api/conversations/:id/messages", asyncHandler(async (req, res) => {
    const messageData = { ...req.body, conversationId: req.params.id };
    const result = insertMessageSchema.safeParse(messageData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid message data", errors: result.error.errors });
    }
    const message = await storage.createMessage(result.data);
    res.status(201).json(message);
  }));

  // Analytics API
  app.get("/api/analytics", asyncHandler(async (_req, res) => {
    const analytics = await storage.getAnalytics();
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

  return httpServer;
}
