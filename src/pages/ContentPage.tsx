
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ContentItem } from "@/components/ContentCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, ExternalLink, Pencil, Star, Trash2, Instagram } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EditContentForm } from "@/components/EditContentForm";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/utils/imageStorage";

export default function ContentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [favorite, setFavorite] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const { data: content, isLoading, error, refetch } = useQuery({
    queryKey: ['content', id],
    queryFn: async () => {
      if (!id) throw new Error("Content ID is required");
      
      const { data, error } = await supabase
        .from('content_items')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as ContentItem;
    }
  });

  const extractYoutubeVideoId = (url: string | null): string | null => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };
  
  const extractInstagramPostId = (url: string | null): string | null => {
    if (!url) return null;
    const regExp = /instagram.com\/p\/([^/]+)/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };

  const handleMarkAsDone = async () => {
    if (!content) return;
    
    try {
      const newCompletedState = !content.is_completed;
      const { error } = await supabase
        .from('content_items')
        .update({ 
          is_completed: newCompletedState,
          xp_awarded: newCompletedState ? 10 : 0
        })
        .eq('id', content.id);

      if (error) throw error;
      
      if (newCompletedState) {
        toast.success("Marked as done! +10 XP awarded");
      } else {
        toast.info("Marked as incomplete");
      }
      
      refetch();
    } catch (error) {
      console.error('Error updating completion status:', error);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!content || isDeleting) return;
    
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('content_items')
        .delete()
        .eq('id', content.id);

      if (error) throw error;
      
      toast.success("Content deleted successfully");
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting content:', error);
      toast.error("Failed to delete content");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditSuccess = () => {
    setIsEditDialogOpen(false);
    refetch();
    toast.success("Content updated successfully");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="container py-12 max-w-3xl mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">Content not found</h1>
        <p className="text-muted-foreground mb-6">
          The content you're looking for either doesn't exist or you don't have permission to view it.
        </p>
        <Button onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={handleMarkAsDone}
            className={cn(content.is_completed && "bg-green-50 dark:bg-green-950 border-green-200")}
          >
            <Check className={cn("h-4 w-4", content.is_completed ? "text-green-500" : "")} />
            <span className="sr-only">{content.is_completed ? "Mark as incomplete" : "Mark as done"}</span>
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setFavorite(!favorite)}
          >
            <Star className={cn("h-4 w-4", favorite ? "fill-yellow-400 text-yellow-400" : "")} />
            <span className="sr-only">Favorite</span>
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setIsEditDialogOpen(true)}
          >
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-500 border-red-200 hover:bg-red-50 dark:hover:bg-red-950"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </div>

      <article className={cn("prose dark:prose-invert max-w-none", content.is_completed && "opacity-80")}>
        <h1 className={cn(content.is_completed && "line-through text-muted-foreground")}>{content.title}</h1>
        
        {(content.source === 'image' || content.source === 'twitter' || content.source === 'instagram') && 
         content.thumbnail && !imageError && (
          <div className="my-6 rounded-lg overflow-hidden border">
            <img 
              src={getImageUrl(content.thumbnail)} 
              alt={content.title} 
              className="w-full object-cover max-h-[500px]"
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {content.source === 'youtube' && content.url && (
          <div className="my-6 aspect-video rounded-lg overflow-hidden border">
            <iframe
              src={`https://www.youtube.com/embed/${extractYoutubeVideoId(content.url)}`}
              title={content.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          </div>
        )}

        {content.source === 'instagram' && content.url && extractInstagramPostId(content.url) && (
          <div className="my-6 aspect-square max-w-lg mx-auto rounded-lg overflow-hidden border">
            <a 
              href={content.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center p-4 bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-bold rounded-lg"
            >
              <Instagram className="h-6 w-6 mr-2" />
              View Instagram Post
            </a>
          </div>
        )}

        {content.excerpt && (
          <div className="lead my-4 text-lg">
            {content.excerpt}
          </div>
        )}

        {content.content && (
          <div className="my-6">
            {content.content.split("\n").map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        )}

        {content.tags && content.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8 mb-4">
            {content.tags.map((tag, i) => (
              <span 
                key={i} 
                className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {content.url && (
          <div className="mt-8">
            <Button variant="outline" size="sm" asChild>
              <a href={content.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                <ExternalLink className="h-4 w-4" />
                View original
              </a>
            </Button>
          </div>
        )}
      </article>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Edit Content</DialogTitle>
          </DialogHeader>
          <EditContentForm 
            content={content} 
            onSuccess={handleEditSuccess} 
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
