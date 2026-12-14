import { describe, expect, it } from "vitest";
import { clean, convertUpload, textToHtml, UploadError } from "../lib/convert";

describe("convertUpload", () => {
  it("turns a .txt file into paragraphs and uses the filename as title", async () => {
    const r = await convertUpload("Meeting notes.txt", Buffer.from("First line\n\nSecond <b>para</b>"));
    expect(r.title).toBe("Meeting notes");
    expect(r.html).toBe("<p>First line</p><p>Second &lt;b&gt;para&lt;/b&gt;</p>");
  });
  it("renders markdown headings and lists", async () => {
    const r = await convertUpload("plan.md", Buffer.from("# Plan\n\n- one\n- two\n"));
    expect(r.html).toContain("<h1>Plan</h1>");
    expect(r.html).toContain("<li>one</li>");
  });
  it("strips scripts from markdown", async () => {
    const r = await convertUpload("x.md", Buffer.from("hi <script>alert(1)</script>"));
    expect(r.html).not.toContain("script");
  });
  it("rejects unsupported types and empty files", async () => {
    await expect(convertUpload("image.png", Buffer.from("x"))).rejects.toBeInstanceOf(UploadError);
    await expect(convertUpload("empty.txt", Buffer.alloc(0))).rejects.toBeInstanceOf(UploadError);
  });
});

describe("sanitizing", () => {
  it("keeps formatting tags and drops event handlers", () => {
    expect(clean('<p onclick="x()"><strong>a</strong><u>b</u></p>')).toBe("<p><strong>a</strong><u>b</u></p>");
  });
  it("handles empty text", () => {
    expect(textToHtml("  ")).toBe("<p></p>");
  });
});
