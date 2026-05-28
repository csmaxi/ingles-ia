"use client"

import { useReducer, useEffect, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { translateWord } from "@/lib/translate"

type State = {
  spanish: string
  loading: boolean
  error: string | null
}

type Action =
  | { type: "start" }
  | { type: "success"; translation: string }
  | { type: "error"; error: string }
  | { type: "edit"; value: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start":
      return { spanish: "", loading: true, error: null }
    case "success":
      return { spanish: action.translation, loading: false, error: null }
    case "error":
      return { spanish: "", loading: false, error: action.error }
    case "edit":
      return { ...state, spanish: action.value }
  }
}

type AddWordDialogProps = {
  english: string
  context?: string
  onSubmit: (spanish: string) => void
  onCancel: () => void
}

export function AddWordDialog({
  english,
  context,
  onSubmit,
  onCancel,
}: AddWordDialogProps) {
  const [{ spanish, loading, error }, dispatch] = useReducer(reducer, {
    spanish: "",
    loading: true,
    error: null,
  })

  useEffect(() => {
    dispatch({ type: "start" })
    translateWord(english, context).then((result) => {
      if (result.ok) {
        dispatch({ type: "success", translation: result.translation })
      } else {
        dispatch({ type: "error", error: result.error })
      }
    })
  }, [english, context])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (spanish.trim()) {
      onSubmit(spanish.trim())
    }
  }

  return (
    <div className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
      <div className="border-border bg-card shadow-lg w-full max-w-sm rounded-lg border p-6">
        <h3 className="text-muted-foreground mb-1 text-sm font-medium">
          Nueva palabra
        </h3>
        <p className="mb-4 text-2xl font-bold">{english}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="spanish" className="text-sm font-medium">
              Traducción
            </label>
            <Input
              id="spanish"
              value={spanish}
              onChange={(e) =>
                dispatch({ type: "edit", value: e.target.value })
              }
              placeholder={
                loading ? "Traduciendo..." : "Escribe la traducción..."
              }
              autoFocus
              disabled={loading}
            />
            {loading && (
              <p className="text-muted-foreground mt-1 text-xs">
                Traduciendo con IA...
              </p>
            )}
            {error && !loading && (
              <p className="text-destructive mt-1 text-xs">Error: {error}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!spanish.trim() || loading}>
              Guardar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
