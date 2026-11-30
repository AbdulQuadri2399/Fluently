import { afterEach, describe, expect, it, vi } from "vitest";

// A reset email that Supabase refuses to send (on the built-in mailer: 2 emails an hour for the
// whole project) must still show "a link is on its way" (AC1.5), but must leave a trace in the
// server logs without the person's email address (04 D47).
const resetPasswordForEmail = vi.fn();
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "https://app.example" }),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ rpc: async () => ({ data: true, error: null }) }),
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { resetPasswordForEmail } }),
}));
vi.mock("@/lib/supabase/env", () => ({
  supabaseUrl: () => "https://sb.example",
  supabaseAnonKey: () => "anon",
}));

const { requestPasswordReset } = await import("@/lib/actions/auth");

afterEach(() => vi.restoreAllMocks());

describe("requestPasswordReset (AC1.5)", () => {
  it("sends an any-browser link back to /auth/confirm", async () => {
    resetPasswordForEmail.mockResolvedValueOnce({ data: {}, error: null });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await requestPasswordReset({ email: "someone@fluently.test" })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(resetPasswordForEmail).toHaveBeenCalledWith("someone@fluently.test", {
      redirectTo: "https://app.example/auth/confirm",
    });
    expect(log).not.toHaveBeenCalled();
  });

  it("still says sent when the mailer refuses, and logs the reason without the email", async () => {
    resetPasswordForEmail.mockResolvedValueOnce({
      data: null,
      error: {
        code: "over_email_send_rate_limit",
        status: 429,
        message: "email rate limit exceeded for someone@fluently.test",
      },
    });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await requestPasswordReset({ email: "someone@fluently.test" })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(log).toHaveBeenCalledWith("reset email not sent", "over_email_send_rate_limit", 429);
    expect(JSON.stringify(log.mock.calls)).not.toContain("someone@fluently.test");
  });
});
