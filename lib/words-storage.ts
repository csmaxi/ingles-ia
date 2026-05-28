export type { Word }

type Word = {
  id: string
  english: string
  spanish: string
  exampleSentence: string
  exampleTranslation: string
  createdAt: number
  correctCount: number
  wrongCount: number
}

async function getWords(): Promise<Word[]> {
  const res = await fetch("/api/words")
  if (!res.ok) throw new Error("Failed to fetch words")
  return res.json()
}

async function addWordData(
  word: Omit<
    Word,
    "id" | "createdAt" | "correctCount" | "wrongCount" | "exampleSentence" | "exampleTranslation"
  >,
): Promise<Word> {
  const res = await fetch("/api/words", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(word),
  })
  if (!res.ok) throw new Error("Failed to create word")
  return res.json()
}

async function updateWordData(
  id: string,
  updates: Partial<Word>,
): Promise<void> {
  const res = await fetch(`/api/words/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  })
  if (!res.ok) throw new Error("Failed to update word")
}

async function deleteWordData(id: string): Promise<void> {
  const res = await fetch(`/api/words/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete word")
}

async function generateSentenceData(
  word: string,
): Promise<{ sentence: string; translation: string }> {
  const res = await fetch("/api/sentence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word }),
  })
  if (!res.ok) throw new Error("Failed to generate sentence")
  return res.json()
}

export {
  getWords,
  addWordData,
  updateWordData,
  deleteWordData,
  generateSentenceData,
}
