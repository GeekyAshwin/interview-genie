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

  const totalPossibleScore = interview.totalQuestions * 10;
  const percentageScore = totalPossibleScore ? Math.round((interview.totalScore / totalPossibleScore) * 100) : 0;
  const genieCoinsAwarded = percentageScore >= 75 ? 50 : 0;

  return (
    <AppShell>
      <div className="grid gap-6">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Interview report</CardTitle>
            <CardDescription>
              {interview.customTechnology || interview.technology} - {interview.interviewType} - {interview.totalScore}/{totalPossibleScore}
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

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Final score</CardDescription>
              <CardTitle>
                {interview.totalScore}/{totalPossibleScore}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Performance summary</CardDescription>
              <CardTitle>{percentageScore}%</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Reward</CardDescription>
              <CardTitle>{genieCoinsAwarded ? `+${genieCoinsAwarded} GenieCoins` : "No bonus this round"}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>AI feedback</CardTitle>
            <CardDescription>Overall interview summary and coaching generated after the full session.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-7 text-muted-foreground">{interview.report?.summary ?? "Your interview summary is being prepared."}</p>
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
              <CardTitle>Improvements</CardTitle>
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
            <CardTitle>Suggested topics to study</CardTitle>
            <CardDescription>Focused follow-up topics based on your completed interview.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {(interview.report?.suggestedTopics ?? []).map((item) => (
              <div key={item} className="rounded-2xl border p-4 text-sm">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detailed review</CardTitle>
            <CardDescription>Answer breakdown generated after the interview is complete.</CardDescription>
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
