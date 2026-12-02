import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";

type Phase = "ready" | "work" | "break" | "complete";

function clock(seconds: number) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function FocusTimer({ open, onOpenChange, sessionName }: { open: boolean; onOpenChange: (open: boolean) => void; sessionName: string }) {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [phase, setPhase] = useState<Phase>("ready");
  const [remaining, setRemaining] = useState(25 * 60);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        if (phase === "work") {
          setPhase("break");
          setRemaining(breakMinutes * 60);
          setDeadline(Date.now() + breakMinutes * 60_000);
        } else {
          setPhase("complete");
          setDeadline(null);
        }
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [breakMinutes, deadline, phase]);

  const start = () => {
    setPhase("work");
    setRemaining(workMinutes * 60);
    setDeadline(Date.now() + workMinutes * 60_000);
  };

  const toggleTimer = () => {
    if (deadline !== null) {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      setDeadline(null);
    } else {
      setDeadline(Date.now() + remaining * 1000);
    }
  };

  const reset = () => {
    setPhase("ready");
    setRemaining(workMinutes * 60);
    setDeadline(null);
  };

  const close = (nextOpen: boolean) => {
    if (!nextOpen) setDeadline(null);
    onOpenChange(nextOpen);
  };

  const phaseLength = phase === "break" ? breakMinutes * 60 : workMinutes * 60;
  const progress = phase === "complete" ? 100 : phase === "ready" ? 0 : Math.max(0, Math.min(100, ((phaseLength - remaining) / phaseLength) * 100));
  const circumference = 2 * Math.PI * 47;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Focus session</DialogTitle>
          <DialogDescription className="truncate">{sessionName}</DialogDescription>
        </DialogHeader>

        <div className="relative mx-auto grid size-52 place-items-center" role="progressbar" aria-label={`${phase === "break" ? "Break" : "Focus"} timer progress`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="47" fill="none" stroke="var(--muted)" strokeWidth="7" />
            <circle cx="60" cy="60" r="47" fill="none" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress / 100)} className="transition-[stroke-dashoffset] duration-300" />
          </svg>
          <div className="text-center">
            <p className="text-sm font-medium text-muted-foreground">{phase === "break" ? "Break" : phase === "complete" ? "Complete" : "Focus"}</p>
            <p className="mt-1 font-display text-4xl font-bold tabular-nums">{clock(remaining)}</p>
          </div>
        </div>

        {phase === "ready" && (
          <div className="space-y-5">
            <label className="block text-sm">Work · {workMinutes} min
              <Slider className="mt-3" value={[workMinutes]} min={5} max={60} step={5} onValueChange={([value]) => { if (value !== undefined) { setWorkMinutes(value); setRemaining(value * 60); } }} />
            </label>
            <label className="block text-sm">Break · {breakMinutes} min
              <Slider className="mt-3" value={[breakMinutes]} min={1} max={15} step={1} onValueChange={([value]) => { if (value !== undefined) setBreakMinutes(value); }} />
            </label>
            <Button className="min-h-11 w-full" onClick={start}><Play /> Start focus</Button>
          </div>
        )}

        {(phase === "work" || phase === "break") && (
          <div className="flex justify-center gap-2">
            <Button className="min-h-11 min-w-32" onClick={toggleTimer}>{deadline === null ? <Play /> : <Pause />}{deadline === null ? "Resume" : "Pause"}</Button>
            <Button variant="outline" className="min-h-11" aria-label="Reset focus timer" onClick={reset}><RotateCcw /> Reset</Button>
          </div>
        )}

        {phase === "complete" && <Button className="min-h-11 w-full" onClick={reset}>Start another focus</Button>}
      </DialogContent>
    </Dialog>
  );
}