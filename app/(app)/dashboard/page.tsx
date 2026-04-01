import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InterviewHistoryTable } from "@/components/dashboard/interview-history-table";
import { PerformanceChart } from "@/components/dashboard/performance-chart";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const interviews = await prisma.interview.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 6
  });

  const totalScore = interviews.reduce((sum, interview) => sum + interview.totalScore, 0);
  const averageScore = interviews.length ? Math.round(totalScore / interviews.length) : 0;

  return (
    <AppShell>
      <section className="grid gap-6">
        <Card className="border-primary/20">
          <CardContent className="flex flex-col gap-6 p-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-primary">Welcome back</p>
              <h1 className="mt-3 text-4xl font-semibold">Your AI interview prep command center</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Launch fresh mock interviews, review trendlines, and download polished reports for every completed session.
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/interview/setup">Start mock interview</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardDescription>Total interviews</CardDescription>
              <CardTitle>{interviews.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Total score</CardDescription>
              <CardTitle>{totalScore}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Average score</CardDescription>
              <CardTitle>{averageScore}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Resume uploads</CardDescription>
              <CardTitle>
                {await prisma.resumeUpload.count({
                  where: { userId: session.user.id }
                })}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Interview history</CardTitle>
              <CardDescription>Track your past sessions and revisit downloadable reports.</CardDescription>
            </CardHeader>
            <CardContent>
              <InterviewHistoryTable interviews={interviews} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Performance graph</CardTitle>
              <CardDescription>Latest scores across mock interview attempts.</CardDescription>
            </CardHeader>
            <CardContent>
              <PerformanceChart
                scores={interviews.map((item) =>
                  item.totalQuestions ? Math.round((item.totalScore / (item.totalQuestions * 10)) * 100) : 0
                )}
              />
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
