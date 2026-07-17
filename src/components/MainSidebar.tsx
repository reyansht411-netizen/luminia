
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  BookText,
  Brain,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  Image,
  LogOut,
  Settings,
  Twitter,
  Youtube
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

type NavItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  param?: string;
  variant: "default" | "ghost";
};

const generateMainNavItems = (): NavItem[] => [
  {
    title: "Dashboard",
    icon: Home,
    href: "/dashboard",
    variant: "default",
  },
  {
    title: "All Notes",
    icon: FileText,
    href: "/dashboard",
    param: "note",
    variant: "ghost",
  },
  {
    title: "Twitter",
    icon: Twitter,
    href: "/dashboard",
    param: "twitter",
    variant: "ghost",
  },
  {
    title: "YouTube",
    icon: Youtube,
    href: "/dashboard",
    param: "youtube",
    variant: "ghost",
  },
  {
    title: "Docs",
    icon: BookText,
    href: "/dashboard",
    param: "docs",
    variant: "ghost",
  },
  {
    title: "Images",
    icon: Image,
    href: "/dashboard",
    param: "image",
    variant: "ghost",
  },
];

export function MainSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get user stats like XP with a refetch interval
  const { data: userStats, isLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { totalXp: 0, completedItems: 0 };
      
      console.log("Fetching user stats for user:", user.id);
      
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
      
      console.log("User stats fetched:", { totalXp, completedItems });
      return { totalXp, completedItems };
    },
    refetchInterval: 5000, // Refresh every 5 seconds
    refetchOnWindowFocus: true, // Refresh when window gets focus
    staleTime: 1000 // Consider data stale after 1 second
  });
  
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/login');
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Failed to log out");
    }
  };

  const mainNavItems = generateMainNavItems();

  return (
    <div
      className={cn(
        "flex flex-col border-r bg-sidebar h-screen transition-all duration-300 sticky top-0",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center px-4 h-14 py-4 border-b">
        {!isCollapsed && (
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold">Lumina</span>
          </Link>
        )}
        {isCollapsed && (
          <Link to="/" className="mx-auto">
            <Brain className="h-6 w-6 text-primary" />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("ml-auto", isCollapsed && "mx-auto")}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
          <span className="sr-only">
            {isCollapsed ? "Expand" : "Collapse"} Sidebar
          </span>
        </Button>
      </div>
      
      {!isCollapsed && !isLoading && (
        <div className="px-4 py-3 border-b">
          <div className="text-xs text-muted-foreground mb-1">Your Progress</div>
          <div className="flex items-center justify-between">
            <div className="font-medium">{userStats?.totalXp || 0} XP</div>
            <div className="text-xs text-muted-foreground">{userStats?.completedItems || 0} items completed</div>
          </div>
          <div className="w-full h-1.5 bg-secondary rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full" 
              style={{ width: `${Math.min(100, ((userStats?.totalXp || 0) / 100) * 10)}%` }}
            ></div>
          </div>
        </div>
      )}
      
      <ScrollArea className="flex-1 py-2">
        <nav className="grid gap-1 px-2">
          {mainNavItems.map((item, index) => (
            <Button
              key={index}
              variant={
                location.pathname === item.href && 
                (!item.param || (location.search === `?tab=${item.param}`))
                  ? "default"
                  : "ghost"
              }
              size={isCollapsed ? "icon" : "default"}
              className={cn(
                "justify-start",
                isCollapsed && "h-10 w-10 justify-center"
              )}
              asChild
            >
              <Link to={item.param ? `${item.href}?tab=${item.param}` : item.href}>
                <item.icon className={cn("h-4 w-4 mr-2", isCollapsed && "mr-0")} />
                {!isCollapsed && <span>{item.title}</span>}
              </Link>
            </Button>
          ))}
        </nav>
      </ScrollArea>
      <div className="border-t py-2 px-2">
        <nav className="grid gap-1">
          <Button
            variant="ghost"
            size={isCollapsed ? "icon" : "default"}
            className={cn(
              "justify-start",
              isCollapsed && "h-10 w-10 justify-center"
            )}
            asChild
          >
            <Link to="/settings">
              <Settings className={cn("h-4 w-4 mr-2", isCollapsed && "mr-0")} />
              {!isCollapsed && <span>Settings</span>}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size={isCollapsed ? "icon" : "default"}
            className={cn(
              "justify-start",
              isCollapsed && "h-10 w-10 justify-center"
            )}
            onClick={handleLogout}
          >
            <LogOut className={cn("h-4 w-4 mr-2", isCollapsed && "mr-0")} />
            {!isCollapsed && <span>Logout</span>}
          </Button>
          {!isCollapsed && <ThemeToggle />}
        </nav>
      </div>
    </div>
  );
}
