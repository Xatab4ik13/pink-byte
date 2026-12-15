import { describe, expect, it } from "vitest";
import { MAX_REQUEST_FILES_BYTES, parseContactRequestForm, requestFilesError } from "../components/pinkbyte/contact-request-model";

function form(files: File[]) {
  const data = new FormData();
  data.set("name", "Андрей");
  data.set("contact", "test@example.ru");
  data.set("consent", "true");
  files.forEach((file) => data.append("files", file));
  return data;
}

describe("contact request files", () => {
  it("keeps the attached files themselves, not only their names", () => {
    const parsed = parseContactRequestForm(form([new File(["бриф"], "brief.txt")]));
    expect(parsed.fileNames).toEqual(["brief.txt"]);
    expect(parsed.files).toHaveLength(1);
    expect(parsed.files[0]?.size).toBeGreaterThan(0);
  });
  it("accepts a request without files", () => {
    expect(parseContactRequestForm(form([])).files).toEqual([]);
  });
  it("allows at most five files", () => {
    expect(requestFilesError(Array.from({ length: 5 }, () => ({ size: 1 })))).toBe("");
    expect(requestFilesError(Array.from({ length: 6 }, () => ({ size: 1 })))).not.toBe("");
  });
  it("allows at most 15 MB in total", () => {
    expect(requestFilesError([{ size: MAX_REQUEST_FILES_BYTES }])).toBe("");
    expect(requestFilesError([{ size: MAX_REQUEST_FILES_BYTES }, { size: 1 }])).not.toBe("");
  });
  it("still requires consent", () => {
    const data = form([]);
    data.set("consent", "false");
    expect(() => parseContactRequestForm(data)).toThrow();
  });
});
