import { describe, expect, it } from "vitest";
import { parseAuthHash } from "@/lib/auth/hash";

// A reset link opened in any browser carries its proof after the "#".
describe("parseAuthHash", () => {
  it("reads a recovery session", () => {
    expect(
      parseAuthHash(
        "#access_token=aaa&refresh_token=bbb&expires_in=3600&token_type=bearer&type=recovery",
      ),
    ).toEqual({ kind: "session", accessToken: "aaa", refreshToken: "bbb", type: "recovery" });
  });
  it("reads an expired-link error", () => {
    expect(
      parseAuthHash(
        "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid",
      ),
    ).toEqual({ kind: "error", code: "otp_expired" });
  });
  it("says none when there's nothing, or only part of a session", () => {
    expect(parseAuthHash("")).toEqual({ kind: "none" });
    expect(parseAuthHash("#")).toEqual({ kind: "none" });
    expect(parseAuthHash("#access_token=aaa")).toEqual({ kind: "none" });
  });
});
