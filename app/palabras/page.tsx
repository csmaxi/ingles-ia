"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useWords } from "@/lib/words-context"
import type { Word } from "@/lib/words-storage"

export default function PalabrasPage() {
  const { words, updateWord, deleteWord } = useWords()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editSpanish, setEditSpanish] = useState("")

  function startEdit(word: Word) {
    setEditingId(word.id)
    setEditSpanish(word.spanish)
  }

  function saveEdit(id: string) {
    if (editSpanish.trim()) {
      updateWord(id, { spanish: editSpanish.trim() })
    }
    setEditingId(null)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Palabras</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {words.length} palabra{words.length !== 1 ? "s" : ""} guardada
          {words.length !== 1 ? "s" : ""}.
        </p>
      </div>

      {words.length === 0 ? (
        <p className="text-muted-foreground">
          Aún no has guardado ninguna palabra. Pega un artículo en Inicio y haz
          clic en las palabras que no conozcas.
        </p>
      ) : (
        <div className="space-y-2">
          {words.map((word) => (
            <div
              key={word.id}
              className="border-border bg-card flex items-start gap-4 rounded-lg border p-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-medium">{word.english}</p>
                {editingId === word.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editSpanish}
                      onChange={(e) => setEditSpanish(e.target.value)}
                      className="h-8 text-sm"
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={() => saveEdit(word.id)}
                      disabled={!editSpanish.trim()}
                    >
                      Guardar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      Cancelar
                    </Button>
                  </div>
                ) : (
                  <>
                    <p className="text-muted-foreground text-sm">
                      {word.spanish}
                    </p>
                    {word.exampleSentence && (
                      <div className="text-muted-foreground mt-2 border-l-2 pl-3 text-sm italic">
                        <p>{word.exampleSentence}</p>
                        <p className="text-muted-foreground/70 not-italic">
                          {word.exampleTranslation}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {editingId !== word.id && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => startEdit(word)}
                  >
                    Editar
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => deleteWord(word.id)}
                >
                  Borrar
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
