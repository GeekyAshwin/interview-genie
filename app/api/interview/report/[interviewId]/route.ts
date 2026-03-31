import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { interviewId: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ interview });
}
