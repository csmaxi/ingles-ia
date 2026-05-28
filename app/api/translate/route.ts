import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { word, context } = await request.json()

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

  const prompt = context
    ? `Translate the English word "${word}" to European Spanish. Context sentence: "${context}". Return ONLY the translated word in Spanish, nothing else. No punctuation, no explanations.`
    : `Translate the English word "${word}" to European Spanish. Return ONLY the translated word in Spanish, nothing else. No punctuation, no explanations.`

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
        temperature: 0.1,
        max_tokens: 10,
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
  const translation = (data.choices?.[0]?.message?.content?.trim() ?? "").replace(
    /["".]/g,
    "",
  )

  return NextResponse.json({ translation })
}
