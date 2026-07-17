
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  buttonText: string;
  buttonVariant?: "default" | "outline" | "secondary";
}

interface PricingCardProps {
  tier: PricingTier;
  className?: string;
}

export function PricingCard({ tier, className }: PricingCardProps) {
  return (
    <Card className={cn(
      "flex flex-col", 
      tier.highlighted ? "border-primary shadow-lg" : "", 
      className
    )}>
      <CardHeader>
        <CardTitle>{tier.name}</CardTitle>
        <div className="flex flex-col gap-1">
          <span className="text-3xl font-bold">{tier.price}</span>
          <CardDescription>{tier.description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid flex-1 gap-4">
        <ul className="space-y-2">
          {tier.features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          variant={tier.buttonVariant || "default"} 
          className="w-full"
        >
          {tier.buttonText}
        </Button>
      </CardFooter>
    </Card>
  );
}
