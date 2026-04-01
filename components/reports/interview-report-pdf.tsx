import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    color: "#111827"
  },
  title: {
    fontSize: 22,
    marginBottom: 8
  },
  section: {
    marginBottom: 16
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4
  },
  card: {
    border: "1 solid #D1D5DB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10
  }
});

export function InterviewReportPdf({
  interview
}: {
    interview: {
      technology: string;
      customTechnology: string | null;
      interviewType: string;
      totalScore: number;
      totalQuestions: number;
      answers: Array<{
        answer: string;
        score: number;
      feedback: string;
      question: { order: number; question: string };
    }>;
    report: {
      strengths: string[];
      weaknesses: string[];
      suggestedTopics: string[];
      hiringReadinessScore: number;
      confidenceScore: number;
      summary: string;
    } | null;
  };
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.title}>Interview Genie Report</Text>
          <Text>{interview.customTechnology || interview.technology}</Text>
          <Text>{interview.interviewType}</Text>
          <Text>Total Score: {interview.totalScore} / {interview.totalQuestions * 10}</Text>
        </View>

        <View style={styles.section}>
          <Text>Summary</Text>
          <Text>{interview.report?.summary ?? "Interview completed. Summary is being prepared."}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text>Hiring readiness</Text>
            <Text>{interview.report?.hiringReadinessScore ?? 0}/100</Text>
          </View>
          <View style={styles.row}>
            <Text>Confidence score</Text>
            <Text>{interview.report?.confidenceScore ?? 0}/100</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text>Strengths</Text>
          {(interview.report?.strengths ?? []).map((item) => (
            <Text key={item}>- {item}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text>Weaknesses</Text>
          {(interview.report?.weaknesses ?? []).map((item) => (
            <Text key={item}>- {item}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text>Suggested topics</Text>
          {(interview.report?.suggestedTopics ?? []).map((item) => (
            <Text key={item}>- {item}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text>Question breakdown</Text>
          {interview.answers.map((item) => (
            <View key={`${item.question.order}-${item.score}`} style={styles.card}>
              <Text>Q{item.question.order}: {item.question.question}</Text>
              <Text>Score: {item.score}/10</Text>
              <Text>Answer: {item.answer}</Text>
              <Text>Feedback: {item.feedback}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
