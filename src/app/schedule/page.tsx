import { getSchedules } from "@/lib/supabase/schedules";

export default async function SchedulePage() {
  const schedules = await getSchedules();

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-4xl font-bold">
        Schedule
      </h1>

      <div className="space-y-4">
        {schedules.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-zinc-800 p-4"
          >
            <h2>{item.title}</h2>

            <p className="text-zinc-400">
              {item.day}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}