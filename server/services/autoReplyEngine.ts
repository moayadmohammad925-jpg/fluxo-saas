import { storage } from "../storage";
import { analyzeText, findBestReply, sendMetaReply } from "./aiProcessor";
import type { WebhookEvent, PlatformConnection, Reply } from "@shared/schema";

export interface AutoReplyResult {
  eventId: string;
  success: boolean;
  userId?: string;
  replyId?: string;
  replySent?: boolean;
  replyText?: string;
  error?: string;
}

interface MetaWebhookPayload {
  entry?: Array<{
    id?: string;
    messaging?: Array<{
      sender?: { id?: string };
      recipient?: { id?: string };
      message?: { text?: string; mid?: string };
    }>;
    changes?: Array<{
      field?: string;
      value?: {
        item?: string;
        verb?: string;
        post_id?: string;
        comment_id?: string;
        from?: { id?: string; name?: string };
        message?: string;
        parent_id?: string;
      };
    }>;
  }>;
  object?: string;
}

function extractPageIdFromWebhook(event: WebhookEvent): string | null {
  const payload = event.payload as MetaWebhookPayload;
  
  if (payload?.entry?.[0]?.id) {
    return payload.entry[0].id;
  }
  
  if (payload?.entry?.[0]?.messaging?.[0]?.recipient?.id) {
    return payload.entry[0].messaging[0].recipient.id;
  }
  
  return null;
}

function extractSenderIdFromWebhook(event: WebhookEvent): string | null {
  const payload = event.payload as MetaWebhookPayload;
  
  if (payload?.entry?.[0]?.messaging?.[0]?.sender?.id) {
    return payload.entry[0].messaging[0].sender.id;
  }
  
  if (payload?.entry?.[0]?.changes?.[0]?.value?.from?.id) {
    return payload.entry[0].changes[0].value.from.id;
  }
  
  return null;
}

function extractMessageTextFromWebhook(event: WebhookEvent): string | null {
  const payload = event.payload as MetaWebhookPayload;
  
  if (payload?.entry?.[0]?.messaging?.[0]?.message?.text) {
    return payload.entry[0].messaging[0].message.text;
  }
  
  if (payload?.entry?.[0]?.changes?.[0]?.value?.message) {
    return payload.entry[0].changes[0].value.message;
  }
  
  return null;
}

function extractPostIdFromWebhook(event: WebhookEvent): string | null {
  const payload = event.payload as MetaWebhookPayload;
  
  if (payload?.entry?.[0]?.changes?.[0]?.value?.post_id) {
    return payload.entry[0].changes[0].value.post_id;
  }
  
  return null;
}

async function findReplyForPost(
  userId: string,
  postId: string,
  messageText: string
): Promise<Reply | null> {
  const mappings = await storage.getPostReplyMappingsByPost(userId, postId);
  
  if (mappings.length === 0) {
    return null;
  }
  
  const analysis = await analyzeText(messageText);
  
  for (const mapping of mappings) {
    const reply = await storage.getReply(userId, mapping.replyId);
    if (reply && reply.isActive) {
      const replyKeywords = analysis.language === "ar" 
        ? (reply.keywordsAr || [])
        : (reply.keywordsEn || []);
      
      const hasMatch = analysis.keywords.some(kw =>
        replyKeywords.some(rk => rk.toLowerCase().includes(kw.toLowerCase()))
      );
      
      if (hasMatch || mappings.length === 1) {
        return reply;
      }
    }
  }
  
  const firstMapping = mappings[0];
  const firstReply = await storage.getReply(userId, firstMapping.replyId);
  return firstReply && firstReply.isActive ? firstReply : null;
}

export async function processAutoReplies(forUserId?: string): Promise<AutoReplyResult[]> {
  const results: AutoReplyResult[] = [];
  
  const pendingEvents = await storage.getWebhookEventsByStatus("pending");
  
  for (const event of pendingEvents.slice(0, 10)) {
    // If a userId is specified, only process events for that user's pages
    if (forUserId) {
      const pageId = extractPageIdFromWebhook(event);
      if (pageId) {
        const connection = await storage.getPlatformConnectionByPageId(pageId);
        if (!connection || connection.userId !== forUserId) {
          // Skip events not belonging to this user
          continue;
        }
      } else {
        // Can't determine ownership, skip
        continue;
      }
    }
    
    const result = await processSingleEvent(event);
    results.push(result);
  }
  
  return results;
}

