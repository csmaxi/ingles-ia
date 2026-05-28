import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const updates = await request.json()
  const db = getDb()

  const existing = db
    .prepare("SELECT * FROM words WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined

  if (!existing) {
    return NextResponse.json({ error: "Word not found" }, { status: 404 })
  }

  const allowed = [
    "english",
    "spanish",
    "exampleSentence",
    "exampleTranslation",
    "correctCount",
    "wrongCount",
  ] as const
  const setClauses: string[] = []
  const setValues: Record<string, unknown> = { id }

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      setClauses.push(`${key} = @${key}`)
      setValues[key] = updates[key]
    }
  }

  if (setClauses.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 })
  }

  db.prepare(`UPDATE words SET ${setClauses.join(", ")} WHERE id = @id`).run(
    setValues,
  )

  const updated = db.prepare("SELECT * FROM words WHERE id = ?").get(id)
  return NextResponse.json(updated)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const db = getDb()

  const existing = db
    .prepare("SELECT * FROM words WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined

  if (!existing) {
    return NextResponse.json({ error: "Word not found" }, { status: 404 })
  }

  db.prepare("DELETE FROM words WHERE id = ?").run(id)
  return NextResponse.json({ success: true })
}
