import React, { useEffect, useMemo, useState } from 'react'
import Button from './Button'

const empty = { korean: '', romanization: '', meaning: '', note: '' }

export default function CardForm({ editingCard, onSave, onCancel }) {
  const initial = useMemo(() => editingCard || empty, [editingCard])
  const [form, setForm] = useState(initial)

  useEffect(() => setForm(initial), [initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <form
      className="glass rounded-[28px] p-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(form)
        if (!editingCard) setForm(empty)
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{editingCard ? 'Edit card' : 'Add new card'}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-300">Korean · Romanization · Meaning · Note</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Input label="Korean Word" value={form.korean} onChange={(e) => set('korean', e.target.value)} placeholder="사랑" />
        <Input label="Romanization" value={form.romanization} onChange={(e) => set('romanization', e.target.value)} placeholder="sarang" />
        <Input label="Vietnamese Meaning" value={form.meaning} onChange={(e) => set('meaning', e.target.value)} placeholder="tình yêu" className="md:col-span-2" />
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-medium">Note / Example</label>
          <textarea
            value={form.note}
            onChange={(e) => set('note', e.target.value)}
            placeholder="예: 나는 한국어를 공부합니다."
            rows={4}
            className="w-full rounded-2xl border border-white/40 bg-white/70 px-4 py-3 outline-none transition focus:ring-2 focus:ring-violet-400/60 dark:border-white/10 dark:bg-slate-950/40"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-3">
        {editingCard ? <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button> : null}
        <Button type="submit">{editingCard ? 'Save changes' : 'Add card'}</Button>
      </div>
    </form>
  )
}

function Input({ label, className = '', ...props }) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        {...props}
        className="w-full rounded-2xl border border-white/40 bg-white/70 px-4 py-3 outline-none transition focus:ring-2 focus:ring-violet-400/60 dark:border-white/10 dark:bg-slate-950/40"
      />
    </div>
  )
}
