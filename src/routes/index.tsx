import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Brain, CalendarClock, RefreshCw, Target, LineChart, Lightbulb, Check, BookOpen, FileUp, CalendarDays, GraduationCap, Clock3, Users, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, ThemeToggle } from "@/components/planner/AppShell";
import { Bar, PriorityBadge } from "@/components/planner/bits";
import { actions } from "@/lib/planner/store";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Study Planner — Tell us what to study, AI decides when" },
      { name: "description", content: "Turn your subjects, deadlines and exams into an optimized, adaptive study timetable powered by an AI priority engine." },
      { property: "og:title", content: "AI Study Planner" },
      { property: "og:description", content: "Tell us what you need to study. AI decides when and how." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Target, title: "Priority engine", text: "Every task is scored on deadline proximity, weakness, importance and effort." },
  { icon: CalendarClock, title: "Auto timetable", text: "Fits focused sessions and breaks into the hours you actually have." },
  { icon: RefreshCw, title: "Adaptive re-planning", text: "Missed a session? Work is redistributed and the change explained." },
  { icon: Lightbulb, title: "Explainable AI", text: "See exactly why Calculus beat Chemistry for tonight's slot." },
  { icon: LineChart, title: "Progress analytics", text: "Track hours, streaks and preparation trends per subject." },
  { icon: Brain, title: "Exam countdown", text: "Revision ramps up automatically as exam day approaches." },
];

const STEPS = [
  { n: "01", icon: BookOpen, title: "Add your subjects", text: "Enter exams, topics, deadlines and the hours you can study." },
  { n: "02", icon: Target, title: "Work gets a score", text: "The priority engine weighs deadlines, preparation, importance and effort." },
  { n: "03", icon: CalendarDays, title: "Your timetable takes shape", text: "Focused sessions and breaks fit into your actual free hours." },
  { n: "04", icon: RefreshCw, title: "The plan can adapt", text: "When a session is missed, re-plan the remaining work around your day." },
];

const SCORE_FACTORS = [
  { label: "Deadline proximity", value: 85 },
  { label: "Preparation gap", value: 60 },
  { label: "Academic importance", value: 80 },
  { label: "Estimated effort", value: 45 },
];

const FAQS = [
  ["What happens if I miss a study session?", "Mark it as missed and choose Re-plan. The planner will redistribute remaining work around the time you still have."],
  ["Can I use this for multiple semesters?", "Yes. You can update or remove subjects and deadlines when your semester changes."],
  ["Does it work for non-STEM subjects?", "Yes. Add any subject, reading, essay, project or exam; the planner uses the information you provide."],
  ["How is my data protected?", "In this preview, your planner data stays in browser storage on this device and is not sent to a server or used for model training."],
  ["Can I cancel anytime?", "Paid plans are a preview only; checkout and subscriptions are not connected yet, so there is nothing to cancel."],
  ["Is there a free plan?", "Yes. The Free tier is available for trying the planner with a limited number of subjects."],
];

const COMMUNITY_STATS = [
  ["12,000+", "plans created"],
  ["4.8 / 5", "average rating"],
  ["40+", "universities"],
];

const CAMPUS_NAMES = ["Northbridge College", "Oakfield University", "Westlake Institute", "Riverside Campus"];

const TESTIMONIALS = [
  { quote: "I finally stopped deciding what to study every night. The plan gives me a place to start.", name: "Maya Chen", school: "Northbridge College" },
  { quote: "Seeing the reason behind each priority made my exam weeks feel a lot more manageable.", name: "Jordan Patel", school: "Oakfield University" },
  { quote: "I can fit real study sessions around work instead of making a schedule I never follow.", name: "Sam Rivera", school: "Westlake Institute" },
];

