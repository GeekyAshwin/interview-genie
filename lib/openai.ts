import OpenAI from "openai";
import { z } from "zod";
import { safeJsonParse } from "@/lib/utils";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const generatedQuestionSchema = z.object({
  question: z.string().min(5),
  expectedTags: z.array(z.string()).default([])
});

const questionsSchema = z.object({
  questions: z.array(generatedQuestionSchema)
});

const evaluationSchema = z.object({
  score: z.number().min(0).max(10),
  feedback: z.string(),
  improvements: z.array(z.string())
});

const reportSchema = z.object({
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestedTopics: z.array(z.string()),
  hiringReadinessScore: z.number().min(0).max(100),
  confidenceScore: z.number().min(0).max(100),
  summary: z.string()
});

async function createJson(prompt: string) {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "Return valid JSON only."
      },
      {
        role: "user",
        content: prompt
      }
    ]
  });

  return response.choices[0]?.message?.content ?? "{}";
}

export async function generateInterviewQuestions(input: {
  technology: string;
  experience: string;
  interviewType: string;
  difficulty: string;
  totalQuestions: number;
  resumeText: string;
  companyFocus?: string;
}) {
  const json = await createJson(`
Generate exactly ${input.totalQuestions} interview questions as JSON.
Technology: ${input.technology}
Experience: ${input.experience}
Interview type: ${input.interviewType}
Difficulty: ${input.difficulty}
Company focus: ${input.companyFocus ?? "General"}
Resume:
${input.resumeText || "No resume provided."}

Rules:
- Mix easy, medium, and hard questions progressively.
- No duplicates.
- Ask realistic interview questions.
- Return this JSON shape:
{
  "questions": [
    { "question": "string", "expectedTags": ["string"] }
  ]
}`);

  const parsed = questionsSchema.safeParse(safeJsonParse(json));
  if (!parsed.success || parsed.data.questions.length !== input.totalQuestions) {
    throw new Error("Failed to generate interview questions.");
  }

  return parsed.data.questions;
}

export async function evaluateInterviewAnswers(input: {
  technology: string;
  experience: string;
  answers: Array<{
    questionId: string;
    question: string;
    answer: string;
  }>;
}) {
  const dynamicEvaluationSchema = z.object({
    evaluations: z.array(
      z.object({
        questionId: z.string(),
        score: z.number().min(0).max(10),
        feedback: z.string(),
        improvements: z.array(z.string())
      })
    )
  });

  const json = await createJson(`
Evaluate all candidate answers for a technical interview.
Technology: ${input.technology}
Experience: ${input.experience}
Answers:
${JSON.stringify(input.answers)}

Score from 0 to 10 using:
- Technical Accuracy
- Depth of Knowledge
- Clarity
- Best Practices
- Real-world examples

Return this JSON shape:
{
  "evaluations": [
    {
      "questionId": "string",
      "score": 0,
      "feedback": "string",
      "improvements": ["string"]
    }
  ]
}`);

  const parsed = dynamicEvaluationSchema.safeParse(safeJsonParse(json));
  if (!parsed.success || parsed.data.evaluations.length !== input.answers.length) {
    throw new Error("Failed to evaluate interview answers.");
  }

  return parsed.data.evaluations;
}

export async function generateFinalReport(input: {
  technology: string;
  interviewType: string;
  totalScore: number;
  totalPossibleScore: number;
  answers: Array<{ question: string; answer: string; score: number; feedback: string }>;
}) {
  const json = await createJson(`
Create a concise but specific final interview report.
Technology: ${input.technology}
Interview type: ${input.interviewType}
Total score: ${input.totalScore}/${input.totalPossibleScore}
Answers:
${JSON.stringify(input.answers)}

Return this JSON shape:
{
  "strengths": ["string"],
  "weaknesses": ["string"],
  "suggestedTopics": ["string"],
  "hiringReadinessScore": 0,
  "confidenceScore": 0,
  "summary": "string"
}`);

  const parsed = reportSchema.safeParse(safeJsonParse(json));
  if (!parsed.success) {
    throw new Error("Failed to generate report.");
  }

  return parsed.data;
}
