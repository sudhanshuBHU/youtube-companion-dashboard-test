// This is the main server component. It fetches the initial data on the server
// and passes it down to the client components. This ensures a fast initial load.
// Client-side interactions will then trigger API calls to update the state.

import { VideoDetailsCard } from './components/video-details-card';
import { CommentsSection } from './components/comments-section';
import { NotesSection } from './components/note-section';
import { Toaster } from "@/components/ui/sonner"

async function getDashboardData() {
  // This URL must be absolute when fetching on the server-side.
  const baseUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/video`, { cache: 'no-store' }); // No caching, we always want fresh data.

  if (!res.ok) {
    throw new Error('Failed to fetch dashboard data. Check your API server.');
  }
  return res.json();
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  // const videoId = process.env.YOUTUBE_VIDEO_ID!;

  return (
    <main className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6 tracking-tight">YouTube Companion Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          <VideoDetailsCard video={data.video} />
          <CommentsSection initialComments={data.comments} />
        </div>

        <div className="lg:col-span-1">
          <NotesSection initialNotes={data.notes} />
        </div>

      </div>
       <Toaster richColors />
    </main>
  );
}