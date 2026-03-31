"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

interface Question {
  id: string;
  order: number;
  question: string;
}

export function QuestionPlayer({
  interviewId,
  questions,
  startingIndex = 0
}: {
  interviewId: string;
  questions: Question[];
  startingIndex?: number;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(startingIndex);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const currentQuestion = questions[index];
  const progress = useMemo(() => ((index + 1) / questions.length) * 100, [index, questions.length]);

  async function submitAnswer() {
    setLoading(true);
    const response = await fetch("/api/interview/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interviewId,
        questionId: currentQuestion.id,
        answer
      })
    });
    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setFeedback(result.error ?? "Unable to submit answer.");
      return;
    }

    setFeedback(result.evaluation.feedback);
    setScore(result.evaluation.score);

    if (result.completed) {
      router.push(`/interview/result/${interviewId}`);
      return;
    }

    setTimeout(() => {
      setAnswer("");
      setFeedback(null);
      setScore(null);
      setIndex((value) => value + 1);
    }, 1200);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Question {currentQuestion.order} of {questions.length}
        </CardTitle>
        <CardDescription>{currentQuestion.question}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Progress value={progress} />
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
          Timer-ready flow: add a per-question countdown or voice input on top of this component without changing the interview API.
        </div>
        <Textarea
          placeholder="Write your answer as if you're explaining it to an interviewer."
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
        />
        {feedback ? (
          <div className="rounded-2xl border bg-secondary/50 p-4">
            <p className="font-medium">AI feedback {score !== null ? `- ${score}/10` : ""}</p>
            <p className="mt-2 text-sm text-muted-foreground">{feedback}</p>
          </div>
        ) : null}
        <Button disabled={loading || answer.length < 10} onClick={submitAnswer}>
          {loading ? "Evaluating..." : index === questions.length - 1 ? "Finish interview" : "Next question"}
        </Button>
      </CardContent>
    </Card>
  );
}