async function processSingleEvent(event: WebhookEvent): Promise<AutoReplyResult> {
  try {
    const pageId = extractPageIdFromWebhook(event);
    if (!pageId) {
      await storage.updateWebhookEvent(event.id, {
        status: "failed",
        errorMessage: "Could not extract page ID from webhook payload",
      });
      return {
        eventId: event.id,
        success: false,
        error: "Could not extract page ID from webhook payload",
      };
    }

    const platformConnection = await storage.getPlatformConnectionByPageId(pageId);
    if (!platformConnection) {
      await storage.updateWebhookEvent(event.id, {
        status: "failed",
        errorMessage: `No platform connection found for page ID: ${pageId}`,
      });
      return {
        eventId: event.id,
        success: false,
        error: `No platform connection found for page ID: ${pageId}`,
      };
    }

    const userId = platformConnection.userId;
    const senderId = extractSenderIdFromWebhook(event);
    const messageText = extractMessageTextFromWebhook(event);

    if (!messageText) {
      await storage.updateWebhookEvent(event.id, {
        status: "processed",
        processedAt: new Date(),
      });
      return {
        eventId: event.id,
        success: true,
        userId,
        replySent: false,
        error: "No message text found in webhook",
      };
    }

    if (!senderId) {
      await storage.updateWebhookEvent(event.id, {
        status: "processed",
        processedAt: new Date(),
      });
      return {
        eventId: event.id,
        success: true,
        userId,
        replySent: false,
        error: "No sender ID found in webhook",
      };
    }

    let selectedReply: Reply | null = null;
    
    const externalPostId = extractPostIdFromWebhook(event);
    if (externalPostId) {
      // Fetch post scoped by userId to ensure tenant isolation
      const post = await storage.getPostByExternalPostId(userId, externalPostId);
      if (post && post.userId === userId) {
        // Double-check tenant ownership before using post data
        selectedReply = await findReplyForPost(userId, post.id, messageText);
      }
    }

    if (!selectedReply) {
      const analysis = await analyzeText(messageText);
      const match = await findBestReply(userId, analysis);
      selectedReply = match?.reply || null;
    }

    if (!selectedReply) {
      await storage.updateWebhookEvent(event.id, {
        status: "processed",
        processedAt: new Date(),
      });
      return {
        eventId: event.id,
        success: true,
        userId,
        replySent: false,
        error: "No matching reply template found",
      };
    }

    const analysis = await analyzeText(messageText);
    const replyText = analysis.language === "ar" 
      ? selectedReply.replyAr 
      : selectedReply.replyEn;

    if (!replyText) {
      await storage.updateWebhookEvent(event.id, {
        status: "processed",
        processedAt: new Date(),
      });
      return {
        eventId: event.id,
        success: true,
        userId,
        replyId: selectedReply.id,
        replySent: false,
        error: "Reply template has no text for detected language",
      };
    }

    if (!platformConnection.pageAccessToken) {
      await storage.updateWebhookEvent(event.id, {
        status: "processed",
        processedAt: new Date(),
      });
      return {
        eventId: event.id,
        success: true,
        userId,
        replyId: selectedReply.id,
        replySent: false,
        error: "No page access token available",
      };
    }

    const replySent = await sendMetaReply(
      platformConnection.platform,
      senderId,
      replyText,
      platformConnection.pageAccessToken
    );

    await storage.updateWebhookEvent(event.id, {
      status: replySent ? "processed" : "failed",
      processedAt: new Date(),
      errorMessage: replySent ? undefined : "Failed to send reply via Meta API",
    });

    return {
      eventId: event.id,
      success: true,
      userId,
      replyId: selectedReply.id,
      replySent,
      replyText,
    };

  } catch (error) {
    console.error("Error processing webhook event:", error);
    
    await storage.updateWebhookEvent(event.id, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });

    return {
      eventId: event.id,
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
