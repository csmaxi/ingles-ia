export type { Text }

type Text = {
  id: string
  title: string
  content: string
  translation: string
  createdAt: number
  updatedAt: number
}

async function getTexts(): Promise<Text[]> {
  const res = await fetch("/api/texts")
  if (!res.ok) throw new Error("Failed to fetch texts")
  return res.json()
}

async function addTextData(text: {
  title: string
  content: string
  translation?: string
}): Promise<Text> {
  const res = await fetch("/api/texts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(text),
  })
  if (!res.ok) throw new Error("Failed to create text")
  return res.json()
}

async function deleteTextData(id: string): Promise<void> {
  const res = await fetch(`/api/texts/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete text")
}

export { getTexts, addTextData, deleteTextData }
