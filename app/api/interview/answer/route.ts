import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { answerSubmissionSchema } from "@/lib/validations/interview";
import { submitInterviewAnswer } from "@/lib/interview-service";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const input = answerSubmissionSchema.parse(body);
    const result = await submitInterviewAnswer(input);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit answer." },
      { status: 400 }
    );
  }
}
