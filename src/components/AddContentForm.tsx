
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { storeImage, extractInstagramId } from "@/utils/imageStorage";
import { FileText, Instagram, Twitter, Youtube, BookText, Image as ImageIcon } from "lucide-react";

interface AddContentFormProps {
  onSuccess?: () => void;
}

type FormValues = {
  title: string;
  excerpt: string;
  content: string;
  source: "note" | "twitter" | "youtube" | "docs" | "image" | "instagram";
  url: string;
  thumbnail: string;
  tags: string;
};

export function AddContentForm({ onSuccess }: AddContentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<FormValues>({
    title: "",
    excerpt: "",
    content: "",
    source: "note",
    url: "",
    thumbnail: "",
    tags: "",
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    
    // Clear thumbnail if changing to a source that doesn't need it
    if (value !== 'image' && value !== 'twitter' && value !== 'instagram') {
      setThumbnailFile(null);
      setThumbnailPreview("");
      setValues(prev => ({
        ...prev,
        thumbnail: ""
      }));
    }
    
    // For YouTube, we'll extract the thumbnail later when URL is provided
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setThumbnailFile(file);
      
      // Create a preview URL
      const objectUrl = URL.createObjectURL(file);
      setThumbnailPreview(objectUrl);
      
      // Update the form value to indicate an image is selected
      setValues(prev => ({
        ...prev,
        thumbnail: "image_selected"
      }));
    }
  };

  const extractYoutubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setValues(prev => ({ ...prev, url: value }));
    
    // For YouTube, try to extract and set the thumbnail automatically
    if (values.source === 'youtube' && value) {
      const videoId = extractYoutubeVideoId(value);
      if (videoId) {
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        setValues(prev => ({ ...prev, thumbnail: thumbnailUrl }));
        setThumbnailPreview(thumbnailUrl);
      }
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("You must be logged in to add content");
        setIsSubmitting(false);
        return;
      }

      // Convert comma-separated tags to array
      const tagsArray = values.tags 
        ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean) 
        : [];

      // Handle thumbnail upload if file is selected
      let thumbnailUrl = values.thumbnail;
      
      if (thumbnailFile) {
        try {
          // Store the image locally and get a reference
          thumbnailUrl = await storeImage(thumbnailFile, user.id);
          toast.info("Image stored locally (would use Supabase Storage in production)");
        } catch (error) {
          console.error("Error storing image:", error);
          toast.error("Failed to store image");
        }
      }

      // Add content item to database
      const { data, error } = await supabase
        .from("content_items")
        .insert({
          title: values.title,
          excerpt: values.excerpt,
          content: values.content,
          source: values.source,
          url: values.url || null,
          thumbnail: thumbnailUrl || null,
          tags: tagsArray,
          is_completed: false,
          xp_awarded: 0,
          user_id: user.id
        })
        .select();

      if (error) {
        throw error;
      }

      setValues({
        title: "",
        excerpt: "",
        content: "",
        source: "note",
        url: "",
        thumbnail: "",
        tags: "",
      });
      
      setThumbnailFile(null);
      setThumbnailPreview("");

      if (onSuccess) {
        onSuccess();
      }
      
      toast.success("Content added successfully!");
    } catch (error) {
      console.error("Error adding content:", error);
      toast.error("Failed to add content");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showUrlField = ['twitter', 'youtube', 'docs', 'instagram'].includes(values.source);
  const showContentField = ['note', 'docs'].includes(values.source);
  const showThumbnailUpload = ['image', 'twitter', 'instagram'].includes(values.source);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          value={values.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea
          id="excerpt"
          name="excerpt"
          value={values.excerpt}
          onChange={handleChange}
          placeholder="Brief description..."
          rows={2}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="source">Source Type</Label>
        <Select
          value={values.source}
          onValueChange={(value) =>
            handleSelectChange("source", value as FormValues["source"])
          }
        >
          <SelectTrigger id="source">
            <SelectValue placeholder="Select source type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="note">
              <div className="flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                <span>Note</span>
              </div>
            </SelectItem>
            <SelectItem value="twitter">
              <div className="flex items-center">
                <Twitter className="mr-2 h-4 w-4 text-blue-400" />
                <span>Twitter</span>
              </div>
            </SelectItem>
            <SelectItem value="instagram">
              <div className="flex items-center">
                <Instagram className="mr-2 h-4 w-4 text-pink-500" />
                <span>Instagram</span>
              </div>
            </SelectItem>
            <SelectItem value="youtube">
              <div className="flex items-center">
                <Youtube className="mr-2 h-4 w-4 text-red-500" />
                <span>YouTube</span>
              </div>
            </SelectItem>
            <SelectItem value="docs">
              <div className="flex items-center">
                <BookText className="mr-2 h-4 w-4 text-green-500" />
                <span>Documentation</span>
              </div>
            </SelectItem>
            <SelectItem value="image">
              <div className="flex items-center">
                <ImageIcon className="mr-2 h-4 w-4 text-purple-500" />
                <span>Image</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {showUrlField && (
        <div className="grid gap-2">
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            name="url"
            value={values.url}
            onChange={handleUrlChange}
            placeholder={values.source === 'instagram' ? "https://instagram.com/reel/..." : "https://..."}
            required={values.source !== 'docs'}
          />
        </div>
      )}

      {showContentField && (
        <div className="grid gap-2">
          <Label htmlFor="content">Content</Label>
          <Textarea
            id="content"
            name="content"
            value={values.content}
            onChange={handleChange}
            placeholder="Full content or notes..."
            rows={5}
          />
        </div>
      )}

      {showThumbnailUpload && (
        <div className="grid gap-2">
          <Label htmlFor="thumbnail">Thumbnail Image</Label>
          <Input
            id="thumbnail"
            name="thumbnail"
            type="file"
            accept="image/*"
            onChange={handleThumbnailChange}
          />
          {thumbnailPreview && (
            <div className="mt-2">
              <p className="text-sm text-muted-foreground mb-1">Preview:</p>
              <img 
                src={thumbnailPreview} 
                alt="Thumbnail preview" 
                className="max-h-32 rounded-md border"
              />
            </div>
          )}
        </div>
      )}

      {values.source === 'youtube' && (
        <div className="grid gap-2">
          <Label htmlFor="thumbnail">
            YouTube Thumbnail (auto-filled)
          </Label>
          <Input
            id="thumbnail"
            name="thumbnail"
            value={values.thumbnail}
            onChange={handleChange}
            disabled
          />
          {thumbnailPreview && (
            <div className="mt-2">
              <p className="text-sm text-muted-foreground mb-1">Preview:</p>
              <img 
                src={thumbnailPreview} 
                alt="Thumbnail preview" 
                className="max-h-32 rounded-md border"
              />
            </div>
          )}
        </div>
      )}

      <div className="grid gap-2">
        <Label htmlFor="tags">
          Tags (comma separated)
        </Label>
        <Input
          id="tags"
          name="tags"
          value={values.tags}
          onChange={handleChange}
          placeholder="ai, learning, research"
        />
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Adding..." : "Add Content"}
      </Button>
    </form>
  );
}
