import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidMediaFile } from "../src/utils/mediaFile.js";

describe("isValidMediaFile", () => {
  it("accepts a PDF with its signature", () => {
    assert.equal(
      isValidMediaFile(
        { mimetype: "application/pdf", buffer: Buffer.from("%PDF-1.7\n") },
        "pdf"
      ),
      true
    );
  });

  it("accepts MP4 and WebM video signatures", () => {
    const mp4 = Buffer.from("0000ftypisom0000", "ascii");
    const webm = Buffer.from("1a45dfa3", "hex");

    assert.equal(isValidMediaFile({ mimetype: "video/mp4", buffer: mp4 }, "video"), true);
    assert.equal(isValidMediaFile({ mimetype: "video/webm", buffer: webm }, "video"), true);
  });

  it("rejects mismatched media types and invalid file signatures", () => {
    assert.equal(
      isValidMediaFile({ mimetype: "video/mp4", buffer: Buffer.from("not a video") }, "video"),
      false
    );
    assert.equal(
      isValidMediaFile({ mimetype: "video/mp4", buffer: Buffer.from("0000ftypisom0000") }, "pdf"),
      false
    );
    assert.equal(
      isValidMediaFile({ mimetype: "application/octet-stream", buffer: Buffer.from("file") }, "video"),
      false
    );
  });
});
