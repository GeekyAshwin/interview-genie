import { z } from "zod";

export const interviewSetupSchema = z.object({
  technology: z.string().min(1),
  customTechnology: z.string().optional(),
  experience: z.enum(["0-1", "1-3", "3-5", "5+"]),
  interviewType: z.enum(["Technical", "HR", "System Design", "Mixed"]),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  totalQuestions: z.coerce.number().int().refine((value) => [5, 10, 15, 20, 50].includes(value), {
    message: "Unsupported question count."
  }),
  companyFocus: z.string().optional()
});

export const answerSubmissionSchema = z.object({
  interviewId: z.string().min(1),
  questionId: z.string().min(1),
  answer: z.string().min(10, "Please provide a more complete answer.")
});
