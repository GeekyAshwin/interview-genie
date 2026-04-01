import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createInterview } from "@/lib/interview-service";
import { interviewSetupSchema } from "@/lib/validations/interview";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const parsed = interviewSetupSchema.parse({
      technology: formData.get("technology"),
      customTechnology: formData.get("customTechnology") || undefined,
      experience: formData.get("experience"),
      interviewType: formData.get("interviewType"),
      difficulty: formData.get("difficulty"),
      totalQuestions: formData.get("totalQuestions"),
      companyFocus: formData.get("companyFocus") || undefined
    });

    const resume = formData.get("resume");
    const interview = await createInterview({
      userId: session.user.id,
      ...parsed,
      resumeFile: resume instanceof File && resume.size > 0 ? resume : null
    });

    return NextResponse.json({ interviewId: interview.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create interview." },
      { status: 400 }
    );
  }
}
