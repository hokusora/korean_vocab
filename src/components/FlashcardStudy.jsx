import React from 'react'
import Button from './Button'

export default function FlashcardStudy({
  deck,
  index,
  isFlipped,
  onFlip,
  onPrev,
  onNext,
  onReset,
}) {
  const card = deck.cards[index]

  if (!card) {
    return (
      <div className="glass rounded-[28px] p-6 text-center">
        <p className="text-lg font-semibold">No cards in this deck yet.</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">Add vocabulary cards to start studying.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold">Study mode</h3>
          <p className="text-sm text-slate-500 dark:text-slate-300">Space: flip · ←/→: navigate · click card to flip</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onPrev}>← Prev</Button>
          <Button variant="secondary" onClick={onNext}>Next →</Button>
          <Button variant="ghost" onClick={onReset}>Reset flip</Button>
        </div>
      </div>

      <div className="card-3d mx-auto w-full max-w-3xl">
        <button
          onClick={onFlip}
          className="group w-full rounded-[32px] outline-none"
          aria-label="Flip flashcard"
        >
          <div className={`card-inner relative min-h-[340px] w-full rounded-[32px] ${isFlipped ? 'flipped' : ''}`}>
            <Face className="from-pink-500/20 to-violet-500/20">
              <Badge>Front</Badge>
              <Word>{card.korean}</Word>
              <Sub>{card.romanization || '—'}</Sub>
              <Hint>Tap to reveal meaning</Hint>
            </Face>

            <Face className="card-back from-violet-500/20 to-sky-500/20">
              <Badge>Back</Badge>
              <Word>{card.meaning}</Word>
              <Sub>{card.note || 'No note added.'}</Sub>
              <Hint>{card.korean} · {card.romanization || '—'}</Hint>
            </Face>
          </div>
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-3xl items-center justify-between text-sm text-slate-500 dark:text-slate-300">
        <span>{index + 1} / {deck.cards.length}</span>
        <span className="rounded-full bg-white/40 px-3 py-1 backdrop-blur dark:bg-white/5">{deck.name}</span>
      </div>
    </div>
  )
}

function Face({ className = '', children }) {
  return (
    <div
      className={`card-face absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[32px] border border-white/40 bg-gradient-to-br p-6 text-center shadow-2xl dark:border-white/10 ${className}`}
    >
      <div className="absolute inset-0 bg-white/20 backdrop-blur-sm dark:bg-white/5" />
      <div className="relative z-10 flex w-full flex-col items-center gap-4">{children}</div>
    </div>
  )
}

function Badge({ children }) {
  return <span className="rounded-full bg-white/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-600 dark:bg-white/10 dark:text-slate-200">{children}</span>
}
function Word({ children }) {
  return <div className="text-4xl font-bold tracking-tight md:text-6xl">{children}</div>
}
function Sub({ children }) {
  return <div className="max-w-xl text-base text-slate-600 dark:text-slate-200">{children}</div>
}
function Hint({ children }) {
  return <div className="text-xs uppercase tracking-[0.28em] text-slate-400">{children}</div>
}
