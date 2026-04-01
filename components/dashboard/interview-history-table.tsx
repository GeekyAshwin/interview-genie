import Link from "next/link";
import { format } from "date-fns";
import { formatScore } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface HistoryItem {
  id: string;
  technology: string;
  customTechnology: string | null;
  totalScore: number;
  totalQuestions: number;
  createdAt: Date;
}

export function InterviewHistoryTable({ interviews }: { interviews: HistoryItem[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-secondary/60">
          <tr>
            <th className="px-4 py-3 font-medium">Technology</th>
            <th className="px-4 py-3 font-medium">Score</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {interviews.map((interview) => (
            <tr key={interview.id} className="border-t border-border/60">
              <td className="px-4 py-4">{interview.customTechnology || interview.technology}</td>
              <td className="px-4 py-4">{formatScore(interview.totalScore, interview.totalQuestions * 10)}</td>
              <td className="px-4 py-4">{format(new Date(interview.createdAt), "dd MMM yyyy")}</td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/interview/result/${interview.id}`}>View report</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href={`/api/interview/report/${interview.id}/pdf`}>Download PDF</Link>
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
