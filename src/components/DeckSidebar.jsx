import React from 'react'
import Button from './Button'

export default function DeckSidebar({
  decks,
  selectedDeckId,
  onSelectDeck,
  onCreateDeck,
  onRenameDeck,
  onDeleteDeck,
  theme,
  onToggleTheme,
}) {
  return (
    <aside className="glass flex h-full w-full flex-col rounded-[28px] p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-500">Korean Vocab</p>
          <h1 className="mt-2 text-2xl font-bold">Flashcards</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Quizlet-style study system with local persistence.</p>
        </div>
        <button
          onClick={onToggleTheme}
          className="rounded-2xl border border-white/40 bg-white/55 px-3 py-2 text-sm shadow-sm transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/5"
          title="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      <Button onClick={onCreateDeck} className="mb-4 w-full">+ New deck</Button>

      <div className="flex-1 space-y-2 overflow-auto pr-1">
        {decks.map((deck) => {
          const active = deck.id === selectedDeckId
          return (
            <div
              key={deck.id}
              className={`group rounded-3xl border p-4 transition-all duration-200 ${
                active
                  ? 'border-violet-400/70 bg-white/70 shadow-glow dark:bg-white/8'
                  : 'border-white/30 bg-white/35 hover:bg-white/55 dark:border-white/10 dark:bg-white/5'
              }`}
            >
              <button onClick={() => onSelectDeck(deck.id)} className="w-full text-left">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{deck.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-300">{deck.description || 'No description yet.'}</p>
                  </div>
                  <span className="rounded-full bg-fuchsia-500/10 px-3 py-1 text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-300">
                    {deck.cards.length} cards
                  </span>
                </div>
              </button>
              <div className="mt-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
                <Button variant="secondary" className="flex-1" onClick={() => onRenameDeck(deck.id)}>Edit</Button>
                <Button variant="danger" className="flex-1" onClick={() => onDeleteDeck(deck.id)}>Delete</Button>
              </div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
