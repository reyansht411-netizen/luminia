import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { storeImage, getImageUrl } from "@/utils/imageStorage";

export default function Settings() {
  const [isLoading, setIsLoading] = useState(false);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");

  // Fetch user data
  const { data: userData, isLoading: isUserLoading, refetch } = useQuery({
    queryKey: ['userData'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");
      
      // Get stored avatar URL from user metadata and process it
      const storedAvatarUrl = user.user_metadata?.avatar_url || "";
      const processedAvatarUrl = storedAvatarUrl ? getImageUrl(storedAvatarUrl) : "";
      
      return {
        id: user.id,
        email: user.email || "",
        displayName: user.user_metadata?.name || "",
        avatarUrl: processedAvatarUrl
      };
    }
  });

  // Fetch user stats
  const { data: userStats } = useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { totalXp: 0, completedItems: 0 };
      
      const { data, error } = await supabase
        .from('content_items')
        .select('xp_awarded, is_completed')
        .eq('user_id', user.id);
      
      if (error) {
        console.error("Error fetching user stats:", error);
        return { totalXp: 0, completedItems: 0 };
      }
      
      const totalXp = data.reduce((sum, item) => sum + (Number(item.xp_awarded) || 0), 0);
      const completedItems = data.filter(item => item.is_completed).length;
      
      return { totalXp, completedItems };
    }
  });

  useEffect(() => {
    if (userData) {
      setDisplayName(userData.displayName);
      setEmail(userData.email);
      setAvatarUrl(userData.avatarUrl);
    }
  }, [userData]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAvatar(e.target.files[0]);
      // Create a temporary URL for preview
      const objectUrl = URL.createObjectURL(e.target.files[0]);
      setAvatarUrl(objectUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      let avatarStoredUrl = user.user_metadata?.avatar_url || null;

      // Handle avatar upload if selected
      if (avatar) {
        try {
          // Store the avatar image and get a persistent URL
          avatarStoredUrl = await storeImage(avatar, user.id, 'avatar');
          toast.info("Avatar stored locally (would use Supabase Storage in production)");
        } catch (error) {
          console.error("Error storing avatar:", error);
          toast.error("Failed to store avatar");
        }
      }

      // Update user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          name: displayName,
          avatar_url: avatarStoredUrl
        }
      });

      if (updateError) throw updateError;

      await refetch();
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Account Settings</h1>
        
        <div className="grid gap-8">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your account profile information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col items-center sm:flex-row sm:items-start gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={avatarUrl} alt={displayName} />
                      <AvatarFallback>{displayName.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="avatar" className="cursor-pointer text-sm text-primary underline">
                        Change Avatar
                      </Label>
                      <Input 
                        id="avatar" 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleAvatarChange}
                      />
                    </div>
                  </div>
                  <div className="space-y-4 flex-1">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Display Name</Label>
                      <Input
                        id="name"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        disabled
                      />
                      <p className="text-xs text-muted-foreground">
                        Your email cannot be changed
                      </p>
                    </div>
                  </div>
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle>Your Stats</CardTitle>
              <CardDescription>
                Track your progress and achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-medium">Total XP</h3>
                  <div className="text-3xl font-bold">{userStats?.totalXp || 0}</div>
                  <div className="h-2 bg-secondary rounded-full w-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" 
                      style={{ width: `${Math.min(100, ((userStats?.totalXp || 0) / 100) * 10)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="font-medium">Completed Items</h3>
                  <div className="text-3xl font-bold">{userStats?.completedItems || 0}</div>
                </div>
              </div>
              <Separator className="my-6" />
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => refetch()}>
                  Refresh Stats
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
