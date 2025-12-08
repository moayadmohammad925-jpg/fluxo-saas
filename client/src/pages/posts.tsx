import { useLanguage } from "@/lib/language-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, MessageSquare, Heart, Eye, Pause, Play, Loader2, FileText, Sparkles, MoreHorizontal, Trash2, Edit, Link2, X, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Post, InsertPost, Reply, PostReplyMapping } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function PostsPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPostPlatform, setNewPostPlatform] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const { data: posts, isLoading: postsLoading, error: postsError } = useQuery<Post[]>({
    queryKey: ['/api/posts']
  });

  const { data: replies, isLoading: repliesLoading } = useQuery<Reply[]>({
    queryKey: ['/api/replies']
  });

  const { data: mappings } = useQuery<PostReplyMapping[]>({
    queryKey: ['/api/post-reply-mappings']
  });

  const createPost = useMutation({
    mutationFn: async (data: Omit<InsertPost, 'userId'>) => {
      const res = await apiRequest('POST', '/api/posts', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setIsDialogOpen(false);
      setNewPostPlatform("");
      setNewPostContent("");
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم إضافة المنشور" : "Post added successfully",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إضافة المنشور" : "Failed to add post",
        variant: "destructive",
      });
    }
  });

  const togglePostStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const newStatus = status === "active" ? "paused" : "active";
      const res = await apiRequest('PATCH', `/api/posts/${id}`, { status: newStatus });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    }
  });

  const createMapping = useMutation({
    mutationFn: async ({ postId, replyId }: { postId: string; replyId: string }) => {
      const res = await apiRequest('POST', '/api/post-reply-mappings', { postId, replyId, isActive: true });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/post-reply-mappings'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم ربط الرد بالمنشور" : "Reply assigned to post",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في ربط الرد" : "Failed to assign reply",
        variant: "destructive",
      });
    }
  });

  const deleteMapping = useMutation({
    mutationFn: async ({ postId, replyId }: { postId: string; replyId: string }) => {
      const res = await apiRequest('DELETE', `/api/post-reply-mappings/by-post-reply/${postId}/${replyId}`);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/post-reply-mappings'] });
      toast({
        title: isRTL ? "تم بنجاح" : "Success",
        description: isRTL ? "تم إزالة الربط" : "Reply unassigned",
      });
    },
    onError: () => {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "فشل في إزالة الربط" : "Failed to unassign reply",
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

  const filteredPosts = posts?.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = platformFilter === "all" || post.platform === platformFilter;
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    return matchesSearch && matchesPlatform && matchesStatus;
  }) || [];

  const activeReplies = replies?.filter(reply => reply.isActive) || [];

  const getPostMappings = (postId: string) => {
    return mappings?.filter(m => m.postId === postId) || [];
  };

  const getReplyMappings = (replyId: string) => {
    return mappings?.filter(m => m.replyId === replyId) || [];
  };

  const isReplyMappedToPost = (postId: string, replyId: string) => {
    return mappings?.some(m => m.postId === postId && m.replyId === replyId) || false;
  };

  const handleReplyClick = (replyId: string) => {
    if (!selectedPostId) {
      toast({
        title: isRTL ? "اختر منشور أولاً" : "Select a post first",
        description: isRTL ? "انقر على منشور لتحديده ثم اختر قالب الرد" : "Click on a post to select it, then choose a reply template",
      });
      return;
    }

    const isMapped = isReplyMappedToPost(selectedPostId, replyId);
    if (isMapped) {
      deleteMapping.mutate({ postId: selectedPostId, replyId });
    } else {
      createMapping.mutate({ postId: selectedPostId, replyId });
    }
  };

  const handlePostClick = (postId: string) => {
    setSelectedPostId(selectedPostId === postId ? null : postId);
  };

  const handleSavePost = () => {
    if (!newPostPlatform || !newPostContent) {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "يرجى ملء جميع الحقول" : "Please fill all fields",
        variant: "destructive",
      });
      return;
    }
    createPost.mutate({
      platform: newPostPlatform,
      content: newPostContent,
      status: "active",
    });
  };

  if (postsError) {
    return (
      <div className="p-6 text-center text-destructive">
        {isRTL ? "خطأ في تحميل المنشورات" : "Error loading posts"}
      </div>
    );
  }

  return (
    <div className={`h-full ${isRTL ? "font-arabic" : ""}`}>
      <ResizablePanelGroup direction="horizontal" className="h-full">
        <ResizablePanel defaultSize={70} minSize={50}>
          <div className="h-full flex flex-col p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-posts-title">
                  {t("posts.title")}
                </h1>
                <p className="text-muted-foreground">
                  {isRTL ? "إدارة ومراقبة منشوراتك عبر المنصات" : "Manage and monitor your posts across platforms"}
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-testid="button-add-post">
                    <Plus className="w-4 h-4" />
                    {t("posts.addNew")}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{t("posts.addNew")}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t("posts.platform")}</label>
                      <Select value={newPostPlatform} onValueChange={setNewPostPlatform}>
                        <SelectTrigger data-testid="select-platform">
                          <SelectValue placeholder={isRTL ? "اختر المنصة" : "Select platform"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="facebook">Facebook</SelectItem>
                          <SelectItem value="instagram">Instagram</SelectItem>
                          <SelectItem value="messenger">Messenger</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t("posts.content")}</label>
                      <Textarea 
                        placeholder={isRTL ? "اكتب محتوى المنشور..." : "Write your post content..."}
                        rows={4}
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        data-testid="input-post-content"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                        {t("common.cancel")}
                      </Button>
                      <Button 
                        onClick={handleSavePost} 
                        disabled={createPost.isPending}
                        data-testid="button-save-post"
                      >
                        {createPost.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                        {t("common.save")}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {selectedPostId && (
              <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-md border border-primary/20">
                <Link2 className="w-4 h-4 text-primary" />
                <span className="text-sm">
                  {isRTL ? "تم تحديد منشور - انقر على قالب رد لربطه" : "Post selected - Click a reply template to assign it"}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="ml-auto"
                  onClick={() => setSelectedPostId(null)}
                  data-testid="button-clear-selection"
                >
                  <X className="w-4 h-4 mr-1" />
                  {isRTL ? "إلغاء" : "Clear"}
                </Button>
              </div>
            )}

            <Card className="p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder={t("common.search")}
                    className="ps-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-posts"
                  />
                </div>
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-filter-platform">
                    <SelectValue placeholder={isRTL ? "جميع المنصات" : "All Platforms"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? "الكل" : "All"}</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="messenger">Messenger</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]" data-testid="select-filter-status">
                    <SelectValue placeholder={isRTL ? "الحالة" : "Status"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? "الكل" : "All"}</SelectItem>
                    <SelectItem value="active">{t("common.active")}</SelectItem>
                    <SelectItem value="paused">{isRTL ? "متوقف" : "Paused"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            <ScrollArea className="flex-1">
              {postsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="p-4">
                      <Skeleton className="h-4 w-24 mb-3" />
                      <Skeleton className="h-16 w-full mb-3" />
                      <Skeleton className="h-4 w-32" />
                    </Card>
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <MessageSquare className="w-12 h-12 text-muted-foreground/50 mb-4" />
                  <p className="font-medium mb-1">
                    {isRTL ? "لا توجد منشورات" : "No posts yet"}
                  </p>
                  <p className="text-sm text-muted-foreground max-w-sm text-center mb-4">
                    {isRTL 
                      ? "أضف منشورك الأول لبدء تتبع التفاعل والردود الآلية"
                      : "Add your first post to start tracking engagement and automated replies"}
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)} className="gap-2" data-testid="button-add-first-post">
                    <Plus className="w-4 h-4" />
                    {t("posts.addNew")}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-4">
                  {filteredPosts.map((post) => {
                    const postMappings = getPostMappings(post.id);
                    const isSelected = selectedPostId === post.id;
                    
                    return (
                      <Card 
                        key={post.id} 
                        className={`overflow-visible cursor-pointer transition-all ${
                          isSelected 
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-background" 
                            : "hover-elevate"
                        }`}
                        onClick={() => handlePostClick(post.id)}
                        data-testid={`card-post-${post.id}`}
                      >
                        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                          <div className="flex items-center gap-2">
                            {getPlatformIcon(post.platform)}
                            <span className="capitalize text-sm font-medium">{post.platform}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {postMappings.length > 0 && (
                              <Badge variant="outline" className="gap-1" data-testid={`badge-mappings-${post.id}`}>
                                <Link2 className="w-3 h-3" />
                                {postMappings.length}
                              </Badge>
                            )}
                            <Badge variant={post.status === "active" ? "default" : "secondary"}>
                              {post.status === "active" ? t("common.active") : (isRTL ? "متوقف" : "Paused")}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-sm line-clamp-3 min-h-[3.75rem]">
                            {post.content}
                          </p>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5" />
                              {post.commentsCount || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="w-3.5 h-3.5" />
                              {post.likesCount || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              {post.reachCount || 0}
                            </span>
                          </div>

                          {postMappings.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {postMappings.slice(0, 3).map((mapping) => {
                                const reply = replies?.find(r => r.id === mapping.replyId);
                                if (!reply) return null;
                                return (
                                  <Badge 
                                    key={mapping.id} 
                                    variant="secondary" 
                                    className="text-xs max-w-[120px] truncate"
                                    data-testid={`badge-reply-${mapping.id}`}
                                  >
                                    {(isRTL ? reply.replyAr : reply.replyEn)?.slice(0, 20)}...
                                  </Badge>
                                );
                              })}
                              {postMappings.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{postMappings.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-end gap-1 pt-2 border-t" onClick={(e) => e.stopPropagation()}>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => togglePostStatus.mutate({ id: post.id, status: post.status })}
                              disabled={togglePostStatus.isPending}
                              data-testid={`button-toggle-post-${post.id}`}
                            >
                              {post.status === "active" ? (
                                <>
                                  <Pause className="w-4 h-4 mr-1" />
                                  {isRTL ? "إيقاف" : "Pause"}
                                </>
                              ) : (
                                <>
                                  <Play className="w-4 h-4 mr-1" />
                                  {isRTL ? "تفعيل" : "Activate"}
                                </>
                              )}
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  data-testid={`button-more-post-${post.id}`}
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem data-testid={`menu-edit-post-${post.id}`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  {isRTL ? "تعديل" : "Edit"}
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  data-testid={`menu-delete-post-${post.id}`}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  {isRTL ? "حذف" : "Delete"}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
          <div className="h-full flex flex-col border-l bg-muted/30">
            <div className="p-4 border-b">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="font-semibold">
                  {isRTL ? "قوالب الردود" : "Reply Templates"}
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                {isRTL ? "حدد منشور ثم انقر على قالب لربطه" : "Select a post then click a template to assign"}
              </p>
            </div>

            <ScrollArea className="flex-1 p-4">
              {repliesLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="p-3">
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-3 w-24" />
                    </Card>
                  ))}
                </div>
              ) : activeReplies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Sparkles className="w-10 h-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm font-medium mb-1">
                    {isRTL ? "لا توجد قوالب" : "No templates"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isRTL ? "أضف قوالب ردود من صفحة الردود" : "Add reply templates from Replies page"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeReplies.map((reply) => {
                    const replyMappings = getReplyMappings(reply.id);
                    const isMappedToSelected = selectedPostId ? isReplyMappedToPost(selectedPostId, reply.id) : false;
                    
                    return (
                      <Card 
                        key={reply.id} 
                        className={`p-3 cursor-pointer overflow-visible transition-all ${
                          isMappedToSelected 
                            ? "ring-2 ring-primary bg-primary/5" 
                            : "hover-elevate"
                        }`}
                        onClick={() => handleReplyClick(reply.id)}
                        data-testid={`card-reply-${reply.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-sm line-clamp-2 flex-1">
                            {isRTL ? reply.replyAr : reply.replyEn}
                          </p>
                          {isMappedToSelected && (
                            <Check className="w-4 h-4 text-primary flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {((isRTL ? reply.keywordsAr : reply.keywordsEn) ?? []).slice(0, 2).map((keyword, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {replyMappings.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Link2 className="w-3 h-3" />
                                {replyMappings.length}
                              </span>
                            )}
                            <span>
                              {reply.usageCount || 0}x
                            </span>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
