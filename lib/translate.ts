type TranslateResult =
  | { ok: true; translation: string }
  | { ok: false; error: string }

export async function translateWord(
  word: string,
  context?: string,
): Promise<TranslateResult> {
  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word, context }),
    })

    if (!res.ok) {
      const data = await res.json()
      return { ok: false, error: data.error || "Translation failed" }
    }

    const data = await res.json()
    return { ok: true, translation: data.translation }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    }
  }
}
