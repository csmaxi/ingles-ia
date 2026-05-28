"use client"

import { useState, useMemo, useEffect, startTransition, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { AddWordDialog } from "@/components/add-word-dialog"
import { useWords } from "@/lib/words-context"
import { getTexts, addTextData, deleteTextData } from "@/lib/texts-storage"
import type { Text } from "@/lib/texts-storage"

const WORD_RE = /[a-zA-ZÀ-ÿ]+(?:'[a-zA-Z]+)?/
const SESSION_PREFIX = "home-"

function loadSession(key: string): string | null {
  if (typeof window === "undefined") return null
  return sessionStorage.getItem(SESSION_PREFIX + key)
}

function saveSession(key: string, value: string) {
  if (typeof window === "undefined") return
  sessionStorage.setItem(SESSION_PREFIX + key, value)
}

type SessionState = {
  article: string
  analyzed: boolean
  bilingual: boolean
  translation: string
  selectedTextId: string
}

function defaultSession(): SessionState {
  return {
    article: "",
    analyzed: false,
    bilingual: false,
    translation: "",
    selectedTextId: "",
  }
}

export default function HomePage() {
  const [session, setSession] = useState<SessionState>(defaultSession)
  const [hydrated, setHydrated] = useState(false)
  const { article, analyzed, bilingual, translation, selectedTextId } = session

  const [translating, setTranslating] = useState(false)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [selectedContext, setSelectedContext] = useState<string | undefined>()
  const { words, addWord } = useWords()

  const [savedTexts, setSavedTexts] = useState<Text[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveTitle, setSaveTitle] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    startTransition(() => {
      setSession({
        article: loadSession("article") ?? "",
        analyzed: loadSession("analyzed") === "true",
        bilingual: loadSession("bilingual") === "true",
        translation: loadSession("translation") ?? "",
        selectedTextId: loadSession("selectedTextId") ?? "",
      })
      setHydrated(true)
    })
  }, [])

  useEffect(() => {
    if (!hydrated) return
    getTexts().then(setSavedTexts)
  }, [hydrated])

  useEffect(() => {
    if (!hydrated) return
    saveSession("article", article)
  }, [article, hydrated])

  useEffect(() => {
    if (!hydrated) return
    saveSession("analyzed", String(analyzed))
  }, [analyzed, hydrated])

  useEffect(() => {
    if (!hydrated) return
    saveSession("selectedTextId", selectedTextId)
  }, [selectedTextId, hydrated])

  useEffect(() => {
    if (!hydrated) return
    saveSession("bilingual", String(bilingual))
  }, [bilingual, hydrated])

  useEffect(() => {
    if (!hydrated) return
    saveSession("translation", translation)
  }, [translation, hydrated])

  function getSentenceContaining(
    word: string,
    text: string,
  ): string | undefined {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const re = new RegExp(`[^.!?]*\\b${escaped}\\b[^.!?]*`, "i")
    const match = text.match(re)
    return match?.[0].trim()
  }

  const savedWordsLower = useMemo(
    () => new Set(words.map((w) => w.english.toLowerCase())),
    [words],
  )

  const parts = useMemo(() => {
    if (!analyzed || !article) return []
    return article.split(new RegExp(`(${WORD_RE.source})`))
  }, [article, analyzed])

  const enParagraphs = useMemo(
    () => article.split(/\n\s*\n/).filter(Boolean),
    [article],
  )

  const esParagraphs = useMemo(
    () => translation.split(/\n\s*\n/).filter(Boolean),
    [translation],
  )

  if (!hydrated) return null

  function handleAnalyze() {
    if (article.trim())
      setSession((prev) => ({ ...prev, analyzed: true }))
  }

  function handleReset() {
    setSession(defaultSession)
    setSelectedWord(null)
    setShowSaveDialog(false)
  }

  function handleLoadText() {
    const text = savedTexts.find((t) => t.id === selectedTextId)
    if (text) {
      setSession((prev) => ({ ...prev, article: text.content, selectedTextId: "" }))
    }
  }

  async function handleSaveText(e: FormEvent) {
    e.preventDefault()
    if (!article.trim()) return
    setSaving(true)
    try {
      const text = await addTextData({
        title: saveTitle || `Artículo ${new Date().toLocaleDateString()}`,
        content: article,
        translation: translation || undefined,
      })
      setSavedTexts((prev) => [text, ...prev])
      setShowSaveDialog(false)
      setSaveTitle("")
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteText(id: string) {
    await deleteTextData(id)
    setSavedTexts((prev) => prev.filter((t) => t.id !== id))
  }

  function handleToggleBilingual() {
    if (bilingual) {
      setSession((prev) => ({ ...prev, bilingual: false }))
    } else {
      setSession((prev) => ({ ...prev, bilingual: true }))
      if (article && !translation) {
        setTranslating(true)
        fetch("/api/translate-article", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: article }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.translation)
              setSession((prev) => ({
                ...prev,
                translation: data.translation,
              }))
          })
          .catch(() => {})
          .finally(() => setTranslating(false))
      }
    }
  }

  async function handleSaveWord(spanish: string) {
    if (selectedWord) {
      await addWord({ english: selectedWord, spanish })
      setSelectedWord(null)
    }
  }

  const articleContent = bilingual ? (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {enParagraphs.length > 0 && esParagraphs.length > 0 ? (
        enParagraphs.flatMap((p, i) => [
          <p key={`en-${i}`} className="leading-relaxed">
            {p}
          </p>,
          <p
            key={`es-${i}`}
            className="text-muted-foreground leading-relaxed md:border-l-2 md:border-l-muted md:pl-4"
          >
            {esParagraphs[i] ?? ""}
          </p>,
        ])
      ) : translating ? (
        <p className="text-muted-foreground col-span-full text-center italic">
          Traduciendo...
        </p>
      ) : (
        <p className="text-muted-foreground col-span-full text-center italic">
          No se pudo traducir el artículo.
        </p>
      )}
    </div>
  ) : (
    <div className="leading-relaxed">
      {parts.length > 0
        ? parts.map((part, i) => {
            const isWord = WORD_RE.test(part)
            if (!isWord) return <span key={i}>{part}</span>
            const lower = part.toLowerCase()
            const isSaved = savedWordsLower.has(lower)
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (!isSaved) {
                    setSelectedWord(part)
                    setSelectedContext(
                      getSentenceContaining(part, article),
                    )
                  }
                }}
                className={`rounded px-0.5 transition-colors ${
                  isSaved
                    ? "bg-primary/20 text-primary cursor-default font-medium"
                    : "hover:bg-accent cursor-pointer"
                }`}
                disabled={isSaved}
              >
                {part}
              </button>
            )
          })
        : null}
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Artículo</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Pega un artículo en inglés y haz clic en las palabras que no conozcas.
        </p>
      </div>

      {!analyzed ? (
        <div className="space-y-4">
          {savedTexts.length > 0 && (
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label
                  htmlFor="text-select"
                  className="text-muted-foreground mb-1 block text-xs font-medium"
                >
                  Cargar texto guardado
                </label>
                <select
                  id="text-select"
                  value={selectedTextId}
                  onChange={(e) =>
                    setSession((prev) => ({
                      ...prev,
                      selectedTextId: e.target.value,
                    }))
                  }
                  className="border-border bg-background w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {savedTexts.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title || "Sin título"}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={handleLoadText}
                disabled={!selectedTextId}
                size="sm"
              >
                Cargar
              </Button>
              {selectedTextId && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => handleDeleteText(selectedTextId)}
                >
                  Borrar
                </Button>
              )}
            </div>
          )}

          <Textarea
            placeholder="Pega aquí el artículo en inglés..."
            value={article}
            onChange={(e) =>
              setSession((prev) => ({ ...prev, article: e.target.value }))
            }
            rows={10}
          />
          <Button onClick={handleAnalyze} disabled={!article.trim()}>
            Analizar
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border-border bg-card rounded-lg border p-6">
            {articleContent}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={handleReset}>
              Nuevo artículo
            </Button>
            <Button
              variant={bilingual ? "default" : "secondary"}
              onClick={handleToggleBilingual}
              disabled={translating}
            >
              {bilingual ? "Vista normal" : "Vista bilingüe"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowSaveDialog(true)}
            >
              Guardar artículo
            </Button>
            {!bilingual && savedWordsLower.size > 0 && (
              <p className="text-muted-foreground text-sm">
                {savedWordsLower.size} palabra
                {savedWordsLower.size !== 1 ? "s" : ""} guardada
                {savedWordsLower.size !== 1 ? "s" : ""}.
              </p>
            )}
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="border-border bg-card shadow-lg w-full max-w-sm rounded-lg border p-6">
            <h3 className="mb-4 text-lg font-bold">Guardar artículo</h3>
            <form onSubmit={handleSaveText} className="space-y-4">
              <div>
                <label htmlFor="save-title" className="text-sm font-medium">
                  Título (opcional)
                </label>
                <Input
                  id="save-title"
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  placeholder="Mi artículo"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowSaveDialog(false)
                    setSaveTitle("")
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedWord && (
        <AddWordDialog
          english={selectedWord}
          context={selectedContext}
          onSubmit={handleSaveWord}
          onCancel={() => {
            setSelectedWord(null)
            setSelectedContext(undefined)
          }}
        />
      )}
    </div>
  )
}
