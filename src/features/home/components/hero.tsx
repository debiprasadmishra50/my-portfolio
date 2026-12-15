import { profile } from "@/content";

export function Hero() {
  return (
    <section className="bg-linear-to-br from-blue-600 to-purple-600 px-6 py-24 text-white sm:py-32">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-widest text-white/80">{profile.location}</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-6xl">{profile.name}</h1>
        <p className="mt-2 text-xl text-white/90 sm:text-2xl">{profile.headline}</p>
        <p className="mt-6 max-w-2xl text-lg text-white/90">{profile.summary}</p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-semibold text-purple-700 hover:bg-surface focus-visible:outline-white"
        >
          Get in touch
        </a>
      </div>
    </section>
  );
}
