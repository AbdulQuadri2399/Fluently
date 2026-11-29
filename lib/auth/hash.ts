// A password-reset link opened in any browser arrives with its proof in the address after the "#"
// (the "implicit" style), which the server never sees. This reads it in the browser.

export type AuthHash =
  | { kind: "session"; accessToken: string; refreshToken: string; type: string | null }
  | { kind: "error"; code: string | null }
  | { kind: "none" };

export function parseAuthHash(hash: string): AuthHash {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (params.get("error") || params.get("error_code"))
    return { kind: "error", code: params.get("error_code") ?? params.get("error") };
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (accessToken && refreshToken)
    return { kind: "session", accessToken, refreshToken, type: params.get("type") };
  return { kind: "none" };
}
