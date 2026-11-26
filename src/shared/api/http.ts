import { z } from "zod";

export class HttpError extends Error {
  status: number;
  code: string | undefined;

  constructor(status: number, code?: string) {
    super(code ?? `Erreur HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

const ErrorBodySchema = z.object({ error: z.string() });

export async function http<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const text = await response.text();
  let body: unknown = undefined;
  if (text !== "") {
    try {
      body = JSON.parse(text);
    } catch {
      body = undefined;
    }
  }

  if (!response.ok) {
    const error = ErrorBodySchema.safeParse(body);
    throw new HttpError(response.status, error.success ? error.data.error : undefined);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error));
    throw new Error("Réponse inattendue du serveur");
  }
  return parsed.data;
}
