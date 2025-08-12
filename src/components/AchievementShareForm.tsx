import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import supabase from "@/lib/supabaseClient";
import { AspectRatio } from "@/components/ui/aspect-ratio";

export type AchievementRecord = {
  id: string;
  user_id: string;
  title: string;
  image_url: string;
  author_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

type Props = {
  onCreated?: (a: AchievementRecord) => void;
};

const AchievementShareForm = ({ onCreated }: Props) => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !file) {
      toast({ title: "Please add a title and photo", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) {
        toast({ title: "Sign in required", description: "Please sign in to share an achievement.", variant: "destructive" });
        return;
      }

      // Upload image to storage (bucket must exist and be public)
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${user.id}/${Date.now()}.${ext}`;
      // Upload the original file as-is (do not resize/compress client-side)
      const uploadBlob: Blob = file;

      const { error: uploadError } = await supabase.storage
        .from("achievements")
        .upload(path, uploadBlob, { upsert: false, cacheControl: "3600", contentType: file.type || 'image/jpeg' });
      if (uploadError) throw uploadError;

      const { data: pub } = supabase.storage.from("achievements").getPublicUrl(path);
      const publicUrl = pub.publicUrl;

      const authorName = (user.user_metadata?.full_name as string | undefined) || (user.email?.split("@")[0] ?? "Anonymous");
      const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) || null;

      const insertPayload = {
        user_id: user.id,
        title: title.trim(),
        image_url: publicUrl,
        author_name: authorName,
        avatar_url: avatarUrl,
      };

      const { data, error } = await supabase
        .from("achievements")
        .insert(insertPayload)
        .select()
        .maybeSingle();
      if (error) throw error;

      toast({ title: "Achievement shared!" });
      setTitle("");
      setFile(null);
      setPreviewUrl(null);
      if (data && onCreated) onCreated(data as AchievementRecord);
      // Optimistic delay removed to speed UX
    } catch (err) {
      const anyErr = err as any;
      const message = anyErr?.message || anyErr?.error_description || anyErr?.hint || "Unknown error";
      // eslint-disable-next-line no-console
      console.error("Share achievement error", err);
      toast({ title: "Could not share achievement", description: message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="story-card mb-10">
      <CardHeader>
        <CardTitle>Share your achievement</CardTitle>
        <CardDescription>Upload a photo and add a title. Inspire others!</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ach-title">Title</Label>
            <Input id="ach-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Won my first hackathon!" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ach-photo">Photo</Label>
            <Input id="ach-photo" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            {previewUrl && (
              <div className="mt-2">
                <AspectRatio ratio={16 / 9}>
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-md border" />
                </AspectRatio>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !file}>
              {isSubmitting ? "Posting…" : "Post Achievement"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AchievementShareForm;




