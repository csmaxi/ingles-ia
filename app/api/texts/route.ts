import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import crypto from "crypto"

export async function GET() {
  const db = getDb()
  const texts = db
    .prepare("SELECT * FROM texts ORDER BY updatedAt DESC")
    .all()
  return NextResponse.json(texts)
}

export async function POST(request: NextRequest) {
  const { title, content, translation } = await request.json()

  if (!content) {
    return NextResponse.json(
      { error: "content is required" },
      { status: 400 },
    )
  }

  const db = getDb()
  const now = Date.now()
  const text = {
    id: crypto.randomUUID(),
    title: title || "",
    content,
    translation: translation || "",
    createdAt: now,
    updatedAt: now,
  }

  db.prepare(
    `INSERT INTO texts (id, title, content, translation, createdAt, updatedAt)
     VALUES (@id, @title, @content, @translation, @createdAt, @updatedAt)`,
  ).run(text)

  return NextResponse.json(text, { status: 201 })
}
