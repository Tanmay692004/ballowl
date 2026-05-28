import { Orb } from "@/components/assistant/orb";
import { IntentCard } from "@/components/assistant/intent-card";
import { intents } from "@/data/intents";
import { AssistantPanel } from "@/components/assistant/assistant-panel";


export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-6 text-white">

      {/* background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.15),transparent_70%)]" />

      <div className="absolute top-1/3 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* content */}
      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center">

        <Orb />

        <div className="mt-10 text-center">
          <h1 className="text-5xl font-bold tracking-tight">
            Ball Owl
          </h1>

          <p className="mt-4 text-zinc-400">
            what's the vibe tonight?
          </p>
        </div>

        {/* intents */}
        <div className="mt-12 grid w-full gap-4 md:grid-cols-2">
          {intents.map((intent) => (
            <IntentCard
              key={intent.title}
              title={intent.title}
              description={intent.description}
            />
          ))}
        </div>

        <AssistantPanel />

      </div>
    </main>
  );
}