import { storage } from "../storage";
import type { PlatformConnection, InsertPost, InsertConversation, InsertMessage } from "@shared/schema";

const META_GRAPH_API_VERSION = "v18.0";
const META_GRAPH_API_BASE = `https://graph.facebook.com/${META_GRAPH_API_VERSION}`;

interface MetaApiError {
  error?: {
    message: string;
    type: string;
    code: number;
    fbtrace_id?: string;
  };
}

interface MetaPagePost {
  id: string;
  message?: string;
  story?: string;
  full_picture?: string;
  permalink_url?: string;
  created_time: string;
  attachments?: {
    data: Array<{
      type: string;
      media_type?: string;
      url?: string;
    }>;
  };
  comments?: {
    summary?: {
      total_count: number;
    };
  };
  likes?: {
    summary?: {
      total_count: number;
    };
  };
  shares?: {
    count: number;
  };
}

interface MetaInstagramMedia {
  id: string;
  caption?: string;
  media_type: string;
  media_url?: string;
  permalink?: string;
  timestamp: string;
  thumbnail_url?: string;
  comments_count?: number;
  like_count?: number;
}

interface MetaConversation {
  id: string;
  link?: string;
  updated_time?: string;
  participants?: {
    data: Array<{
      id: string;
      name: string;
      email?: string;
    }>;
  };
  messages?: {
    data: Array<{
      id: string;
      message: string;
      from: {
        id: string;
        name: string;
      };
      created_time: string;
    }>;
  };
}

export interface SyncResult {
  success: boolean;
  platform: string;
  postsCreated: number;
  postsUpdated: number;
  conversationsCreated: number;
  messagesCreated: number;
  errors: string[];
}

async function fetchWithErrorHandling<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    const data = await response.json() as T & MetaApiError;
    
    if (data.error) {
      console.error(`Meta API Error: ${data.error.message}`);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error(`Fetch error: ${error instanceof Error ? error.message : "Unknown error"}`);
    return null;
  }
}

export async function fetchFacebookPosts(
  connection: PlatformConnection,
  limit: number = 25
): Promise<MetaPagePost[]> {
  if (!connection.pageAccessToken || !connection.pageId) {
    console.error("Missing page access token or page ID");
    return [];
  }

  const fields = "id,message,story,full_picture,permalink_url,created_time,attachments{type,media_type,url},comments.summary(true),likes.summary(true),shares";
  const url = `${META_GRAPH_API_BASE}/${connection.pageId}/posts?fields=${fields}&limit=${limit}&access_token=${connection.pageAccessToken}`;

  const data = await fetchWithErrorHandling<{ data: MetaPagePost[] }>(url);
  return data?.data || [];
}

export async function fetchInstagramMedia(
  connection: PlatformConnection,
  limit: number = 25
): Promise<MetaInstagramMedia[]> {
  if (!connection.pageAccessToken || !connection.instagramAccountId) {
    console.error("Missing page access token or Instagram account ID");
    return [];
  }

  const fields = "id,caption,media_type,media_url,permalink,timestamp,thumbnail_url,comments_count,like_count";
  const url = `${META_GRAPH_API_BASE}/${connection.instagramAccountId}/media?fields=${fields}&limit=${limit}&access_token=${connection.pageAccessToken}`;

  const data = await fetchWithErrorHandling<{ data: MetaInstagramMedia[] }>(url);
  return data?.data || [];
}

export async function fetchMessengerConversations(
  connection: PlatformConnection,
  limit: number = 25
): Promise<MetaConversation[]> {
  if (!connection.pageAccessToken || !connection.pageId) {
    console.error("Missing page access token or page ID");
    return [];
  }

  const fields = "id,link,updated_time,participants,messages.limit(10){id,message,from,created_time}";
  const url = `${META_GRAPH_API_BASE}/${connection.pageId}/conversations?fields=${fields}&limit=${limit}&access_token=${connection.pageAccessToken}`;

  const data = await fetchWithErrorHandling<{ data: MetaConversation[] }>(url);
  return data?.data || [];
}

