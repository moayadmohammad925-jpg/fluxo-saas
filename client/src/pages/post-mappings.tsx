import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link2, LinkIcon, MessageSquare, Loader2, Check, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Post, Reply, PostReplyMapping } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function PostMappingsPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const { data: posts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts']
  });

  const { data: replies, isLoading: repliesLoading } = useQuery<Reply[]>({
    queryKey: ['/api/replies']
  });

  const { data: mappings, isLoading: mappingsLoading } = useQuery<PostReplyMapping[]>({
    queryKey: ['/api/post-reply-mappings']
  });

  const createMapping = useMutation({
    mutationFn: async (data: { postId: string; replyId: string }) => {
      const res = await apiRequest('POST', '/api/post-reply-mappings', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/post-reply-mappings'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم ربط الرد بالمنشور" : "Reply linked to post",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في ربط الرد" : "Failed to link reply",
        variant: "destructive",
      });
    }
  });

  const deleteMapping = useMutation({
    mutationFn: async ({ postId, replyId }: { postId: string; replyId: string }) => {
      await apiRequest('DELETE', `/api/post-reply-mappings/by-post-reply/${postId}/${replyId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/post-reply-mappings'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم إلغاء ربط الرد" : "Reply unlinked from post",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إلغاء ربط الرد" : "Failed to unlink reply",
        variant: "destructive",
      });
    }
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "facebook": return <SiFacebook className="w-4 h-4 text-[#1877F2]" />;
      case "instagram": return <SiInstagram className="w-4 h-4 text-[#E4405F]" />;
      case "messenger": return <SiMessenger className="w-4 h-4 text-[#0084FF]" />;
      default: return null;
    }
  };

  const isReplyLinked = (postId: string, replyId: string) => {
    return mappings?.some(m => m.postId === postId && m.replyId === replyId) || false;
  };

  const getLinkedRepliesCount = (postId: string) => {
    return mappings?.filter(m => m.postId === postId).length || 0;
  };

  const handleToggleMapping = (postId: string, replyId: string) => {
    if (isReplyLinked(postId, replyId)) {
      deleteMapping.mutate({ postId, replyId });
    } else {
      createMapping.mutate({ postId, replyId });
    }
  };

  const isLoading = postsLoading || repliesLoading || mappingsLoading;
  const activePosts = posts?.filter(p => p.status === 'active') || [];
  const activeReplies = replies?.filter(r => r.isActive) || [];
  const selectedPost = posts?.find(p => p.id === selectedPostId);

  if (isLoading) {
    return (
      <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[500px]" />
          <Skeleton className="h-[500px]" />
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-mappings-title">
          {isRTL ? "ربط الردود بالمنشورات" : "Post-Reply Mappings"}
        </h1>
        <p className="text-muted-foreground">
          {isRTL 
            ? "حدد منشورًا ثم اختر الردود التي سيتم استخدامها للرد التلقائي"
            : "Select a post, then choose which replies will be used for auto-reply"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              {isRTL ? "المنشورات النشطة" : "Active Posts"}
              <Badge variant="secondary" className="text-xs">{activePosts.length}</Badge>
            </h2>
          </div>
          <ScrollArea className="flex-1 max-h-[500px]">
            {activePosts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{isRTL ? "لا توجد منشورات نشطة" : "No active posts"}</p>
                <p className="text-sm mt-1">{isRTL ? "أضف منشورات من صفحة المنشورات" : "Add posts from the Posts page"}</p>
              </div>
            ) : (
              <div className="p-2 space-y-2">
                {activePosts.map((post) => {
                  const linkedCount = getLinkedRepliesCount(post.id);
                  const isSelected = selectedPostId === post.id;
                  return (
                    <div
                      key={post.id}
                      className={`p-3 rounded-md cursor-pointer transition-colors ${
                        isSelected 
                          ? "bg-primary/10 border border-primary/30" 
                          : "hover-elevate"
                      }`}
                      onClick={() => setSelectedPostId(post.id)}
                      data-testid={`post-item-${post.id}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {getPlatformIcon(post.platform)}
                          <span className="text-sm font-medium truncate">{post.content.substring(0, 50)}...</span>
                        </div>
                        {linkedCount > 0 && (
                          <Badge variant="default" className="shrink-0">
                            <Link2 className="w-3 h-3 mr-1" />
                            {linkedCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </Card>

        <Card className="flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              {isRTL ? "الردود المتاحة" : "Available Replies"}
              <Badge variant="secondary" className="text-xs">{activeReplies.length}</Badge>
            </h2>
            {selectedPost && (
              <p className="text-sm text-muted-foreground mt-1">
                {isRTL ? "ربط الردود بـ: " : "Linking replies to: "}
                <span className="font-medium">{selectedPost.content.substring(0, 30)}...</span>
              </p>
            )}
          </div>
          <ScrollArea className="flex-1 max-h-[500px]">
            {!selectedPostId ? (
              <div className="p-8 text-center text-muted-foreground">
                <LinkIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{isRTL ? "اختر منشورًا أولاً" : "Select a post first"}</p>
                <p className="text-sm mt-1">{isRTL ? "ثم اختر الردود لربطها" : "Then select replies to link"}</p>
              </div>
            ) : activeReplies.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{isRTL ? "لا توجد ردود متاحة" : "No replies available"}</p>
                <p className="text-sm mt-1">{isRTL ? "أضف ردود من صفحة الردود" : "Add replies from the Replies page"}</p>
              </div>
            ) : (
              <div className="p-2 space-y-2">
                {activeReplies.map((reply) => {
                  const linked = isReplyLinked(selectedPostId, reply.id);
                  const isPending = createMapping.isPending || deleteMapping.isPending;
                  return (
                    <div
                      key={reply.id}
                      className={`p-3 rounded-md transition-colors ${
                        linked 
                          ? "bg-primary/10 border border-primary/30" 
                          : "hover-elevate"
                      }`}
                      data-testid={`reply-item-${reply.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={linked}
                          onCheckedChange={() => handleToggleMapping(selectedPostId, reply.id)}
                          disabled={isPending}
                          className="mt-1"
                          data-testid={`checkbox-reply-${reply.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {reply.sentiment && (
                              <Badge variant="outline" className="text-xs">
                                {reply.sentiment}
                              </Badge>
                            )}
                            {linked && (
                              <Badge variant="default" className="text-xs">
                                <Check className="w-3 h-3 mr-1" />
                                {isRTL ? "مرتبط" : "Linked"}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm">
                            <span className="font-medium">{isRTL ? "AR: " : "EN: "}</span>
                            {isRTL ? reply.replyAr : reply.replyEn}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            <span className="font-medium">{isRTL ? "EN: " : "AR: "}</span>
                            {isRTL ? reply.replyEn : reply.replyAr}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </Card>
      </div>

      {selectedPostId && mappings && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">
            {isRTL ? "ملخص الربط" : "Mapping Summary"}
          </h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">{isRTL ? "المنشورات:" : "Posts:"}</span>
              <Badge variant="secondary">{activePosts.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">{isRTL ? "الردود:" : "Replies:"}</span>
              <Badge variant="secondary">{activeReplies.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">{isRTL ? "الروابط الإجمالية:" : "Total Links:"}</span>
              <Badge variant="default">{mappings.length}</Badge>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
