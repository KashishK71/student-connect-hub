import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { AppShell } from "@/components/planner/AppShell";
import { PageHeader } from "@/components/planner/bits";
import { actions, usePlanner } from "@/lib/planner/store";
import { DEFAULT_WEIGHTS } from "@/lib/planner/engine";
import type { Weights } from "@/lib/planner/types";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — AI Study Planner" },
      { name: "description", content: "Availability, session length, priority weights and appearance." },
      { property: "og:title", content: "Settings — AI Study Planner" },
      { property: "og:description", content: "Tune how the AI plans your study time." },
    ],
  }),
  component: SettingsPage,
});

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const W: { k: keyof Weights; l: string }[] = [
  { k: "proximity", l: "Deadline / exam proximity" }, { k: "weakness", l: "Preparation weakness" },
  { k: "importance", l: "Academic importance" }, { k: "effort", l: "Estimated effort" },
];

function SettingsPage() {
  const s = usePlanner();
  const nav = useNavigate();
  return (
    <AppShell>
      <PageHeader title="Settings" sub="Changes are saved instantly on this device." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface space-y-4 p-5">
          <h2 className="font-bold">Profile & appearance</h2>
          <label className="block text-sm">Name<Input className="mt-1" value={s.name} onChange={(e) => actions.update({ name: e.target.value })} /></label>
          <div className="flex items-center justify-between text-sm">
            <span>Theme</span>
            <Button variant="outline" size="sm" onClick={actions.toggleTheme}>{s.theme === "dark" ? "🌙 Dark" : "☀️ Light"}</Button>
          </div>
          <label className="block text-sm">Session length · {s.sessionMin} min<Slider className="mt-3" value={[s.sessionMin]} min={25} max={90} step={5} onValueChange={([v]) => actions.update({ sessionMin: v })} /></label>
          <label className="block text-sm">Break length · {s.breakMin} min<Slider className="mt-3" value={[s.breakMin]} min={5} max={30} step={5} onValueChange={([v]) => actions.update({ breakMin: v })} /></label>
        </section>

        <section className="surface p-5">
          <h2 className="font-bold">Daily availability</h2>
          <div className="mt-4 space-y-4">
            {DAYS.map((d, i) => {
              const [a, b] = s.availability[i];
              return (
                <div key={d} className="text-sm">
                  <div className="flex justify-between"><span>{d}</span><span className="text-muted-foreground">{a}:00 – {b}:00 · {b - a}h</span></div>
                  <Slider className="mt-2" value={[a, b]} min={5} max={24} step={1} minStepsBetweenThumbs={0}
                    onValueChange={([x, y]) => actions.update({ availability: s.availability.map((v, j) => (j === i ? [x, y] : v)) as [number, number][] })} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="font-bold">AI priority weights</h2>
          <p className="text-xs text-muted-foreground">How much each factor matters when ranking work.</p>
          <div className="mt-4 space-y-4">
            {W.map(({ k, l }) => (
              <label key={k} className="block text-sm">{l} · {Math.round(s.weights[k] * 100)}%
                <Slider className="mt-2" value={[s.weights[k] * 100]} max={60} step={5} onValueChange={([v]) => actions.update({ weights: { ...s.weights, [k]: v / 100 } })} />
              </label>
            ))}
            <Button variant="ghost" size="sm" onClick={() => actions.update({ weights: DEFAULT_WEIGHTS })}>Reset weights</Button>
          </div>
        </section>

        <section className="surface space-y-3 p-5">
          <h2 className="font-bold">Data</h2>
          <Button variant="outline" className="w-full" onClick={() => { actions.reset(); toast.success("Demo data restored"); }}>Load demo student (Alex)</Button>
          <Button variant="outline" className="w-full text-destructive" onClick={() => { if (confirm("Erase everything and start over?")) { actions.startFresh(""); nav({ to: "/onboarding" }); } }}>Start fresh</Button>
        </section>
      </div>
    </AppShell>
  );
}
