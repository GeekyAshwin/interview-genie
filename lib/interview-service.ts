import { InterviewStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { extractResumeText } from "@/lib/resume";
import { evaluateInterviewAnswers, generateFinalReport, generateInterviewQuestions } from "@/lib/openai";

export async function createInterview(params: {
  userId: string;
  technology: string;
  customTechnology?: string;
  experience: string;
  interviewType: string;
  difficulty: string;
  totalQuestions: number;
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
    totalQuestions: params.totalQuestions,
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
      totalQuestions: params.totalQuestions,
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

  if (interview.status === InterviewStatus.COMPLETED) {
    return {
      completed: true
    };
  }

  const question = interview.questions.find((item) => item.id === params.questionId);
  if (!question) {
    throw new Error("Question not found.");
  }

  await prisma.answer.upsert({
    where: { questionId: params.questionId },
    create: {
      interviewId: interview.id,
      questionId: params.questionId,
      answer: params.answer,
      score: 0,
      feedback: "",
      improvements: []
    },
    update: {
      answer: params.answer,
      score: 0,
      feedback: "",
      improvements: []
    }
  });

  const answers = await prisma.answer.findMany({
    where: { interviewId: interview.id }
  });

  const completed = answers.length >= interview.totalQuestions;

  await prisma.interview.update({
    where: { id: interview.id },
    data: {
      totalScore: 0,
      averageScore: 0,
      status: InterviewStatus.IN_PROGRESS,
      completedAt: null
    }
  });

  if (completed) {
    const answerDetails = await prisma.answer.findMany({
      where: { interviewId: interview.id },
      include: { question: true },
      orderBy: { createdAt: "asc" }
    });

    const evaluations = await evaluateInterviewAnswers({
      technology: interview.customTechnology || interview.technology,
      experience: interview.experience,
      answers: answerDetails.map((item) => ({
        questionId: item.questionId,
        question: item.question.question,
        answer: item.answer
      }))
    });

    const evaluationMap = new Map(evaluations.map((item) => [item.questionId, item]));

    await prisma.$transaction(
      answerDetails.map((item) =>
        prisma.answer.update({
          where: { id: item.id },
          data: {
            score: evaluationMap.get(item.questionId)?.score ?? 0,
            feedback: evaluationMap.get(item.questionId)?.feedback ?? "",
            improvements: evaluationMap.get(item.questionId)?.improvements ?? []
          }
        })
      )
    );

    const evaluatedAnswers = answerDetails.map((item) => {
      const evaluation = evaluationMap.get(item.questionId);
      return {
        ...item,
        score: evaluation?.score ?? 0,
        feedback: evaluation?.feedback ?? ""
      };
    });

    const totalScore = evaluatedAnswers.reduce((sum, item) => sum + item.score, 0);
    const averageScore = evaluatedAnswers.length ? totalScore / evaluatedAnswers.length : 0;
    const totalPossibleScore = interview.totalQuestions * 10;

    const report = await generateFinalReport({
      technology: interview.customTechnology || interview.technology,
      interviewType: interview.interviewType,
      totalScore,
      totalPossibleScore,
      answers: evaluatedAnswers.map((item) => ({
        question: item.question.question,
        answer: item.answer,
        score: item.score,
        feedback: item.feedback
      }))
    });

    const coinReward = totalScore >= Math.ceil(totalPossibleScore * 0.75) ? 50 : 0;

    await prisma.interview.update({
      where: { id: interview.id },
      data: {
        totalScore,
        averageScore,
        status: InterviewStatus.COMPLETED,
        completedAt: new Date()
      }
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

    if (coinReward > 0) {
      await prisma.user.update({
        where: { id: interview.userId },
        data: {
          genieCoins: {
            increment: coinReward
          }
        }
      });
    }
  }

  return {
    completed
  };
}
