import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import supabase from "@/lib/supabaseClient";

export type StoryRecord = {
  id: string;
  title: string;
  content: string;
  category: string | null;
  author_name: string | null;
  avatar_url: string | null;
  user_id: string;
  created_at: string;
  likes_count?: number | null;
  comments_count?: number | null;
};

type ShareStoryFormProps = {
  onCreated?: (story: StoryRecord) => void;
};

const ShareStoryForm = ({ onCreated }: ShareStoryFormProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Tech & Innovation");
  const [customCategory, setCustomCategory] = useState<string>("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    const finalCategory = category === "Other" ? customCategory.trim() : category;

    if (!trimmedTitle || !trimmedContent || (category === "Other" && !finalCategory)) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) {
        toast({ title: "Sign in required", description: "Please sign in to share a story.", variant: "destructive" });
        return;
      }

      const authorName = (user.user_metadata?.full_name as string | undefined) || (user.email?.split("@")[0] ?? "Anonymous");
      const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) || null;

      let data: any = null;
      if (editingId) {
        const { data: upd, error } = await supabase
          .from("stories")
          .update({
            title: trimmedTitle,
            content: trimmedContent,
            category: finalCategory || null,
          })
          .eq("id", editingId)
          .eq("user_id", user.id)
          .select()
          .single();
        if (error) {
          toast({ title: "Could not update story", description: error.message, variant: "destructive" });
          return;
        }
        data = upd;
        toast({ title: "Story updated" });
        // Go back to stories and highlight the updated one
        navigate("/stories#stories", { state: { highlightId: editingId } });
      } else {
        const insertPayload = {
          title: trimmedTitle,
          content: trimmedContent,
          category: finalCategory || null,
          author_name: authorName,
          avatar_url: avatarUrl,
          user_id: user.id,
        };
        const { data: ins, error } = await supabase
          .from("stories")
          .insert(insertPayload)
          .select()
          .single();
        if (error) {
          toast({ title: "Could not share story", description: error.message, variant: "destructive" });
          return;
        }
        data = ins;
        toast({ title: "Story shared!", description: "Your story has been posted." });
      }
      setTitle("");
      setCategory("Tech & Innovation");
      setCustomCategory("");
      setContent("");
      if (data && onCreated) onCreated(data as StoryRecord);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Load editing story if query param present
  useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const eid = params.get('edit');
      if (!eid) return;
      setEditingId(eid);
      supabase
        .from('stories')
        .select('id, title, content, category')
        .eq('id', eid)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setTitle(data.title || '');
            setContent(data.content || '');
            setCategory(data.category || 'Other');
          }
        });
    } catch {}
    return undefined;
  });

  return (
    <Card className="story-card mb-10">
      <CardHeader>
          <CardTitle>{editingId ? 'Edit your story' : 'Share your story'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="story-title">Title</Label>
            <Input id="story-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your story a headline" required />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tech & Innovation">Tech & Innovation</SelectItem>
                <SelectItem value="Personal Growth">Personal Growth</SelectItem>
                <SelectItem value="Entrepreneurship">Entrepreneurship</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            {category === 'Other' && (
              <Input
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter your category"
              />
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="story-content">Your story</Label>
            <Textarea id="story-content" value={content} onChange={(e) => setContent(e.target.value)} rows={6} placeholder="Tell us about your journey..." required />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Posting..." : "Post Story"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ShareStoryForm;


