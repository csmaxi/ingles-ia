"use client"

import { useState, useMemo, type KeyboardEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useWords } from "@/lib/words-context"

type CardState = "answering" | "correct" | "wrong"

export default function TarjetasPage() {
  const { words, updateWord } = useWords()
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [cardState, setCardState] = useState<CardState>("answering")
  const [showHint, setShowHint] = useState(false)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [sessionWrong, setSessionWrong] = useState(0)
  const [shownIds, setShownIds] = useState<Set<string>>(new Set())

  const activeWords = useMemo(
    () => words.filter((w) => w.spanish.trim()),
    [words],
  )

  const current = activeWords[index]

  const finished = useMemo(
    () => activeWords.length > 0 && shownIds.size >= activeWords.length,
    [activeWords.length, shownIds.size],
  )

  const normalizedTarget = useMemo(() => {
    if (!current) return ""
    return current.spanish
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  }, [current])

  function normalize(s: string) {
    return s
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  }

  function handleCheck() {
    if (!current) return
    if (normalize(answer) === normalizedTarget) {
      setCardState("correct")
      setSessionCorrect((v) => v + 1)
      updateWord(current.id, { correctCount: current.correctCount + 1 })
    } else {
      setCardState("wrong")
      setSessionWrong((v) => v + 1)
      updateWord(current.id, { wrongCount: current.wrongCount + 1 })
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && cardState === "answering") {
      handleCheck()
    }
  }

  function handleNext() {
    if (!current) return
    setShownIds((prev) => new Set(prev).add(current.id))
    const nextIndex = index + 1
    if (nextIndex >= activeWords.length) return
    setIndex(nextIndex)
    setCardState("answering")
    setAnswer("")
    setShowHint(false)
  }

  function handleSkip() {
    if (!current) return
    setSessionWrong((v) => v + 1)
    updateWord(current.id, { wrongCount: current.wrongCount + 1 })
    handleNext()
  }

  function handleRestart() {
    setIndex(0)
    setAnswer("")
    setCardState("answering")
    setShowHint(false)
    setSessionCorrect(0)
    setSessionWrong(0)
    setShownIds(new Set())
  }

  if (activeWords.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <h1 className="font-heading text-3xl font-bold">Tarjetas</h1>
        <p className="text-muted-foreground">
          No hay palabras con traducción. Agrega palabras desde Inicio o edítalas
          en Palabras.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Tarjetas</h1>
        {!finished && (
          <p className="text-muted-foreground mt-1 text-sm">
            {index + 1} de {activeWords.length}
          </p>
        )}
      </div>

      <div className="border-border bg-card min-h-[260px] rounded-lg border p-8">
        {finished ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <p className="text-3xl font-bold">¡Completado!</p>
            <p className="text-muted-foreground text-lg">
              {sessionCorrect} aciertos · {sessionWrong} fallos
            </p>
            <Button onClick={handleRestart}>Otra vez</Button>
          </div>
        ) : cardState === "answering" ? (
          <div className="space-y-6">
            <div>
              <p className="text-muted-foreground mb-2 text-sm">
                Traduce al español:
              </p>
              <p className="text-center text-3xl font-bold">
                {current.english}
              </p>
              {showHint && current.exampleSentence && (
                <p className="text-muted-foreground mt-4 text-center text-sm italic">
                  {current.exampleSentence}
                </p>
              )}
            </div>
            <div className="space-y-3">
              <Input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe la traducción..."
                autoFocus
                className="text-center text-lg"
              />
              <div className="flex justify-center gap-2">
                <Button onClick={handleCheck} disabled={!answer.trim()}>
                  Comprobar
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowHint(true)}
                  disabled={showHint || !current.exampleSentence}
                >
                  Pista
                </Button>
                <Button variant="ghost" onClick={handleSkip}>
                  Saltar
                </Button>
              </div>
            </div>
          </div>
        ) : cardState === "correct" ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <p className="text-3xl font-bold text-green-600">¡Correcto!</p>
            <p className="text-2xl font-semibold">{current.english}</p>
            <p className="text-muted-foreground text-lg">
              {current.spanish}
            </p>
            {current.exampleSentence && (
              <p className="text-muted-foreground max-w-md text-center text-sm italic">
                {current.exampleSentence}
              </p>
            )}
            <Button onClick={handleNext}>
              {index < activeWords.length - 1
                ? "Siguiente"
                : "Ver resultados"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <p className="text-3xl font-bold text-destructive">Incorrecto</p>
            <p className="text-2xl font-semibold">{current.english}</p>
            <p className="text-muted-foreground text-lg">
              Respuesta correcta:{" "}
              <span className="text-foreground font-semibold">
                {current.spanish}
              </span>
            </p>
            {current.exampleSentence && (
              <p className="text-muted-foreground max-w-md text-center text-sm italic">
                {current.exampleSentence}
              </p>
            )}
            {answer && (
              <p className="text-muted-foreground text-sm">
                Tu respuesta: {answer}
              </p>
            )}
            <Button onClick={handleNext}>
              {index < activeWords.length - 1
                ? "Siguiente"
                : "Ver resultados"}
            </Button>
          </div>
        )}
      </div>

      <div className="text-muted-foreground text-center text-xs">
        {sessionCorrect} aciertos · {sessionWrong} fallos
      </div>
    </div>
  )
}
