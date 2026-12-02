import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Logo } from "@/components/planner/AppShell";
import { GeneratingOverlay } from "@/components/planner/bits";
import { actions, demoState, setState, uid } from "@/lib/planner/store";
import { addDays, buildWorkItems, planDay, todayStr } from "@/lib/planner/engine";
import type { Subject } from "@/lib/planner/types";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Get started — AI Study Planner" },
      { name: "description", content: "Add your subjects, exams, preparation and availability to generate your AI study plan." },
      { property: "og:title", content: "Get started — AI Study Planner" },
      { property: "og:description", content: "Set up your subjects and get a personalised study plan in a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Onboarding,
});

const COLORS = ["chart-5", "chart-1", "chart-3", "chart-2", "chart-4"];

function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [subs, setSubs] = useState<Subject[]>(() => demoState().subjects.map((s) => ({ ...s, hoursStudied: 0 })));
  const [hours, setHours] = useState<[number, number]>([18, 22]);
  const [gen, setGen] = useState(false);

  const patch = (id: string, p: Partial<Subject>) => setSubs((x) => x.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const finish = useCallback(() => {
    setState((s) => {
      const t = todayStr();
      const next = { ...s, name: name || "Student", onboarded: true, subjects: subs, tasks: [], plans: {}, history: {}, streak: 0, xp: 0,
        availability: Array.from({ length: 7 }, () => [...hours] as [number, number]) };
      next.plans = { [t]: planDay(next, t, buildWorkItems(next)) };
      return next;
    });
    nav({ to: "/dashboard" });
  }, [name, subs, hours, nav]);

  const steps = ["About you", "Subjects", "Availability"];
  return (
    <div className="min-h-screen bg-hero px-4 py-6">
      {gen && <GeneratingOverlay onDone={finish} />}
      <div className="mx-auto max-w-2xl">
        <Logo />
        <div className="mt-8 flex gap-2">
          {steps.map((s, i) => <div key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-gradient-primary" : "bg-muted"}`} />)}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Step {step + 1} of 3 · {steps[step]}</p>

        <div className="surface mt-4 p-6 animate-rise" key={step}>
          {step === 0 && (
            <div>
              <h1 className="text-2xl font-bold">What should we call you?</h1>
              <Input className="mt-5" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            </div>
          )}
          {step === 1 && (
            <div>
              <h1 className="text-2xl font-bold">Your subjects</h1>
              <p className="text-sm text-muted-foreground">Set exam dates and how prepared you feel.</p>
              <div className="mt-5 space-y-4">
                {subs.map((s) => (
                  <div key={s.id} className="rounded-xl border p-4">
                    <div className="flex gap-2">
                      <Input value={s.name} onChange={(e) => patch(s.id, { name: e.target.value })} />
                      <Input type="date" className="w-40" value={s.examDate ?? ""} onChange={(e) => patch(s.id, { examDate: e.target.value || undefined })} />
                      <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => setSubs((x) => x.filter((y) => y.id !== s.id))}><Trash2 className="size-4" /></Button>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-sm">
                      <span className="w-28 text-muted-foreground">Prepared {s.prep}%</span>
                      <Slider value={[s.prep]} max={100} step={5} onValueChange={([v]) => patch(s.id, { prep: v })} />
                      <select className="rounded-md border bg-background px-2 py-1" value={s.difficulty} onChange={(e) => patch(s.id, { difficulty: e.target.value as Subject["difficulty"] })}>
                        <option>Easy</option><option>Medium</option><option>Hard</option>
                      </select>
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={() => setSubs((x) => [...x, { id: uid(), name: "New subject", color: COLORS[x.length % 5], icon: "✦", prep: 50, difficulty: "Medium", importance: 3, examDate: addDays(todayStr(), 21), topics: [], hoursStudied: 0 }])}>
                  <Plus className="size-4" /> Add subject
                </Button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <h1 className="text-2xl font-bold">When can you study?</h1>
              <p className="text-sm text-muted-foreground">Daily window — you can fine-tune each day later in Settings.</p>
              <p className="mt-6 font-display text-3xl font-bold">{hours[0]}:00 – {hours[1]}:00</p>
              <Slider className="mt-5" value={hours} min={5} max={24} step={1} minStepsBetweenThumbs={1} onValueChange={(v) => setHours([v[0], v[1]])} />
              <p className="mt-3 text-sm text-muted-foreground">{hours[1] - hours[0]} hours per day</p>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-between">
          <Button variant="ghost" onClick={() => (step ? setStep(step - 1) : nav({ to: "/" }))}>Back</Button>
          {step < 2 ? (
            <Button onClick={() => setStep(step + 1)} disabled={step === 1 && !subs.length}>Continue</Button>
          ) : (
            <Button className="bg-gradient-primary shadow-glow" onClick={() => setGen(true)}>✨ Generate My AI Plan</Button>
          )}
        </div>
        <button className="mt-6 w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline" onClick={() => { actions.reset(); nav({ to: "/dashboard" }); }}>
          Skip — just show me the demo
        </button>
      </div>
    </div>
  );
}
