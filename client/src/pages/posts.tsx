import { useLanguage } from "@/lib/language-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Plus, Search, MessageSquare, Heart, Eye, MoreHorizontal, Pause, Play, Loader2 } from "lucide-react";
import { SiFacebook, SiInstagram, SiMessenger } from "react-icons/si";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Post, InsertPost } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function PostsPage() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPostPlatform, setNewPostPlatform] = useState("");
  const [newPostContent, setNewPostContent] = useState("");

  const { data: posts, isLoading, error } = useQuery<Post[]>({
    queryKey: ['/api/posts']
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

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "facebook": return <SiFacebook className="w-4 h-4 text-[#1877F2]" />;
      case "instagram": return <SiInstagram className="w-4 h-4 text-[#E4405F]" />;
      case "messenger": return <SiMessenger className="w-4 h-4 text-[#0084FF]" />;
      default: return null;
    }
  };

  const filteredPosts = posts?.filter(post => 
    post.content.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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

  if (error) {
    return (
      <div className="p-6 text-center text-destructive">
        {isRTL ? "خطأ في تحميل المنشورات" : "Error loading posts"}
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${isRTL ? "font-arabic" : ""}`}>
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
          <Select>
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
          <Select>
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

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("posts.platform")}</TableHead>
              <TableHead className="min-w-[300px]">{t("posts.content")}</TableHead>
              <TableHead>{t("posts.status")}</TableHead>
              <TableHead>{t("posts.engagement")}</TableHead>
              <TableHead className="text-right">{isRTL ? "الإجراءات" : "Actions"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-64" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredPosts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <MessageSquare className="w-12 h-12 text-muted-foreground/50" />
                    <div className="space-y-1">
                      <p className="font-medium">
                        {isRTL ? "لا توجد منشورات" : "No posts yet"}
                      </p>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        {isRTL 
                          ? "أضف منشورك الأول لبدء تتبع التفاعل والردود الآلية"
                          : "Add your first post to start tracking engagement and automated replies"}
                      </p>
                    </div>
                    <Button onClick={() => setIsDialogOpen(true)} className="gap-2" data-testid="button-add-first-post">
                      <Plus className="w-4 h-4" />
                      {t("posts.addNew")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredPosts.map((post) => (
                <TableRow key={post.id} data-testid={`row-post-${post.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getPlatformIcon(post.platform)}
                      <span className="capitalize">{post.platform}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="truncate max-w-[300px]">{post.content}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={post.status === "active" ? "default" : "secondary"}>
                      {post.status === "active" ? t("common.active") : (isRTL ? "متوقف" : "Paused")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {post.commentsCount || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {post.likesCount || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.reachCount || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => togglePostStatus.mutate({ id: post.id, status: post.status })}
                        disabled={togglePostStatus.isPending}
                        data-testid={`button-toggle-post-${post.id}`}
                      >
                        {post.status === "active" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      <Button variant="ghost" size="icon" data-testid={`button-more-post-${post.id}`}>
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
