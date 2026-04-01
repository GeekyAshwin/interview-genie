"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const technologies = ["Node.js", "React", "Next.js", "MongoDB", "System Design", "JavaScript", "Custom Input"];
const experiences = [
  { label: "0-1 years", value: "0-1" },
  { label: "1-3 years", value: "1-3" },
  { label: "3-5 years", value: "3-5" },
  { label: "5+ years", value: "5+" }
];
const interviewTypes = ["Technical", "HR", "System Design", "Mixed"];
const difficultyLevels = ["Easy", "Medium", "Hard"];
const questionCountOptions = [5, 10, 15, 20, 50];

export function InterviewSetupForm() {
  const router = useRouter();
  const [technology, setTechnology] = useState("Next.js");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const response = await fetch("/api/interview/create", {
      method: "POST",
      body: formData
    });
    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(result.error ?? "Unable to create interview.");
      return;
    }

    router.push(`/interview/start/${result.interviewId}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Start a new mock interview</CardTitle>
        <CardDescription>Configure your interview round, upload your resume, and let AI build a realistic question set.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-5 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            await onSubmit(new FormData(event.currentTarget));
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="technology">Technology</Label>
            <select
              className="flex h-11 w-full rounded-xl border bg-background/60 px-3 text-sm"
              id="technology"
              name="technology"
              value={technology}
              onChange={(event) => setTechnology(event.target.value)}
            >
              {technologies.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="customTechnology">Custom technology</Label>
            <Input id="customTechnology" name="customTechnology" placeholder="Optional custom stack" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience">Experience level</Label>
            <select className="flex h-11 w-full rounded-xl border bg-background/60 px-3 text-sm" id="experience" name="experience" defaultValue="1-3">
              {experiences.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="interviewType">Interview type</Label>
            <select className="flex h-11 w-full rounded-xl border bg-background/60 px-3 text-sm" id="interviewType" name="interviewType" defaultValue="Technical">
              {interviewTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <select className="flex h-11 w-full rounded-xl border bg-background/60 px-3 text-sm" id="difficulty" name="difficulty" defaultValue="Medium">
              {difficultyLevels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="totalQuestions">Select questions</Label>
            <select
              className="flex h-11 w-full rounded-xl border bg-background/60 px-3 text-sm"
              id="totalQuestions"
              name="totalQuestions"
              defaultValue="10"
            >
              {questionCountOptions.map((item) => (
                <option key={item} value={item}>
                  {item} Questions
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyFocus">Company-specific mode</Label>
            <Input id="companyFocus" name="companyFocus" placeholder="Google, Amazon, startup, fintech..." />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="resume">Resume upload</Label>
            <Input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx" />
          </div>
          {error ? <p className="text-sm text-destructive md:col-span-2">{error}</p> : null}
          <div className="md:col-span-2">
            <Button disabled={loading} size="lg" type="submit">
              {loading ? "Generating interview..." : "Start interview"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
