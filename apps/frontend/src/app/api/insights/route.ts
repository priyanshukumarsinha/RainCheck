import { readNumbers, ruleInsights, verdictFor, type InsightNumbers } from "../../analysis/lib/insights.ts";

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const WAIT_MS = 12_000;

/** The Gemini key stays on the server. The browser sends numbers and gets words back. */
export async function POST(request: Request) {
  const numbers = readNumbers(await request.json().catch(() => null));
  if (!numbers) return Response.json({ error: "Send the numbers from a finished analysis." }, { status: 400 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json(ruleInsights(numbers));

  try {
    const words = await askGemini(numbers, key);
    return Response.json({ verdict: verdictFor(numbers.score), ...words, source: "gemini" });
  } catch (error) {
    console.error("Gemini did not answer, using the rules:", error instanceof Error ? error.message : "unknown error");
    return Response.json(ruleInsights(numbers));
  }
}

async function askGemini(numbers: InsightNumbers, key: string) {
  const prompt = `You advise Indian households on rainwater harvesting.
These results are already calculated. Do not change or recalculate them:
${JSON.stringify(numbers)}

daysCovered_percent is the share of days when the tank alone was enough. biggerTankDays_percent is the same with a tank twice the size.

Reply with JSON only: {"message": string, "recommendations": string[]}
- message: two or three plain sentences on what the results mean for this home.
- recommendations: three to five short, practical steps that follow from the numbers.
- Do not name companies, prices, subsidies or government schemes.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
    signal: AbortSignal.timeout(WAIT_MS),
  });
  if (!response.ok) throw new Error(`Gemini returned ${response.status}`);

  const result = await response.json();
  const words = JSON.parse(result?.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
  const isText = (value: unknown, limit: number) => typeof value === "string" && value.trim() !== "" && value.length <= limit;
  if (!isText(words?.message, 1000) || !Array.isArray(words.recommendations)) throw new Error("Gemini sent an unexpected answer");

  const recommendations = words.recommendations.filter((step: unknown) => isText(step, 400)).slice(0, 5);
  if (recommendations.length === 0) throw new Error("Gemini sent no recommendations");
  return { message: words.message as string, recommendations: recommendations as string[] };
}
