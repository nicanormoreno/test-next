import { Suspense } from 'react';
import { PropertyDetailContent } from '@/components/properties/PropertyDetailContent';
import { Skeleton } from '@/components/ui/skeleton';

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<PropertyDetailSkeleton />}>
        <PropertyDetailContent propertyId={parseInt(id)} />
      </Suspense>
    </div>
  );
}

function PropertyDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-[400px] w-full mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="lg:col-span-1">
          <Skeleton className="h-[500px] w-full" />
        </div>
      </div>
    </div>
  );
}

