import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InterviewHistoryTable } from "@/components/dashboard/interview-history-table";

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const interviews = await prisma.interview.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <AppShell>
      <Card>
        <CardHeader>
          <CardTitle>Interview history</CardTitle>
          <CardDescription>Every interview session, report, and PDF export in one place.</CardDescription>
        </CardHeader>
        <CardContent>
          <InterviewHistoryTable interviews={interviews} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
