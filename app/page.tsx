import Link from "next/link";
import { ArrowRight, BrainCircuit, ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/logo";

const features = [
  {
    title: "AI-generated interviews",
    description: "Generate structured 20-question interview loops tailored to stack, seniority, and resume context.",
    icon: BrainCircuit
  },
  {
    title: "Actionable evaluation",
    description: "Complete the full mock interview, then get a polished final report with strengths, gaps, and study guidance.",
    icon: ChartNoAxesCombined
  },
  {
    title: "Production-grade auth",
    description: "Credentials, Google OAuth, sessions, password resets, and protected SaaS routes out of the box.",
    icon: ShieldCheck
  }
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-14 flex items-center justify-between">
          <Logo />
          <div className="flex gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Start free</Link>
            </Button>
          </div>
        </header>

        <section className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-8">
            <div className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary">
              Mock interviews for modern engineers
            </div>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight md:text-6xl">
                Prepare like it's the final round, every single time.
              </h1>
              <p className="max-w-2xl text-lg text-muted-foreground">
                Interview Genie turns your resume and target stack into realistic technical interviews, instant
                feedback, and downloadable reports you can actually study from.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/register">
                  Launch dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/dashboard">Preview SaaS dashboard</Link>
              </Button>
            </div>
          </div>
          <Card className="border-primary/20 bg-card/70">
            <CardContent className="space-y-4 p-6">
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
                <p className="mb-2 text-sm text-primary">Live Interview Snapshot</p>
                <p className="text-lg font-semibold">Next.js Senior Frontend Interview</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Dynamic question counts - final AI evaluation - resume aware - progressive difficulty
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {features.map((feature) => (
                  <div key={feature.title} className="rounded-2xl border p-4">
                    <feature.icon className="mb-3 h-5 w-5 text-primary" />
                    <h2 className="font-medium">{feature.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
