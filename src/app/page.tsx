import Form from "next/form";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PhoneChoice } from "@/components/phone-choice";
import { MOOD_LABEL } from "@/domain/describe";
import { MOODS } from "@/domain/place";

export default function Home() {
  return (
    <div data-scene="home" className="flex min-h-svh flex-col">
      <Header />
      <main className="shell flex flex-1 flex-col">
        <h1 className="pt-2 pb-3 font-sans text-xl leading-snug font-semibold md:text-2xl">
          What do you need tonight, Austin?
        </h1>
        <Form action="/tonight/heat" className="flex flex-1 flex-col justify-between gap-8">
          <div>
            {MOODS.map((mood) => (
              <button key={mood} type="submit" formAction={`/tonight/${mood}`} data-light={mood} className="mood">
                {MOOD_LABEL[mood]}
              </button>
            ))}
          </div>
          <PhoneChoice />
        </Form>
      </main>
      <Footer />
    </div>
  );
}
