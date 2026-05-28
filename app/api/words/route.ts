import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import crypto from "crypto"

export async function GET() {
  const db = getDb()
  const words = db
    .prepare("SELECT * FROM words ORDER BY createdAt DESC")
    .all()
  return NextResponse.json(words)
}

export async function POST(request: NextRequest) {
  const { english, spanish } = await request.json()

  if (!english || !spanish) {
    return NextResponse.json(
      { error: "english and spanish are required" },
      { status: 400 },
    )
  }

  const db = getDb()
  const word = {
    id: crypto.randomUUID(),
    english,
    spanish,
    exampleSentence: "",
    exampleTranslation: "",
    createdAt: Date.now(),
    correctCount: 0,
    wrongCount: 0,
  }

  db.prepare(
    `INSERT INTO words (id, english, spanish, exampleSentence, exampleTranslation, createdAt, correctCount, wrongCount)
     VALUES (@id, @english, @spanish, @exampleSentence, @exampleTranslation, @createdAt, @correctCount, @wrongCount)`,
  ).run(word)

  return NextResponse.json(word, { status: 201 })
}
