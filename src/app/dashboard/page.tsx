import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {session.user?.name}
              </span>
              {session.user?.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || ""}
                  className="h-8 w-8 rounded-full"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold">Your Events</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              View and manage your connected events from Meetup and Eventbrite.
            </p>
            <Link
              href="/dashboard/events"
              className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary/90"
            >
              View events →
            </Link>
          </div>

          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold">Find Matches</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Discover people with similar interests based on your event history.
            </p>
            <Link
              href="/dashboard/matches"
              className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary/90"
            >
              View matches →
            </Link>
          </div>

          <div className="rounded-lg border p-6">
            <h2 className="text-lg font-semibold">Chat Rooms</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Join voice and video chat rooms with your matched connections.
            </p>
            <Link
              href="/dashboard/chat"
              className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary/90"
            >
              View chat rooms →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
} 