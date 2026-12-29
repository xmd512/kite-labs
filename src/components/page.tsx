import { Footer } from "./footer";
import { Header } from "./header";

/** A page made of words: about, agents, pass, not found. */
export function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div data-scene="page" className="flex min-h-svh flex-col">
      <Header />
      <main className="shell flex-1 pt-4 pb-12">
        <h1 className="title max-w-5xl">{title}</h1>
        <div className="prose mt-8 text-lg">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
