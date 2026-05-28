import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { getDb } from "@/lib/db"

export async function POST(request: NextRequest) {
  const { content } = await request.json()

  if (!content || typeof content !== "string") {
    return NextResponse.json({ error: "content is required" }, { status: 400 })
  }

  const hash = crypto.createHash("sha256").update(content).digest("hex")
  const db = getDb()

  const cached = db
    .prepare("SELECT translation FROM translations_cache WHERE content_hash = ?")
    .get(hash) as { translation: string } | undefined

  if (cached) {
    return NextResponse.json({ translation: cached.translation })
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY not configured" },
      { status: 500 },
    )
  }

  const prompt = `Translate the following English text to European Spanish. Return ONLY the translation, nothing else. No explanations, no markdown, no code fences.

Text:
${content}`

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_tokens: 4096,
      }),
    },
  )

  if (!response.ok) {
    const error = await response.text()
    return NextResponse.json(
      { error: `Groq API error: ${error}` },
      { status: response.status },
    )
  }

  const data = await response.json()
  const translation = data.choices?.[0]?.message?.content?.trim() ?? ""

  db.prepare(
    `INSERT OR IGNORE INTO translations_cache (content_hash, translation, created_at)
     VALUES (?, ?, ?)`,
  ).run(hash, translation, Date.now())

  return NextResponse.json({ translation })
}
