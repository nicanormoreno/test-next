import { Suspense } from 'react';
import { SearchPageContent } from '@/components/search/SearchPageContent';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata = {
  title: 'Search Properties | Property Rentals',
  description: 'Search and filter property rentals with advanced features',
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<SearchPageSkeleton />}>
        <SearchPageContent />
      </Suspense>
    </div>
  );
}

function SearchPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-12 w-64 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <Skeleton className="h-[600px] w-full" />
        </div>
        <div className="lg:col-span-3 space-y-6">
          <Skeleton className="h-[400px] w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-[350px] w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

