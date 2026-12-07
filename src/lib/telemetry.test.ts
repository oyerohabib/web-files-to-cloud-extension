import { describe, expect, it } from "vitest";
import { buildSaveProperties, fileKindLabel } from "./telemetry";

describe("anonymous save events", () => {
  it("keeps a save event to counts and categories", () => {
    const properties = buildSaveProperties({
      status: "failed",
      provider: "google_drive",
      fileKind: "image",
      fromScan: true,
      errorCode: "UPLOAD_FAILED",
      method: null,
    });

    expect(properties).toEqual({
      status: "failed",
      provider: "google_drive",
      file_kind: "image",
      from_scan: true,
      error_code: "UPLOAD_FAILED",
      method: null,
    });
    expect(JSON.stringify(properties)).not.toMatch(/https?:|@|\.png|token/i);
  });

  it("maps file kinds without keeping a name", () => {
    expect(fileKindLabel("video")).toBe("video");
    expect(fileKindLabel("audio")).toBe("audio");
    expect(fileKindLabel("link")).toBe("file");
    expect(fileKindLabel("unknown")).toBe("other");
  });
});
