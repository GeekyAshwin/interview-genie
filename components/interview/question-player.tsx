"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";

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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const currentQuestion = questions[index];
  const progress = useMemo(() => ((index + 1) / questions.length) * 100, [index, questions.length]);

  const appendTranscript = useCallback((transcript: string) => {
    setAnswer((current) => (current ? `${current} ${transcript}` : transcript));
  }, []);

  const { isSupported, isListening, startListening, stopListening } = useSpeechRecognition(appendTranscript);

  async function submitAnswer() {
    if (!currentQuestion) {
      return;
    }

    setLoading(true);
    setError(null);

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
      setError(result.error ?? "Unable to submit answer.");
      return;
    }

    if (result.completed || index === questions.length - 1) {
      router.push(`/interview/result/${interviewId}`);
      return;
    }

    setAnswer("");
    setIndex((value) => value + 1);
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
          Focus on completing the full interview. AI evaluation appears only on the final results page.
        </div>
        <div className="space-y-3">
          <Textarea
            placeholder="Write your answer as if you're explaining it to an interviewer."
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={isListening ? stopListening : startListening}
              disabled={!isSupported}
            >
              {isListening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
              {isListening ? "Stop mic" : "Use microphone"}
            </Button>
            {!isSupported ? (
              <p className="text-sm text-muted-foreground">Speech-to-text is not supported in this browser.</p>
            ) : null}
          </div>
        </div>
        {error ? <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div> : null}
        <Button disabled={loading || answer.trim().length < 10} onClick={submitAnswer}>
          {loading ? "Saving answer..." : index === questions.length - 1 ? "Finish interview" : "Next question"}
        </Button>
      </CardContent>
    </Card>
  );
}
