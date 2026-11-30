import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const StatCardsSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
    {[1, 2, 3, 4].map(i => (
      <Card key={i} className="border-border/50">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

export const BookingCardSkeleton = () => (
  <Card className="border-border/50">
    <CardContent className="p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
    </CardContent>
  </Card>
);

export const BookingListSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <BookingCardSkeleton key={i} />
    ))}
  </div>
);

export const DashboardHomeSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <StatCardsSkeleton />
    <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
      <Card className="border-border/50">
        <CardHeader className="pb-3"><Skeleton className="h-5 w-32" /></CardHeader>
        <CardContent><BookingListSkeleton count={2} /></CardContent>
      </Card>
      <Card className="border-border/50">
        <CardHeader className="pb-3"><Skeleton className="h-5 w-32" /></CardHeader>
        <CardContent><BookingListSkeleton count={2} /></CardContent>
      </Card>
    </div>
  </div>
);
