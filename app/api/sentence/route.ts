import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { word } = await request.json()

  if (!word || typeof word !== "string") {
    return NextResponse.json({ error: "word is required" }, { status: 400 })
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY not configured" },
      { status: 500 },
    )
  }

  const prompt = `Generate a simple English sentence for language learners using the word "${word}". Then translate that sentence to European Spanish.

Return ONLY a JSON object with two fields: "sentence" (the English sentence) and "translation" (the Spanish translation). No other text, no markdown, no code fences.`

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
        temperature: 0.3,
        max_tokens: 100,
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
  const content = data.choices?.[0]?.message?.content?.trim() ?? ""

  try {
    const parsed = JSON.parse(content)
    return NextResponse.json({
      sentence: parsed.sentence || "",
      translation: parsed.translation || "",
    })
  } catch {
    return NextResponse.json(
      { error: "Failed to parse Groq response as JSON" },
      { status: 500 },
    )
  }
}
