
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { BookText, FileText, Image, Twitter, Youtube, Instagram } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ContentItem } from "./ContentCard";
import { storeImage, getImageUrl } from "@/utils/imageStorage";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  excerpt: z.string().optional(),
  content: z.string().optional(),
  source: z.enum(["twitter", "youtube", "docs", "note", "image", "instagram"]),
  url: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  thumbnail: z.string().url("Please enter a valid image URL").optional().or(z.literal("")),
  tags: z.string().optional()
});

type FormValues = z.infer<typeof formSchema>;

interface EditContentFormProps {
  content: ContentItem;
  onSuccess?: () => void;
}

export function EditContentForm({ content, onSuccess }: EditContentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    content.thumbnail ? getImageUrl(content.thumbnail) : null
  );
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: content.title,
      excerpt: content.excerpt || "",
      content: content.content || "",
      source: content.source,
      url: content.url || "",
      thumbnail: content.thumbnail || "",
      tags: content.tags ? content.tags.join(", ") : ""
    }
  });

  const thumbnailValue = form.watch("thumbnail");
  const sourceValue = form.watch("source");
  const urlValue = form.watch("url");

  useEffect(() => {
    if (thumbnailValue) {
      setImagePreview(thumbnailValue);
    } else {
      setImagePreview(null);
    }
  }, [thumbnailValue]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");
      
      const tagsArray = values.tags 
        ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean) 
        : [];
        
      let thumbnailUrl = values.thumbnail;
      
      if (imageFile) {
        try {
          thumbnailUrl = await storeImage(imageFile, user.id);
          toast.info("Image stored locally (would use Supabase Storage in production)");
        } catch (error) {
          console.error("Error storing image:", error);
          toast.error("Failed to store image");
        }
      }

      const { error } = await supabase
        .from("content_items")
        .update({
          title: values.title,
          excerpt: values.excerpt || null,
          content: values.content || null,
          source: values.source,
          url: values.url || null,
          thumbnail: thumbnailUrl || null,
          tags: tagsArray,
          updated_at: new Date().toISOString()
        })
        .eq("id", content.id);

      if (error) {
        throw error;
      }
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error updating content:", error);
      toast.error("Failed to update content");
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractYoutubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const updateYouTubeThumbnail = (url: string) => {
    if (sourceValue === "youtube" && url) {
      try {
        const videoId = extractYoutubeVideoId(url);
        if (videoId) {
          const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
          form.setValue("thumbnail", thumbnailUrl);
          setImagePreview(thumbnailUrl);
        }
      } catch (error) {
        console.error("Error extracting YouTube thumbnail:", error);
      }
    }
  };

  const handleUrlChange = (url: string) => {
    if (sourceValue === "youtube") {
      updateYouTubeThumbnail(url);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setImageFile(file);
      
      // Create a preview URL
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);
      
      // Update the form value to indicate an image is selected
      form.setValue("thumbnail", "image_selected");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="source"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content Type</FormLabel>
              <Select 
                onValueChange={(value) => {
                  field.onChange(value);
                  if (value !== "image" && value !== "youtube" && value !== "twitter" && value !== "instagram") {
                    form.setValue("thumbnail", "");
                    setImagePreview(null);
                  }
                  if (value === "youtube" && urlValue) {
                    updateYouTubeThumbnail(urlValue);
                  }
                }}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                </FormControl>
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
                      <span>Document</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="image">
                    <div className="flex items-center">
                      <Image className="mr-2 h-4 w-4 text-purple-500" />
                      <span>Image</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter a title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="excerpt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Excerpt</FormLabel>
              <FormControl>
                <Textarea placeholder="Brief summary..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {(sourceValue === "twitter" || sourceValue === "youtube" || sourceValue === "docs" || sourceValue === "instagram") && (
          <FormField
            control={form.control}
            name="url"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://..." 
                    {...field} 
                    onChange={(e) => {
                      field.onChange(e);
                      handleUrlChange(e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {(sourceValue === "note" || sourceValue === "docs") && (
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Content</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Full content..." 
                    className="min-h-[150px]" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {(sourceValue === "image" || sourceValue === "twitter" || sourceValue === "instagram") && (
          <div className="space-y-2">
            <FormLabel>Upload Image</FormLabel>
            <Input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />
            {imagePreview && (
              <div className="mt-2 rounded-md overflow-hidden border">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="max-h-[200px] object-contain w-full"
                  onError={() => setImagePreview(null)}
                />
              </div>
            )}
          </div>
        )}

        {sourceValue === "youtube" && (
          <FormField
            control={form.control}
            name="thumbnail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Thumbnail (auto-filled from YouTube)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://..." 
                    {...field} 
                    disabled={sourceValue === "youtube"}
                  />
                </FormControl>
                {imagePreview && (
                  <div className="mt-2 rounded-md overflow-hidden border">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="max-h-[200px] object-contain w-full"
                      onError={() => setImagePreview(null)}
                    />
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags (comma separated)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="productivity, programming, etc." 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Content"}
        </Button>
      </form>
    </Form>
  );
}
