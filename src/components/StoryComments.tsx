import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import supabase from "@/lib/supabaseClient";

export type StoryComment = {
  id: string;
  story_id: string;
  user_id: string;
  author_name: string | null;
  avatar_url: string | null;
  content: string;
  created_at: string;
};

type Props = {
  storyId: string;
  onAdded?: () => void;
};

const StoryComments = ({ storyId, onAdded }: Props) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchComments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("story_comments")
      .select("id, story_id, user_id, author_name, avatar_url, content, created_at")
      .eq("story_id", storyId)
      .order("created_at", { ascending: true });
    if (!error && data) setComments(data as StoryComment[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId]);

  const addComment = async () => {
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) {
        navigate('/signin?redirect=%2Fstories');
        return;
      }
      const payload = {
        story_id: storyId,
        user_id: user.id,
        content: newComment.trim(),
        author_name: (user.user_metadata?.full_name as string | undefined) || (user.email?.split("@")[0] ?? "Anonymous"),
        avatar_url: (user.user_metadata?.avatar_url as string | undefined) || null,
      };
      const { data, error } = await supabase
        .from("story_comments")
        .insert(payload)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (data) {
        setComments((prev) => [...prev, data as StoryComment]);
      } else {
        // Fallback: fetch list in case RLS prevented returning inserted row
        await fetchComments();
      }
      setNewComment("");
      onAdded?.();
    } catch (err) {
      // Show best-effort error message
      const anyErr = err as any;
      const message = anyErr?.message || anyErr?.error_description || anyErr?.hint || "Unknown error";
      // eslint-disable-next-line no-console
      console.error("Add comment failed", err);
      toast({ title: "Could not add comment", description: message, variant: "destructive" });
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Write a comment…"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              addComment();
            }
          }}
        />
        <Button onClick={addComment} disabled={posting}>
          {posting ? "Posting…" : "Comment"}
        </Button>
      </div>
      <div className="space-y-3">
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading comments…</div>
        ) : comments.length === 0 ? (
          <div className="text-sm text-muted-foreground">No comments yet.</div>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="flex items-start gap-3">
              <Avatar className="w-7 h-7">
                <AvatarImage src={c.avatar_url || undefined} alt={c.author_name || "User"} />
                <AvatarFallback>{(c.author_name || "U").slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium">{c.author_name || "Anonymous"}</div>
                <div className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{c.content}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StoryComments;


