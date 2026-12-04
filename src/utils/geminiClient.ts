export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export type GeminiCallResult =
  | { ok: true; data: Record<string, unknown> | unknown[] }
  | { ok: false; error: string };

export async function callGoogleGemini(parts: GeminiPart[]): Promise<GeminiCallResult> {
  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parts }),
    });

    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      data?: Record<string, unknown> | unknown[];
      error?: string;
    } | null;

    if (!response.ok || !json?.ok || !json.data) {
      return {
        ok: false,
        error:
          json?.error ||
          `Erreur Google - Code : ${response.status} - Impossible de joindre le service Gemini.`,
      };
    }

    return { ok: true, data: json.data };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Erreur réseau : ${err.message}`
          : 'Erreur réseau lors de la génération.',
    };
  }
}
