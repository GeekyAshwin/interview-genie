import { InterviewStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { extractResumeText } from "@/lib/resume";
import { evaluateInterviewAnswer, generateFinalReport, generateInterviewQuestions } from "@/lib/openai";

export async function createInterview(params: {
  userId: string;
  technology: string;
  customTechnology?: string;
  experience: string;
  interviewType: string;
  difficulty: string;
  companyFocus?: string;
  resumeFile?: File | null;
}) {
  let resumeUploadId: string | undefined;
  let resumeText = "";

  if (params.resumeFile) {
    resumeText = await extractResumeText(params.resumeFile);
    const resumeUpload = await prisma.resumeUpload.create({
      data: {
        userId: params.userId,
        fileName: params.resumeFile.name,
        mimeType: params.resumeFile.type || "application/octet-stream",
        extracted: resumeText
      }
    });
    resumeUploadId = resumeUpload.id;
  }

  const technology = params.technology === "Custom Input" ? params.customTechnology || "Custom Stack" : params.technology;
  const questions = await generateInterviewQuestions({
    technology,
    experience: params.experience,
    interviewType: params.interviewType,
    difficulty: params.difficulty,
    resumeText,
    companyFocus: params.companyFocus
  });

  return prisma.interview.create({
    data: {
      userId: params.userId,
      technology: params.technology,
      customTechnology: params.customTechnology,
      experience: params.experience,
      interviewType: params.interviewType,
      difficulty: params.difficulty,
      companyFocus: params.companyFocus,
      resumeUploadId,
      questions: {
        create: questions.map((question, index) => ({
          order: index + 1,
          question: question.question,
          expectedTags: question.expectedTags
        }))
      }
    },
    include: {
      questions: {
        orderBy: { order: "asc" }
      }
    }
  });
}

export async function submitInterviewAnswer(params: {
  interviewId: string;
  questionId: string;
  answer: string;
}) {
  const interview = await prisma.interview.findUnique({
    where: { id: params.interviewId },
    include: {
      questions: { orderBy: { order: "asc" } }
    }
  });

  if (!interview) {
    throw new Error("Interview not found.");
  }

  const question = interview.questions.find((item) => item.id === params.questionId);
  if (!question) {
    throw new Error("Question not found.");
  }

  const evaluation = await evaluateInterviewAnswer({
    question: question.question,
    answer: params.answer,
    technology: interview.customTechnology || interview.technology,
    experience: interview.experience
  });

  await prisma.answer.upsert({
    where: { questionId: params.questionId },
    create: {
      interviewId: interview.id,
      questionId: params.questionId,
      answer: params.answer,
      score: evaluation.score,
      feedback: evaluation.feedback,
      improvements: evaluation.improvements
    },
    update: {
      answer: params.answer,
      score: evaluation.score,
      feedback: evaluation.feedback,
      improvements: evaluation.improvements
    }
  });

  const answers = await prisma.answer.findMany({
    where: { interviewId: interview.id }
  });

  const totalScore = answers.reduce((sum, answer) => sum + answer.score, 0);
  const averageScore = answers.length ? totalScore / answers.length : 0;
  const completed = answers.length >= 20;

  await prisma.interview.update({
    where: { id: interview.id },
    data: {
      totalScore,
      averageScore,
      status: completed ? InterviewStatus.COMPLETED : InterviewStatus.IN_PROGRESS,
      completedAt: completed ? new Date() : null
    }
  });

  if (completed) {
    const answerDetails = await prisma.answer.findMany({
      where: { interviewId: interview.id },
      include: { question: true },
      orderBy: { createdAt: "asc" }
    });

    const report = await generateFinalReport({
      technology: interview.customTechnology || interview.technology,
      interviewType: interview.interviewType,
      totalScore,
      answers: answerDetails.map((item) => ({
        question: item.question.question,
        answer: item.answer,
        score: item.score,
        feedback: item.feedback
      }))
    });

    await prisma.report.upsert({
      where: { interviewId: interview.id },
      create: {
        interviewId: interview.id,
        totalScore,
        strengths: report.strengths,
        weaknesses: report.weaknesses,
        suggestedTopics: report.suggestedTopics,
        hiringReadinessScore: report.hiringReadinessScore,
        confidenceScore: report.confidenceScore,
        summary: report.summary
      },
      update: {
        totalScore,
        strengths: report.strengths,
        weaknesses: report.weaknesses,
        suggestedTopics: report.suggestedTopics,
        hiringReadinessScore: report.hiringReadinessScore,
        confidenceScore: report.confidenceScore,
        summary: report.summary
      }
    });
  }

  const nextQuestion = interview.questions.find((item) => item.order === question.order + 1);

  return {
    evaluation,
    completed,
    nextQuestionId: nextQuestion?.id ?? null
  };
}
