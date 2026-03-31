import mammoth from "mammoth";
import pdf from "pdf-parse";

export async function extractResumeText(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = file.type;

  if (mimeType.includes("pdf")) {
    const result = await pdf(buffer);
    return result.text.trim();
  }

  if (
    mimeType.includes("word") ||
    file.name.endsWith(".docx") ||
    file.name.endsWith(".doc")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  throw new Error("Unsupported resume format. Please upload a PDF or DOCX file.");
}
