/**
 * Safe JSON helper for client components.
 *
 * A route handler that throws (PayMongo 5xx, read-only filesystem on a
 * serverless host, a crash in the bundle) answers with an EMPTY body or an
 * HTML error page. Calling `res.json()` on that throws
 * "Failed to execute 'json' on 'Response': Unexpected end of JSON input",
 * which hides the real problem from the customer and from support.
 *
 * `readJson` returns a useful `{ error }` instead of throwing, so the UI can
 * always show something actionable.
 */

export type JsonResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

export async function readJson<T = Record<string, unknown>>(
  res: Response,
): Promise<JsonResult<T>> {
  const text = await res.text();

  if (!text.trim()) {
    return {
      ok: false,
      status: res.status,
      error:
        res.status === 504
          ? "The payment server took too long to respond. Please try again."
          : `The payment server returned an empty response (HTTP ${res.status}). Please try again in a moment.`,
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    // Usually the framework's HTML error page.
    return {
      ok: false,
      status: res.status,
      error: `The payment server replied with something that isn't JSON (HTTP ${res.status}). Please try again.`,
    };
  }

  if (!res.ok) {
    const withError = data as { error?: unknown } | null;
    return {
      ok: false,
      status: res.status,
      error:
        typeof withError?.error === "string" && withError.error.trim()
          ? withError.error
          : `Payment server error (HTTP ${res.status}). Please try again.`,
    };
  }

  return { ok: true, status: res.status, data: data as T };
}
