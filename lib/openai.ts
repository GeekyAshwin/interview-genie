import OpenAI from "openai";
import { z } from "zod";
import { safeJsonParse } from "@/lib/utils";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const questionsSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().min(5),
      expectedTags: z.array(z.string()).default([])
    })
  ).length(20)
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
  resumeText: string;
  companyFocus?: string;
}) {
  const json = await createJson(`
Generate exactly 20 interview questions as JSON.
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
  if (!parsed.success) {
    throw new Error("Failed to generate interview questions.");
  }

  return parsed.data.questions;
}

export async function evaluateInterviewAnswer(input: {
  question: string;
  answer: string;
  technology: string;
  experience: string;
}) {
  const json = await createJson(`
Evaluate the candidate answer for a technical interview.
Technology: ${input.technology}
Experience: ${input.experience}
Question: ${input.question}
Answer: ${input.answer}

Score from 0 to 10 using:
- Technical Accuracy
- Depth of Knowledge
- Clarity
- Best Practices
- Real-world examples

Return this JSON shape:
{
  "score": 0,
  "feedback": "string",
  "improvements": ["string"]
}`);

  const parsed = evaluationSchema.safeParse(safeJsonParse(json));
  if (!parsed.success) {
    throw new Error("Failed to evaluate answer.");
  }

  return parsed.data;
}

export async function generateFinalReport(input: {
  technology: string;
  interviewType: string;
  totalScore: number;
  answers: Array<{ question: string; answer: string; score: number; feedback: string }>;
}) {
  const json = await createJson(`
Create a concise but specific final interview report.
Technology: ${input.technology}
Interview type: ${input.interviewType}
Total score: ${input.totalScore}/200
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