export async function syncFacebookPosts(
  connection: PlatformConnection
): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    platform: "facebook",
    postsCreated: 0,
    postsUpdated: 0,
    conversationsCreated: 0,
    messagesCreated: 0,
    errors: [],
  };

  try {
    const posts = await fetchFacebookPosts(connection);
    
    for (const fbPost of posts) {
      const existingPost = await storage.getPostByExternalPostId(connection.userId, fbPost.id);
      
      const mediaType = fbPost.attachments?.data?.[0]?.media_type || 
                        (fbPost.full_picture ? "image" : undefined);
      
      const postData: InsertPost = {
        userId: connection.userId,
        platform: "facebook",
        postId: fbPost.id,
        content: fbPost.message || fbPost.story || "",
        mediaUrl: fbPost.full_picture,
        mediaType,
        status: "active",
        commentsCount: fbPost.comments?.summary?.total_count || 0,
        likesCount: fbPost.likes?.summary?.total_count || 0,
        fetchedAt: new Date(),
      };

      if (existingPost) {
        await storage.updatePost(connection.userId, existingPost.id, {
          commentsCount: postData.commentsCount,
          likesCount: postData.likesCount,
          fetchedAt: postData.fetchedAt,
        });
        result.postsUpdated++;
      } else {
        await storage.createPost(postData);
        result.postsCreated++;
      }
    }

    await storage.updatePlatformConnection(connection.id, {
      lastSyncAt: new Date(),
      lastError: null,
    });

  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Unknown error");
    
    await storage.updatePlatformConnection(connection.id, {
      lastError: error instanceof Error ? error.message : "Unknown error",
    });
  }

  return result;
}

export async function syncInstagramPosts(
  connection: PlatformConnection
): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    platform: "instagram",
    postsCreated: 0,
    postsUpdated: 0,
    conversationsCreated: 0,
    messagesCreated: 0,
    errors: [],
  };

  try {
    const media = await fetchInstagramMedia(connection);
    
    for (const igMedia of media) {
      const existingPost = await storage.getPostByExternalPostId(connection.userId, igMedia.id);
      
      const mediaType = igMedia.media_type?.toLowerCase() || "image";
      
      const postData: InsertPost = {
        userId: connection.userId,
        platform: "instagram",
        postId: igMedia.id,
        content: igMedia.caption || "",
        mediaUrl: igMedia.media_url || igMedia.thumbnail_url,
        mediaType,
        status: "active",
        commentsCount: igMedia.comments_count || 0,
        likesCount: igMedia.like_count || 0,
        fetchedAt: new Date(),
      };

      if (existingPost) {
        await storage.updatePost(connection.userId, existingPost.id, {
          commentsCount: postData.commentsCount,
          likesCount: postData.likesCount,
          fetchedAt: postData.fetchedAt,
        });
        result.postsUpdated++;
      } else {
        await storage.createPost(postData);
        result.postsCreated++;
      }
    }

    await storage.updatePlatformConnection(connection.id, {
      lastSyncAt: new Date(),
      lastError: null,
    });

  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Unknown error");
    
    await storage.updatePlatformConnection(connection.id, {
      lastError: error instanceof Error ? error.message : "Unknown error",
    });
  }

  return result;
}

