'use client';

import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import TripForm from '@/components/TripForm';
import { useProtectedRoute } from '@/hooks/useAuth';

export default function CreateTripPage() {
  const { isLoading } = useProtectedRoute();
  const router = useRouter();

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <TripForm
          onSuccess={() => {
            router.push('/dashboard');
          }}
        />
      </div>
    </div>
  );
}
