import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function InterviewResultPage({ params }: { params: { interviewId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const interview = await prisma.interview.findFirst({
    where: {
      id: params.interviewId,
      userId: session.user.id
    },
    include: {
      answers: {
        include: { question: true },
        orderBy: { createdAt: "asc" }
      },
      report: true
    }
  });

  if (!interview) {
    notFound();
  }

  return (
    <AppShell>
      <div className="grid gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Interview report</CardTitle>
            <CardDescription>
              {interview.customTechnology || interview.technology} - {interview.interviewType} - {interview.totalScore}/200
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href={`/api/interview/report/${interview.id}/pdf`}>Download PDF</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/history">Back to history</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Strengths</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(interview.report?.strengths ?? []).map((item) => (
                <div key={item} className="rounded-2xl border p-3 text-sm">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Weaknesses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(interview.report?.weaknesses ?? []).map((item) => (
                <div key={item} className="rounded-2xl border p-3 text-sm">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Per-question evaluation</CardTitle>
            <CardDescription>Review every answer with AI scoring and coaching.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {interview.answers.map((answer) => (
              <div key={answer.id} className="rounded-3xl border p-5">
                <p className="text-sm text-primary">Question {answer.question.order}</p>
                <h3 className="mt-2 font-medium">{answer.question.question}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{answer.answer}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">{answer.score}/10</span>
                  <span className="text-muted-foreground">{answer.feedback}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