export async function syncMessengerConversations(
  connection: PlatformConnection
): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    platform: "messenger",
    postsCreated: 0,
    postsUpdated: 0,
    conversationsCreated: 0,
    messagesCreated: 0,
    errors: [],
  };

  try {
    const conversations = await fetchMessengerConversations(connection);
    
    for (const conv of conversations) {
      const participant = conv.participants?.data?.find(p => p.id !== connection.pageId);
      if (!participant) continue;

      const lastMessage = conv.messages?.data?.[0];
      
      const existingConv = await storage.getConversationByExternalId(connection.userId, conv.id);
      
      const conversationData: InsertConversation = {
        userId: connection.userId,
        platform: "messenger",
        externalId: conv.id,
        customerName: participant.name || "Unknown",
        customerId: participant.id,
        lastMessage: lastMessage?.message,
        lastMessageTime: conv.updated_time ? new Date(conv.updated_time) : new Date(),
        status: "open",
        language: "en",
        unreadCount: 0,
      };

      let conversation;
      if (existingConv) {
        conversation = await storage.updateConversation(connection.userId, existingConv.id, {
          lastMessage: conversationData.lastMessage,
          lastMessageTime: conversationData.lastMessageTime,
        });
        if (!conversation) {
          conversation = existingConv;
        }
      } else {
        conversation = await storage.createConversation(conversationData);
        result.conversationsCreated++;
      }

      if (conv.messages?.data) {
        for (const msg of conv.messages.data) {
          const existingMsg = await storage.getMessageByExternalId(connection.userId, msg.id);
          if (existingMsg) continue;

          const isFromCustomer = msg.from.id !== connection.pageId;
          
          const messageData: InsertMessage = {
            userId: connection.userId,
            conversationId: conversation.id,
            externalId: msg.id,
            content: msg.message,
            isFromCustomer,
            isAiGenerated: false,
          };

          await storage.createMessage(messageData);
          result.messagesCreated++;
        }
      }
    }

    await storage.updatePlatformConnection(connection.id, {
      lastSyncAt: new Date(),
      lastError: null,
    });

  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Unknown error");
    
    await storage.updatePlatformConnection(connection.id, {
      lastError: error instanceof Error ? error.message : "Unknown error",
    });
  }

  return result;
}

export async function syncAllPlatforms(userId: string): Promise<SyncResult[]> {
  const results: SyncResult[] = [];
  
  const connections = await storage.getPlatformConnections(userId);
  
  for (const connection of connections) {
    if (!connection.isConnected) continue;
    
    if (connection.platform === "facebook") {
      const result = await syncFacebookPosts(connection);
      results.push(result);
    } else if (connection.platform === "instagram") {
      const result = await syncInstagramPosts(connection);
      results.push(result);
    } else if (connection.platform === "messenger") {
      const result = await syncMessengerConversations(connection);
      results.push(result);
    }
  }
  
  return results;
}

export async function refreshAccessToken(
  connection: PlatformConnection
): Promise<boolean> {
  if (!connection.accessToken) {
    return false;
  }

  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  
  if (!appId || !appSecret) {
    console.error("Meta app credentials not configured");
    return false;
  }

  try {
    const url = `${META_GRAPH_API_BASE}/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${connection.accessToken}`;
    
    const response = await fetch(url);
    const data = await response.json() as { access_token?: string; expires_in?: number } & MetaApiError;
    
    if (data.error) {
      console.error(`Token refresh error: ${data.error.message}`);
      await storage.updatePlatformConnection(connection.id, {
        lastError: `Token refresh failed: ${data.error.message}`,
      });
      return false;
    }
    
    if (data.access_token) {
      const expiresAt = data.expires_in 
        ? new Date(Date.now() + data.expires_in * 1000) 
        : undefined;
      
      await storage.updatePlatformConnection(connection.id, {
        accessToken: data.access_token,
        tokenExpiresAt: expiresAt,
        lastError: null,
      });
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`Token refresh exception: ${error instanceof Error ? error.message : "Unknown error"}`);
    return false;
  }
}

export async function validateConnection(
  connection: PlatformConnection
): Promise<{ valid: boolean; error?: string }> {
  if (!connection.pageAccessToken) {
    return { valid: false, error: "No page access token" };
  }

  try {
    const url = `${META_GRAPH_API_BASE}/me?access_token=${connection.pageAccessToken}`;
    const response = await fetch(url);
    const data = await response.json() as { id?: string; name?: string } & MetaApiError;
    
    if (data.error) {
      return { valid: false, error: data.error.message };
    }
    
    return { valid: true };
  } catch (error) {
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}
