import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-video w-full bg-muted animate-pulse" />
      <CardHeader>
        <div className="h-6 bg-muted rounded animate-pulse w-3/4" />
        <div className="h-4 bg-muted rounded animate-pulse w-1/2 mt-2" />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded animate-pulse w-full" />
          <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
          <div className="h-8 bg-muted rounded animate-pulse w-1/3 mt-4" />
        </div>
      </CardContent>
      <CardFooter>
        <div className="h-10 bg-muted rounded animate-pulse w-full" />
      </CardFooter>
    </Card>
  );
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 border-b">
      <div className="h-4 bg-muted rounded animate-pulse flex-1" />
      <div className="h-4 bg-muted rounded animate-pulse flex-1" />
      <div className="h-4 bg-muted rounded animate-pulse flex-1" />
      <div className="h-8 bg-muted rounded animate-pulse w-20" />
    </div>
  );
}
