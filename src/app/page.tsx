'use client';

import dynamic from 'next/dynamic';

// Use dynamic import with ssr: false to prevent hydration mismatches 
// in complex structural design components that use Radix UI primitives.
const SlabDesignApp = dynamic(
  () => import("@/components/slab-design/SlabDesignApp").then(mod => mod.SlabDesignApp),
  { ssr: false }
);

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <SlabDesignApp />
    </main>
  );
}
