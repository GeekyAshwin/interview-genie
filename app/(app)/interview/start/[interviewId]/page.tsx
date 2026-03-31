import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/app-shell";
import { QuestionPlayer } from "@/components/interview/question-player";

export default async function InterviewStartPage({ params }: { params: { interviewId: string } }) {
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
      questions: {
        orderBy: { order: "asc" }
      },
      answers: true
    }
  });

  if (!interview) {
    notFound();
  }

  if (interview.status === "COMPLETED") {
    redirect(`/interview/result/${interview.id}`);
  }

  const answeredQuestionIds = new Set(interview.answers.map((item) => item.questionId));
  const startingIndex = interview.questions.findIndex((item) => !answeredQuestionIds.has(item.id));

  return (
    <AppShell>
      <QuestionPlayer
        interviewId={interview.id}
        questions={interview.questions}
        startingIndex={startingIndex === -1 ? 0 : startingIndex}
      />
    </AppShell>
  );
}
