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
import { Bell, Download, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — AI Study Planner" },
      { name: "description", content: "Availability, session length, priority weights and appearance." },
      { property: "og:title", content: "Settings — AI Study Planner" },
      { property: "og:description", content: "Tune how the AI plans your study time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  const downloadData = () => {
    const file = new Blob([JSON.stringify(s, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "study-planner-data.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Your planner data was exported");
  };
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
          <h2 className="font-bold">Demo & reset</h2>
          <Button variant="outline" className="w-full" onClick={() => { actions.reset(); toast.success("Demo data restored"); }}>Load demo student (Alex)</Button>
          <Button variant="outline" className="w-full text-destructive" onClick={() => { if (confirm("Erase everything and start over?")) { actions.startFresh(""); nav({ to: "/onboarding" }); } }}>Start fresh</Button>
        </section>

        <section className="surface space-y-5 p-5">
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 size-5 text-primary" />
            <div className="min-w-0">
              <h2 className="font-bold">Reminders <span className="ml-1 rounded-full border px-2 py-0.5 align-middle text-[10px] font-medium text-muted-foreground">Delivery coming soon</span></h2>
              <p className="mt-1 text-sm text-muted-foreground">Choose what you’d like to receive. These preferences save on this device; delivery is not connected yet.</p>
            </div>
          </div>
          <div className="space-y-2">
            {([
              ["email", "Email reminder"],
              ["push", "Push notification"],
              ["calendar", "Calendar event"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex min-h-11 items-center justify-between gap-4 border-b pb-2 text-sm last:border-0">
                <span>{label}</span>
                <Switch checked={s.reminders[key]} onCheckedChange={(checked) => actions.update({ reminders: { ...s.reminders, [key]: checked } })} aria-label={label} />
              </label>
            ))}
          </div>
          <label className="block text-sm">Send reminder
            <select className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3" value={s.reminders.minutesBefore} onChange={(event) => actions.update({ reminders: { ...s.reminders, minutesBefore: Number(event.target.value) } })}>
              {[5, 10, 15, 30, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes before</option>)}
            </select>
          </label>
        </section>

        <section className="surface space-y-4 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 text-primary" />
            <div>
              <h2 className="font-bold">Your data</h2>
              <p className="mt-1 text-sm text-muted-foreground">Subjects, deadlines, availability, and study history are saved in this browser. This planner preview does not send them to a server or use them to train AI models.</p>
              <p className="mt-2 text-sm text-muted-foreground">There is no online account in this version. Export a copy or delete the planner data stored on this device.</p>
            </div>
          </div>
          <Button variant="outline" className="min-h-11 w-full" onClick={downloadData}><Download /> Export my data</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="outline" className="min-h-11 w-full text-destructive">Delete my account & data</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete planner data from this device?</AlertDialogTitle>
                <AlertDialogDescription>This removes your locally saved subjects, tasks, schedule, and study history. There is no online account to delete in this preview. This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my data</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { actions.clearData(); nav({ to: "/onboarding" }); }}>Delete data</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      </div>
    </AppShell>
  );
}
