import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const interviewId = searchParams.get("interviewId");

  if (!interviewId) {
    return NextResponse.json({ error: "Missing interviewId query parameter." }, { status: 400 });
  }

  const interview = await prisma.interview.findFirst({
    where: {
      id: interviewId,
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
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ interview });
}
