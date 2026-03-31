import { NextResponse } from "next/server";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InterviewReportPdf } from "@/components/reports/interview-report-pdf";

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

  const buffer = await renderToBuffer(React.createElement(InterviewReportPdf, { interview }));

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="interview-genie-${interview.id}.pdf"`
    }
  });
}
