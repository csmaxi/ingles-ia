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
    .prepare("SELECT * FROM texts WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined

  if (!existing) {
    return NextResponse.json({ error: "Text not found" }, { status: 404 })
  }

  const allowed = ["title", "content", "translation"] as const
  const setClauses: string[] = ["updatedAt = @updatedAt"]
  const setValues: Record<string, unknown> = {
    id,
    updatedAt: Date.now(),
  }

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      setClauses.push(`${key} = @${key}`)
      setValues[key] = updates[key]
    }
  }

  db.prepare(
    `UPDATE texts SET ${setClauses.join(", ")} WHERE id = @id`,
  ).run(setValues)

  const updated = db.prepare("SELECT * FROM texts WHERE id = ?").get(id)
  return NextResponse.json(updated)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const db = getDb()

  const existing = db
    .prepare("SELECT * FROM texts WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined

  if (!existing) {
    return NextResponse.json({ error: "Text not found" }, { status: 404 })
  }

  db.prepare("DELETE FROM texts WHERE id = ?").run(id)
  return NextResponse.json({ success: true })
}
