import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertPostSchema,
  insertReplySchema,
  insertKeywordSchema,
  insertConversationSchema,
  insertMessageSchema,
  settingsSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/posts", async (_req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.get("/api/posts/:id", async (req, res) => {
    const post = await storage.getPost(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  });

  app.post("/api/posts", async (req, res) => {
    const result = insertPostSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid post data", errors: result.error.errors });
    }
    const post = await storage.createPost(result.data);
    res.status(201).json(post);
  });

  app.patch("/api/posts/:id", async (req, res) => {
    const post = await storage.updatePost(req.params.id, req.body);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  });

  app.delete("/api/posts/:id", async (req, res) => {
    const deleted = await storage.deletePost(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(204).send();
  });

  app.get("/api/replies", async (_req, res) => {
    const replies = await storage.getReplies();
    res.json(replies);
  });

  app.get("/api/replies/:id", async (req, res) => {
    const reply = await storage.getReply(req.params.id);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  });

  app.post("/api/replies", async (req, res) => {
    const result = insertReplySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid reply data", errors: result.error.errors });
    }
    const reply = await storage.createReply(result.data);
    res.status(201).json(reply);
  });

  app.patch("/api/replies/:id", async (req, res) => {
    const reply = await storage.updateReply(req.params.id, req.body);
    if (!reply) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.json(reply);
  });

  app.delete("/api/replies/:id", async (req, res) => {
    const deleted = await storage.deleteReply(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Reply not found" });
    }
    res.status(204).send();
  });

  app.get("/api/keywords", async (_req, res) => {
    const keywords = await storage.getKeywords();
    res.json(keywords);
  });

  app.get("/api/keywords/:id", async (req, res) => {
    const keyword = await storage.getKeyword(req.params.id);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  });

  app.post("/api/keywords", async (req, res) => {
    const result = insertKeywordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid keyword data", errors: result.error.errors });
    }
    const keyword = await storage.createKeyword(result.data);
    res.status(201).json(keyword);
  });

  app.patch("/api/keywords/:id", async (req, res) => {
    const keyword = await storage.updateKeyword(req.params.id, req.body);
    if (!keyword) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.json(keyword);
  });

  app.delete("/api/keywords/:id", async (req, res) => {
    const deleted = await storage.deleteKeyword(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Keyword not found" });
    }
    res.status(204).send();
  });

  app.get("/api/conversations", async (_req, res) => {
    const conversations = await storage.getConversations();
    res.json(conversations);
  });

  app.get("/api/conversations/:id", async (req, res) => {
    const conversation = await storage.getConversation(req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  });

  app.post("/api/conversations", async (req, res) => {
    const result = insertConversationSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid conversation data", errors: result.error.errors });
    }
    const conversation = await storage.createConversation(result.data);
    res.status(201).json(conversation);
  });

  app.patch("/api/conversations/:id", async (req, res) => {
    const conversation = await storage.updateConversation(req.params.id, req.body);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    res.json(conversation);
  });

  app.get("/api/conversations/:id/messages", async (req, res) => {
    const messages = await storage.getMessages(req.params.id);
    res.json(messages);
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    const messageData = { ...req.body, conversationId: req.params.id };
    const result = insertMessageSchema.safeParse(messageData);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid message data", errors: result.error.errors });
    }
    const message = await storage.createMessage(result.data);
    res.status(201).json(message);
  });

  app.get("/api/analytics", async (_req, res) => {
    const analytics = await storage.getAnalytics();
    res.json(analytics);
  });

  app.get("/api/settings", async (_req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.patch("/api/settings", async (req, res) => {
    const result = settingsSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid settings data", errors: result.error.errors });
    }
    const settings = await storage.updateSettings(result.data);
    res.json(settings);
  });

  return httpServer;
}
