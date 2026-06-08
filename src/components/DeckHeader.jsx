import React from 'react'
import Button from './Button'

export default function DeckHeader({ deck, onEditDeck, onStartStudy }) {
  return (
    <div className="glass rounded-[28px] p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-500">Selected deck</p>
          <h2 className="mt-2 text-3xl font-bold">{deck.name}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-300">{deck.description || 'No description yet.'}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onEditDeck}>Edit deck</Button>
          <Button onClick={onStartStudy}>Study now</Button>
        </div>
      </div>
    </div>
  )
}
