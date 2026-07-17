import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, ExternalLink, MoreHorizontal, Pencil, Star, Trash2, Twitter, Youtube, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EditContentForm } from './EditContentForm';
import { getImageUrl, extractInstagramId } from "@/utils/imageStorage";

export type ContentSource = 'twitter' | 'youtube' | 'docs' | 'note' | 'image' | 'instagram';

export interface ContentItem {
  id: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  source: ContentSource;
  url?: string | null;
  tags: string[] | null;
  createdAt?: string;
  created_at: string;
  updated_at?: string;
  thumbnail?: string | null;
  is_completed?: boolean;
  user_id?: string;
  xp_awarded?: number;
}

interface ContentCardProps {
  item: ContentItem;
  className?: string;
  onUpdate?: () => void;
}

export function ContentCard({ item, className, onUpdate }: ContentCardProps) {
  const [favorite, setFavorite] = useState(false);
  const [completed, setCompleted] = useState(item.is_completed || false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageError, setImageError] = useState(false);

  const extractYoutubeVideoId = (url: string | null | undefined): string | null => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const getYouTubeThumbnail = (url: string | null | undefined): string | null => {
    const videoId = extractYoutubeVideoId(url);
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
  };

  const getSourceIcon = (source: ContentSource) => {
    switch (source) {
      case 'twitter':
        return <Twitter className="h-4 w-4 text-blue-400" />;
      case 'youtube':
        return <Youtube className="h-4 w-4 text-red-500" />;
      case 'instagram':
        return <Instagram className="h-4 w-4 text-pink-500" />;
      case 'docs':
        return <BookOpen className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  const getCardClass = (source: ContentSource) => {
    switch (source) {
      case 'twitter':
        return 'border-l-4 border-l-blue-400';
      case 'youtube':
        return 'border-l-4 border-l-red-500';
      case 'instagram':
        return 'border-l-4 border-l-pink-500';
      case 'docs':
        return 'border-l-4 border-l-green-500';
      case 'note':
        return 'border-l-4 border-l-yellow-400';
      case 'image':
        return 'border-l-4 border-l-purple-500';
      default:
        return '';
    }
  };

  const handleMarkAsDone = async () => {
    try {
      const newCompletedState = !completed;
      const { error } = await supabase
        .from('content_items')
        .update({ 
          is_completed: newCompletedState,
          xp_awarded: newCompletedState ? 10 : 0
        })
        .eq('id', item.id);

      if (error) throw error;
      
      setCompleted(newCompletedState);
      if (newCompletedState) {
        toast.success("Marked as done! +10 XP awarded");
      } else {
        toast.info("Marked as incomplete");
      }
      
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating completion status:', error);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('content_items')
        .delete()
        .eq('id', item.id);

      if (error) throw error;
      
      toast.success("Content deleted successfully");
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error deleting content:', error);
      toast.error("Failed to delete content");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditSuccess = () => {
    setIsEditDialogOpen(false);
    if (onUpdate) onUpdate();
    toast.success("Content updated successfully");
  };

  const getThumbnailUrl = () => {
    if (item.source === 'youtube' && item.url) {
      return getYouTubeThumbnail(item.url);
    }
    
    if ((item.source === 'twitter' || item.source === 'instagram' || item.source === 'image') && item.thumbnail) {
      console.log("Trying to load image from:", item.thumbnail);
      return getImageUrl(item.thumbnail);
    }
    
    return null;
  };

  const thumbnailUrl = getThumbnailUrl();

  return (
    <Card className={cn(
      'h-full transition-all duration-200 hover:shadow-md group', 
      getCardClass(item.source), 
      completed ? 'bg-opacity-60 border-green-500' : '',
      className
    )}>
      <CardHeader className="px-4 pt-4 pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          {getSourceIcon(item.source)}
          <span className="text-xs font-medium text-muted-foreground">
            {new Date(item.created_at).toLocaleDateString()}
          </span>
        </div>
        <div className="flex gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8" 
            onClick={handleMarkAsDone}
            title={completed ? "Mark as incomplete" : "Mark as done"}
          >
            <Check className={cn("h-4 w-4", completed ? "text-green-500" : "text-muted-foreground")} />
            <span className="sr-only">{completed ? "Mark as incomplete" : "Mark as done"}</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8" 
            onClick={() => setFavorite(!favorite)}
          >
            <Star className={cn("h-4 w-4", favorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground")} />
            <span className="sr-only">Favorite</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px]">
                  <DialogHeader>
                    <DialogTitle>Edit Content</DialogTitle>
                  </DialogHeader>
                  <EditContentForm 
                    content={item} 
                    onSuccess={handleEditSuccess} 
                  />
                </DialogContent>
              </Dialog>
              <DropdownMenuItem 
                className="text-red-500 focus:text-red-500" 
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? "Deleting..." : "Delete"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="px-4 py-2">
        {item.source === 'image' && item.thumbnail && !imageError && (
          <div className="mb-3 overflow-hidden rounded-md">
            <img 
              src={thumbnailUrl || ''}
              alt={item.title} 
              className="w-full h-[120px] object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {item.source === 'twitter' && item.thumbnail && !imageError && (
          <div className="mb-3 overflow-hidden rounded-md">
            <img 
              src={thumbnailUrl || ''}
              alt={item.title} 
              className="w-full h-[120px] object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {item.source === 'instagram' && item.thumbnail && !imageError && (
          <div className="mb-3 overflow-hidden rounded-md">
            <img 
              src={thumbnailUrl || ''}
              alt={item.title} 
              className="w-full h-[120px] object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {item.source === 'instagram' && !item.thumbnail && !imageError && (
          <div className="mb-3 overflow-hidden rounded-md bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-4 flex items-center justify-center">
            <Instagram className="h-10 w-10 text-white" />
          </div>
        )}

        {item.source === 'youtube' && thumbnailUrl && !imageError && (
          <div className="mb-3 overflow-hidden rounded-md relative">
            <img 
              src={thumbnailUrl}
              alt={item.title} 
              className="w-full h-[120px] object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center">
                <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white ml-1"></div>
              </div>
            </div>
          </div>
        )}

        <Link to={`/content/${item.id}`} className="group-hover:text-primary transition-colors">
          <h3 className={cn("font-semibold line-clamp-2 mb-1", completed && "line-through text-muted-foreground")}>{item.title}</h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-2">{item.excerpt}</p>
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.map((tag, i) => (
              <span 
                key={i} 
                className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>
      {item.url && (
        <CardFooter className="px-4 pt-0 pb-4">
          <Button variant="ghost" size="sm" className="text-xs" asChild>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
              <ExternalLink className="h-3 w-3" />
              View original
            </a>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
