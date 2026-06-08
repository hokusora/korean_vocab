import React from 'react'
import Button from './Button'

export default function CardGrid({ cards, onEdit, onDelete }) {
  if (!cards.length) {
    return (
      <div className="glass rounded-[28px] p-6">
        <p className="text-center text-sm text-slate-500 dark:text-slate-300">No cards yet. Create your first vocabulary card on the right.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <div key={card.id} className="glass rounded-[28px] p-4 transition hover:-translate-y-0.5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold">{card.korean}</h3>
              <p className="text-sm text-fuchsia-600 dark:text-fuchsia-300">{card.romanization || '—'}</p>
            </div>
            <span className="rounded-full bg-white/50 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-white/5 dark:text-slate-300">
              {card.meaning}
            </span>
          </div>
          <p className="min-h-14 text-sm text-slate-600 dark:text-slate-200">{card.note || 'No note added.'}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => onEdit(card)}>Edit</Button>
            <Button variant="danger" className="flex-1" onClick={() => onDelete(card.id)}>Delete</Button>
          </div>
        </div>
      ))}
    </div>
  )
}
