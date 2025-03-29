import Link from "next/link";
import { ArrowRight, Users, Calendar, Video } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary to-primary/20 opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>
        <div className="container mx-auto py-24 sm:py-32">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center">
              <div className="mb-8">
                <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20">
                  New Platform
                </span>
              </div>
              <h1 className="mb-6">
                Find humans,<br />
                <span className="text-primary">hangout</span>
              </h1>
              <p className="mb-8 text-lg text-muted-foreground">
                Connect your Meetup and Eventbrite accounts to discover like-minded people
                and jump into quick voice and video chats.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/auth/signin" className="btn btn-primary">
                  Get started
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href="/about" className="btn btn-ghost">
                  Learn more
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-3xl" />
              <div className="relative rounded-3xl border bg-card/50 backdrop-blur-sm p-8 shadow-xl">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-primary/10 p-3">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Connect with People</h3>
                      <p className="text-sm text-muted-foreground">Find like-minded individuals</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-primary/10 p-3">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Join Events</h3>
                      <p className="text-sm text-muted-foreground">Discover local meetups</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="rounded-full bg-primary/10 p-3">
                      <Video className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Video Chat</h3>
                      <p className="text-sm text-muted-foreground">Connect face-to-face</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Section */}
      <section className="section">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="mb-4">Everything you need to meet new people</h2>
            <p className="text-lg text-muted-foreground">
              Our platform combines the best of social events and real-time communication
              to help you connect with people who share your interests.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="card group">
              <div className="mb-4 rounded-full bg-primary/10 p-3 w-fit">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2">Connect Accounts</h3>
              <p className="text-muted-foreground">
                Link your Meetup and Eventbrite accounts to import your interests and event history.
              </p>
            </div>
            <div className="card group">
              <div className="mb-4 rounded-full bg-primary/10 p-3 w-fit">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2">Find Matches</h3>
              <p className="text-muted-foreground">
                Discover people with similar interests based on your event participation and preferences.
              </p>
            </div>
            <div className="card group">
              <div className="mb-4 rounded-full bg-primary/10 p-3 w-fit">
                <Video className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2">Chat & Connect</h3>
              <p className="text-muted-foreground">
                Jump into quick voice and video chats with matched users to make new connections.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 