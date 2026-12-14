import sanitizeHtml from "sanitize-html";
import { marked } from "marked";

export const SUPPORTED_UPLOADS = [".txt", ".md", ".docx"];
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_CONTENT_CHARS = 2_000_000;

const ALLOWED = {
  allowedTags: ["p", "h1", "h2", "h3", "ul", "ol", "li", "strong", "em", "u", "s", "br", "blockquote", "code", "pre", "hr", "a"],
  allowedAttributes: { a: ["href"] } as Record<string, string[]>,
  allowedSchemes: ["http", "https", "mailto"],
};

export function clean(html: string): string {
  return sanitizeHtml(html, ALLOWED);
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function textToHtml(text: string): string {
  const paras = text.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (!paras.length) return "<p></p>";
  return paras.map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
}

export class UploadError extends Error {}

/** Turn an uploaded .txt, .md or .docx file into sanitized editor HTML. */
export async function convertUpload(
  filename: string,
  data: Buffer
): Promise<{ title: string; html: string }> {
  const lower = filename.toLowerCase();
  const ext = SUPPORTED_UPLOADS.find((e) => lower.endsWith(e));
  if (!ext) throw new UploadError(`Unsupported file type. Please upload ${SUPPORTED_UPLOADS.join(", ")}.`);
  if (data.length === 0) throw new UploadError("The file is empty.");
  if (data.length > MAX_UPLOAD_BYTES) throw new UploadError("File is larger than 5 MB.");

  const title = filename.slice(0, -ext.length).trim() || "Imported document";
  let html: string;
  if (ext === ".txt") {
    html = textToHtml(data.toString("utf8"));
  } else if (ext === ".md") {
    html = await marked.parse(data.toString("utf8"));
  } else {
    const mammoth = await import("mammoth");
    try {
      html = (await mammoth.convertToHtml({ buffer: data })).value;
    } catch {
      throw new UploadError("Could not read this .docx file.");
    }
  }
  return { title: title.slice(0, 200), html: clean(html) || "<p></p>" };
}
