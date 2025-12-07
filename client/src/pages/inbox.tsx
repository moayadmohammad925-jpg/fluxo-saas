import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Send, Bot, Globe, Filter, Loader2, MessageSquare } from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Conversation, Message, InsertMessage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function InboxPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");

  const { data: conversations, isLoading: conversationsLoading } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations']
  });

  const { data: messages, isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ['/api/conversations', selectedConversationId, 'messages'],
    queryFn: async () => {
      if (!selectedConversationId) return [];
      const res = await fetch(`/api/conversations/${selectedConversationId}/messages`);
      if (!res.ok) throw new Error('Failed to fetch messages');
      return res.json();
    },
    enabled: !!selectedConversationId
  });

  const sendMessage = useMutation({
    mutationFn: async (data: InsertMessage) => {
      const res = await apiRequest('POST', `/api/conversations/${selectedConversationId}/messages`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations', selectedConversationId, 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      setMessageInput("");
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إرسال الرسالة" : "Failed to send message",
        variant: "destructive",
      });
    }
  });

  const selectedConversation = conversations?.find(c => c.id === selectedConversationId);

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "facebook": return <SiFacebook className="w-4 h-4 text-[#1877F2]" />;
      case "instagram": return <SiInstagram className="w-4 h-4 text-[#E4405F]" />;
      case "messenger": return <SiMessenger className="w-4 h-4 text-[#0084FF]" />;
      default: return null;
    }
  };

  const getSentimentColor = (sentiment: string | null) => {
    switch (sentiment) {
      case "positive": return "bg-chart-2";
      case "negative": return "bg-chart-5";
      default: return "bg-chart-4";
    }
  };

  const filteredConversations = conversations?.filter(conv =>
    conv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.lastMessage || "").toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversationId) return;
    sendMessage.mutate({
      conversationId: selectedConversationId,
      content: messageInput,
      isFromCustomer: false,
      isAiGenerated: false,
    });
  };

  const formatTime = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleTimeString(isRTL ? "ar" : "en", { hour: "2-digit", minute: "2-digit" });
  };

  const formatRelativeTime = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return isRTL ? "الآن" : "now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className={`h-[calc(100vh-64px)] flex ${isRTL ? "font-arabic flex-row-reverse" : ""}`}>
      <div className="w-80 border-e border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold mb-4" data-testid="text-inbox-title">
            {t("inbox.title")}
          </h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t("common.search")}
              className="ps-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-inbox"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 border-b border-border">
          <Button variant="secondary" size="sm" className="flex-1" data-testid="button-filter-all">
            {t("inbox.all")}
          </Button>
          <Button variant="ghost" size="sm" className="flex-1" data-testid="button-filter-unread">
            {t("inbox.unread")}
          </Button>
          <Button variant="ghost" size="icon" data-testid="button-filter">
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          {conversationsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-3 border-b border-border">
                <div className="flex items-start gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              </div>
            ))
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <MessageSquare className="w-12 h-12 text-muted-foreground/50 mb-3" />
              <div className="space-y-1 text-center">
                <p className="font-medium">
                  {isRTL ? "لا توجد محادثات" : "No conversations yet"}
                </p>
                <p className="text-sm text-muted-foreground max-w-xs">
                  {isRTL 
                    ? "قم بربط منصات التواصل الاجتماعي لبدء استقبال المحادثات"
                    : "Connect your social media platforms to start receiving conversations"}
                </p>
              </div>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <div
                key={conv.id}
                className={`p-3 border-b border-border cursor-pointer hover-elevate ${
                  selectedConversationId === conv.id ? "bg-muted" : ""
                }`}
                onClick={() => setSelectedConversationId(conv.id)}
                data-testid={`conversation-${conv.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/20 text-primary">
                        {conv.customerName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1">
                      {getPlatformIcon(conv.platform)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium truncate">{conv.customerName}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatRelativeTime(conv.lastMessageTime)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-muted-foreground truncate flex-1">
                        {conv.lastMessage || (isRTL ? "لا رسائل" : "No messages")}
                      </p>
                      {(conv.unreadCount || 0) > 0 && (
                        <Badge className="w-5 h-5 p-0 flex items-center justify-center text-xs">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className={`w-2 h-2 rounded-full ${getSentimentColor(conv.sentiment)}`} />
                      <Badge variant="outline" className="text-xs gap-1 px-1.5">
                        <Globe className="w-3 h-3" />
                        {conv.language === "ar" ? "AR" : "EN"}
                      </Badge>
                      {conv.isAiHandled && (
                        <Badge variant="secondary" className="text-xs gap-1 px-1.5">
                          <Bot className="w-3 h-3" />
                          AI
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            <div className="p-4 border-b border-border flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {selectedConversation.customerName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-semibold">{selectedConversation.customerName}</h2>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {getPlatformIcon(selectedConversation.platform)}
                    <span className="capitalize">{selectedConversation.platform}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1">
                  <Globe className="w-3 h-3" />
                  {selectedConversation.language === "ar" ? (isRTL ? "عربي" : "Arabic") : (isRTL ? "إنجليزي" : "English")}
                </Badge>
                {selectedConversation.isAiHandled && (
                  <Badge variant="secondary" className="gap-1">
                    <Bot className="w-3 h-3" />
                    {isRTL ? "AI نشط" : "AI Active"}
                  </Badge>
                )}
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4 max-w-2xl mx-auto">
                {messagesLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? "" : "justify-end"}`}>
                      <Skeleton className={`h-16 ${i % 2 === 0 ? "w-48" : "w-56"} rounded-lg`} />
                    </div>
                  ))
                ) : messages?.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    {isRTL ? "لا توجد رسائل" : "No messages yet"}
                  </div>
                ) : (
                  messages?.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isFromCustomer ? "" : "justify-end"}`}
                    >
                      <div
                        className={`max-w-[80%] ${
                          msg.isFromCustomer
                            ? "bg-muted rounded-lg rounded-tl-none"
                            : "bg-primary text-primary-foreground rounded-lg rounded-tr-none"
                        } p-3`}
                      >
                        <p className={`text-sm ${selectedConversation.language === "ar" ? "font-arabic" : ""}`} dir={selectedConversation.language === "ar" ? "rtl" : "ltr"}>
                          {msg.content}
                        </p>
                        <div className={`flex items-center gap-2 mt-1 ${msg.isFromCustomer ? "" : "justify-end"}`}>
                          <span className="text-xs opacity-70">{formatTime(msg.createdAt)}</span>
                          {!msg.isFromCustomer && msg.isAiGenerated && (
                            <Badge variant="secondary" className="text-xs gap-1 px-1 py-0">
                              <Bot className="w-3 h-3" />
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-2 max-w-2xl mx-auto">
                <Input
                  placeholder={t("inbox.typeMessage")}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1"
                  data-testid="input-message"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={sendMessage.isPending || !messageInput.trim()}
                  data-testid="button-send-message"
                >
                  {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            {isRTL ? "اختر محادثة للبدء" : "Select a conversation to start"}
          </div>
        )}
      </div>
    </div>
  );
}