function Landing() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-hero">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex">
              <a href="#how-it-works" className="transition hover:text-foreground">How it works</a>
              <a href="#pricing" className="transition hover:text-foreground">Pricing</a>
              <a href="#faq" className="transition hover:text-foreground">FAQ</a>
            </nav>
            <ThemeToggle />
            <Button className="min-h-11" onClick={() => nav({ to: "/onboarding" })}>Start free</Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="animate-rise">
          <span className="inline-flex min-h-9 items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-low" /> Built for students juggling many subjects
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-5xl">
            Tell us what to study.<br /><span className="text-gradient">AI decides when & how.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Add your subjects, exams and free hours. Get a prioritised daily plan that adapts every time life happens.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="min-h-11 bg-gradient-primary shadow-glow" onClick={() => nav({ to: "/onboarding" })}>
              Start free <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" className="min-h-11" onClick={() => { actions.reset(); nav({ to: "/dashboard" }); }}>Try the demo</Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">No payment details needed for the free preview.</p>
        </div>

        <div className="surface overflow-hidden p-4 animate-rise sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b pb-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Student dashboard preview</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Today · sample data</p>
            </div>
            <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">PRODUCT PREVIEW</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">4</p><p className="text-[10px] text-muted-foreground">subjects</p></div>
            <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">3h 20m</p><p className="text-[10px] text-muted-foreground">planned</p></div>
            <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">7 days</p><p className="text-[10px] text-muted-foreground">streak</p></div>
          </div>
          <p className="mt-5 text-xs font-medium text-muted-foreground">Tonight's plan · 6 PM – 10 PM</p>
          <div className="mt-3 space-y-2">
            {[
              ["Calculus — Derivatives", "6:00 – 6:50 PM", "High", 85],
              ["Programming Assignment 3", "7:00 – 7:36 PM", "Medium", 60],
              ["Electronics — Diodes", "7:46 – 8:36 PM", "Medium", 61],
            ].map(([t, time, lv, sc]) => (
              <div key={t as string} className="flex items-center justify-between gap-3 border-b py-2 last:border-0">
                <div className="min-w-0"><p className="truncate text-sm font-medium">{t}</p><p className="text-xs text-muted-foreground">{time}</p></div>
                <PriorityBadge level={lv as "High"} score={sc as number} />
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-accent p-3 text-sm text-accent-foreground">
            <p className="font-semibold">Why Calculus first?</p>
            <p className="mt-1 text-xs opacity-90">Exam in 10 days · Preparation only 40% · Hard subject</p>
            <Bar value={40} className="mt-3" tone="High" />
          </div>
        </div>
      </section>

      <section className="border-y bg-card/70 py-10" aria-label="Sample community information">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-bold">A community at a glance</h2>
            <p className="text-xs text-muted-foreground">Illustrative figures and names only — not actual user or partner claims.</p>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 border-y py-5 text-center sm:gap-6">
            {COMMUNITY_STATS.map(([value, label]) => <div key={label}><p className="font-display text-xl font-bold sm:text-2xl">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {CAMPUS_NAMES.map((name) => <span key={name} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted-foreground sm:text-sm"><GraduationCap className="size-4" />{name}</span>)}
          </div>
          <p className="mt-1 text-center text-[10px] text-muted-foreground">Sample university wordmarks</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6" id="features">
        <h2 className="text-3xl font-bold">Everything a busy semester needs</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="surface lift p-5">
              <Icon className="size-6 text-primary" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y bg-card/50 py-16" id="how-it-works">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold text-primary">A clear path from coursework to a plan</p>
            <h2 className="mt-2 text-3xl font-bold">How the planner works</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {STEPS.map(({ n, icon: Icon, title, text }) => <div key={n} className="flex gap-3 border-t pt-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-5" /></span>
                <div><p className="text-xs font-semibold text-muted-foreground">STEP {n}</p><h3 className="mt-1 font-semibold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>
              </div>)}
            </div>
          </div>
          <div className="border-l-0 bg-background/70 p-5 sm:p-6 lg:border-l lg:pl-8">
            <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-primary" /> Example priority breakdown</div>
            <p className="mt-2 text-sm text-muted-foreground">Calculus practice · illustrative score signals</p>
            <div className="mt-5 space-y-4">
              {SCORE_FACTORS.map(({ label, value }) => <div key={label}>
                <div className="flex justify-between gap-4 text-sm"><span>{label}</span><span className="shrink-0 font-semibold tabular-nums">{value}/100</span></div>
                <Bar value={value} className="mt-2 h-2" />
              </div>)}
            </div>
            <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">The score considers all four factors together; the values shown are an example, not a live calculation.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6" id="import">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold text-primary">Bring your semester together</p>
            <h2 className="mt-2 text-3xl font-bold">Import your data</h2>
            <p className="mt-3 max-w-md text-muted-foreground">Start with the details you have. More ways to connect your coursework are planned.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 border-t py-4 sm:col-span-2"><BookOpen className="mt-1 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">Manual entry</h3><p className="mt-1 text-sm text-muted-foreground">Add subjects, topics, exams and assignments in the planner.</p><Button asChild variant="link" className="mt-1 min-h-11 px-0"><Link to="/subjects">Add a subject <ArrowRight /></Link></Button></div></div>
            <div className="flex items-start gap-3 border-t py-4"><FileUp className="mt-1 size-5 shrink-0 text-muted-foreground" /><div><h3 className="font-semibold">Syllabus or PDF upload</h3><p className="mt-1 text-sm text-muted-foreground">Coming soon</p></div></div>
            <div className="flex items-start gap-3 border-t py-4"><CalendarDays className="mt-1 size-5 shrink-0 text-muted-foreground" /><div><h3 className="font-semibold">Google Calendar & Outlook</h3><p className="mt-1 text-sm text-muted-foreground">Calendar sync · Coming soon</p></div></div>
            <div className="flex items-start gap-3 border-t py-4 sm:col-span-2"><ShieldCheck className="mt-1 size-5 shrink-0 text-muted-foreground" /><div><h3 className="font-semibold">Canvas & Moodle</h3><p className="mt-1 text-sm text-muted-foreground">LMS import is coming soon.</p></div></div>
          </div>
        </div>
      </section>

      <section className="border-y bg-card/60 py-16" aria-labelledby="stories-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-sm font-semibold text-primary">Student stories</p><h2 id="stories-title" className="mt-2 text-3xl font-bold">Made for real study weeks</h2></div>
            <p className="text-xs text-muted-foreground">Placeholder testimonials — not verified reviews.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((story) => <figure key={story.name} className="surface p-5">
              <div className="flex gap-1 text-primary" aria-label="Sample rating"><span>★★★★★</span></div>
              <blockquote className="mt-4 text-sm leading-6">“{story.quote}”</blockquote>
              <figcaption className="mt-5 border-t pt-4"><p className="font-semibold">{story.name}</p><p className="text-xs text-muted-foreground">{story.school} · placeholder</p></figcaption>
            </figure>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6" id="pricing">
        <div className="text-center">
          <p className="text-sm font-semibold text-primary">Plans for every semester</p>
          <h2 className="mt-2 text-3xl font-bold">Start with what you need</h2>
          <p className="mt-3 text-sm text-muted-foreground">Plan descriptions are previews. Paid checkout is not connected.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="surface flex flex-col p-5">
            <div><h3 className="text-xl font-bold">Free</h3><p className="mt-1 text-sm text-muted-foreground">A simple start to a more organized week.</p></div>
            <ul className="my-6 flex-1 space-y-3 text-sm">{["Limited subjects", "Basic daily study plan", "Progress tracking"].map((item) => <li key={item} className="flex gap-2"><Check className="size-4 shrink-0 text-low" />{item}</li>)}</ul>
            <Button className="min-h-11 w-full" onClick={() => nav({ to: "/onboarding" })}>Start free</Button>
          </div>
          <div className="surface relative flex flex-col border-primary p-5">
            <span className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold text-primary-foreground">Most popular</span>
            <div className="pr-24"><h3 className="text-xl font-bold">Student Plus</h3><p className="mt-1 text-sm text-muted-foreground">For a fuller, changing semester.</p></div>
            <ul className="my-6 flex-1 space-y-3 text-sm">{["Unlimited subjects", "Adaptive re-planning", "Detailed analytics"].map((item) => <li key={item} className="flex gap-2"><Check className="size-4 shrink-0 text-low" />{item}</li>)}</ul>
            <Button variant="outline" className="min-h-11 w-full" onClick={() => nav({ to: "/onboarding" })}>Start trial</Button>
          </div>
          <div className="surface flex flex-col p-5">
            <div><h3 className="text-xl font-bold">Pro</h3><p className="mt-1 text-sm text-muted-foreground">For students who want everything connected.</p></div>
            <ul className="my-6 flex-1 space-y-3 text-sm">{["Everything in Student Plus", "Calendar sync", "Priority support"].map((item) => <li key={item} className="flex gap-2"><Check className="size-4 shrink-0 text-low" />{item}</li>)}</ul>
            <Button variant="outline" className="min-h-11 w-full" onClick={() => nav({ to: "/onboarding" })}>Start trial</Button>
          </div>
        </div>
      </section>

      <section className="border-y bg-card/60 py-16" id="faq">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-6 lg:grid-cols-[0.7fr_1.3fr]">
          <div><p className="text-sm font-semibold text-primary">Questions, answered</p><h2 className="mt-2 text-3xl font-bold">Frequently asked</h2></div>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map(([question, answer], index) => <AccordionItem key={question} value={`faq-${index}`}>
              <AccordionTrigger className="min-h-11 text-left">{question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{answer}</AccordionContent>
            </AccordionItem>)}
          </Accordion>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p className="text-xs text-muted-foreground">Your semester, planned around your life.</p>
        <Button variant="outline" className="min-h-11" onClick={() => nav({ to: "/dashboard" })}>Try the demo</Button>
      </footer>

      <section className="sr-only" aria-label="Additional product information">
        <Clock3 /><Users />
      </section>
    </div>
  );
}
