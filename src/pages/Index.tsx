
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Brain, ArrowRight, Brain as BrainIcon, Menu, X } from "lucide-react";
import { PricingCard } from "@/components/PricingCard";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for personal use",
    features: [
      "Store up to 100 content items",
      "5 collections",
      "Basic tagging",
      "Twitter and YouTube integration",
      "Basic search"
    ],
    buttonText: "Get Started",
    buttonVariant: "outline" as const
  },
  {
    name: "Pro",
    price: "$9/month",
    description: "For serious knowledge collectors",
    features: [
      "Unlimited content items",
      "Unlimited collections",
      "Advanced tagging system",
      "All integrations",
      "Advanced search",
      "AI-powered insights",
      "Priority support"
    ],
    highlighted: true,
    buttonText: "Start Free Trial",
    buttonVariant: "default" as const
  },
  {
    name: "Team",
    price: "$19/month",
    description: "Share knowledge with your team",
    features: [
      "Everything in Pro",
      "5 team members",
      "Collaborative collections",
      "Shared workspaces",
      "Admin dashboard",
      "Custom integrations",
      "API access"
    ],
    buttonText: "Contact Sales",
    buttonVariant: "secondary" as const
  }
];

const Index = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
        image.png          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Lumina</span>
          </div>
          
          {/* Mobile menu button */}
          <button 
            className="md:hidden p-2" 
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          
          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary">Features</a>
            <a href="#pricing" className="text-sm font-medium hover:text-primary">Pricing</a>
            <a href="#faq" className="text-sm font-medium hover:text-primary">FAQ</a>
            <ThemeToggle />
            <Button variant="outline" onClick={() => navigate("/login")}>
              Login
            </Button>
            <Button onClick={() => navigate("/login", { state: { tab: "signup" } })}>
              Sign Up
            </Button>
          </nav>
        </div>
        
        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t p-4 flex flex-col gap-4">
            <a href="#features" className="text-sm font-medium hover:text-primary py-2">Features</a>
            <a href="#pricing" className="text-sm font-medium hover:text-primary py-2">Pricing</a>
            <a href="#faq" className="text-sm font-medium hover:text-primary py-2">FAQ</a>
            <div className="flex justify-between items-center">
              <ThemeToggle />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
                  Login
                </Button>
                <Button size="sm" onClick={() => navigate("/login", { state: { tab: "signup" } })}>
                  Sign Up
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>
      
      {/* Hero section */}
      <section className="container py-24 sm:py-32 flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Brain className="h-12 w-12 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold">Lumina</h1>
        </div>
        
        <h2 className="text-2xl md:text-3xl font-semibold mb-4 max-w-[800px]">
          Your Personal Knowledge Vault
        </h2>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
          Capture, organize, and discover knowledge from Twitter, YouTube, Google Docs, and more - all in one place.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => navigate("/login")}>
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/login", { state: { tab: "signup" } })}>
            Create Account
          </Button>
        </div>
      </section>
      
      {/* Features section */}
      <section id="features" className="bg-muted/50 py-24">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="bg-primary/10 p-4 rounded-full mb-4">
                <BrainIcon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Centralized Knowledge</h3>
              <p className="text-muted-foreground">
                Store information from multiple sources in one searchable location.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="bg-primary/10 p-4 rounded-full mb-4">
                <BrainIcon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Organize & Connect</h3>
              <p className="text-muted-foreground">
                Tag, categorize, and link your notes to build your personal knowledge graph.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="bg-primary/10 p-4 rounded-full mb-4">
                <BrainIcon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Discover & Learn</h3>
              <p className="text-muted-foreground">
                Easily find and revisit your knowledge when you need it most.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Pricing section */}
      <section id="pricing" className="py-24">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-4">Pricing Plans</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Choose the plan that fits your needs. All plans include core features with different usage limits.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingTiers.map((tier, i) => (
              <PricingCard key={i} tier={tier} />
            ))}
          </div>
        </div>
      </section>
      
      {/* FAQ section */}
      <section id="faq" className="bg-muted/50 py-24">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">How do I save content from other platforms?</h3>
              <p className="text-muted-foreground">
                Lumina provides browser extensions and mobile apps that let you save content from any website with just a few clicks.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Can I collaborate with others?</h3>
              <p className="text-muted-foreground">
                Yes, our Team plan allows you to share collections and collaborate with team members.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Is my data secure?</h3>
              <p className="text-muted-foreground">
                Absolutely. We use industry-standard encryption and security practices to keep your data safe.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Can I export my data?</h3>
              <p className="text-muted-foreground">
                Yes, you can export your data in various formats including JSON, Markdown, and PDF.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Brain className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Lumina</span>
            </div>
            <div className="flex gap-8">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy</a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms</a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">Contact</a>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Lumina. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
