import React, { useEffect, useMemo, useState } from 'react'
import DeckSidebar from './components/DeckSidebar'
import DeckHeader from './components/DeckHeader'
import CardGrid from './components/CardGrid'
import CardForm from './components/CardForm'
import FlashcardStudy from './components/FlashcardStudy'
import Modal from './components/Modal'
import Button from './components/Button'
import { loadAppState, saveAppState, loadTheme, saveTheme } from './utils/storage'
import { uid } from './utils/id'

const DEFAULT_STATE = {
  decks: [
    {
      id: uid('deck'),
      name: 'TOPIK I',
      description: 'Starter deck for essential vocabulary.',
      cards: [
        {
          id: uid('card'),
          korean: '안녕하세요',
          romanization: 'annyeonghaseyo',
          meaning: 'xin chào',
          note: 'Formal greeting used in most situations.',
        },
        {
          id: uid('card'),
          korean: '감사합니다',
          romanization: 'gamsahamnida',
          meaning: 'cảm ơn',
          note: 'Polite form.',
        },
      ],
    },
    {
      id: uid('deck'),
      name: 'Everyday Verbs',
      description: 'High-frequency verbs for daily conversation.',
      cards: [
        {
          id: uid('card'),
          korean: '가다',
          romanization: 'gada',
          meaning: 'đi',
          note: 'Basic motion verb.',
        },
      ],
    },
  ],
  selectedDeckId: null,
  study: { deckId: null, index: 0, flipped: false },
}

function normalizeState(input) {
  const state = input && typeof input === 'object' ? input : {}
  const decks = Array.isArray(state.decks) && state.decks.length ? state.decks : DEFAULT_STATE.decks
  const selectedDeckId = state.selectedDeckId || decks[0]?.id || null
  const study = {
    deckId: state.study?.deckId || selectedDeckId,
    index: Number.isFinite(state.study?.index) ? state.study.index : 0,
    flipped: Boolean(state.study?.flipped),
  }
  return { decks, selectedDeckId, study }
}

export default function App() {
  const [theme, setTheme] = useState(loadTheme())
  const [state, setState] = useState(() => normalizeState(loadAppState()))
  const [deckModalOpen, setDeckModalOpen] = useState(false)
  const [editingDeckId, setEditingDeckId] = useState(null)
  const [cardEditing, setCardEditing] = useState(null)
  const [tab, setTab] = useState('cards')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    saveAppState(state)
  }, [state])

  const selectedDeck = useMemo(
    () => state.decks.find((d) => d.id === state.selectedDeckId) || state.decks[0],
    [state.decks, state.selectedDeckId]
  )

  useEffect(() => {
    if (!selectedDeck) return
    if (state.study.deckId !== selectedDeck.id) {
      setState((prev) => ({
        ...prev,
        study: { ...prev.study, deckId: selectedDeck.id, index: 0, flipped: false },
      }))
    }
  }, [selectedDeck?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tab !== 'study' || !selectedDeck) return

    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setState((prev) => ({ ...prev, study: { ...prev.study, flipped: !prev.study.flipped } }))
      }
      if (e.key === 'ArrowRight') nextCard()
      if (e.key === 'ArrowLeft') prevCard()
    }

    const nextCard = () => {
      setState((prev) => {
        const deck = prev.decks.find((d) => d.id === prev.selectedDeckId)
        if (!deck?.cards.length) return prev
        return {
          ...prev,
          study: {
            ...prev.study,
            deckId: deck.id,
            index: (prev.study.index + 1) % deck.cards.length,
            flipped: false,
          },
        }
      })
    }

    const prevCard = () => {
      setState((prev) => {
        const deck = prev.decks.find((d) => d.id === prev.selectedDeckId)
        if (!deck?.cards.length) return prev
        return {
          ...prev,
          study: {
            ...prev.study,
            deckId: deck.id,
            index: (prev.study.index - 1 + deck.cards.length) % deck.cards.length,
            flipped: false,
          },
        }
      })
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tab, selectedDeck])

  const updateDeck = (deckId, patch) => {
    setState((prev) => ({
      ...prev,
      decks: prev.decks.map((d) => (d.id === deckId ? { ...d, ...patch } : d)),
    }))
  }

  const openCreateDeck = () => {
    setEditingDeckId(null)
    setDeckModalOpen(true)
  }

  const openEditDeck = (deckId) => {
    setEditingDeckId(deckId)
    setDeckModalOpen(true)
  }

  const saveDeck = (values) => {
    const trimmed = {
      name: values.name.trim(),
      description: values.description.trim(),
    }
    if (!trimmed.name) return

    if (editingDeckId) {
      updateDeck(editingDeckId, trimmed)
    } else {
      const newDeck = { id: uid('deck'), ...trimmed, cards: [] }
      setState((prev) => ({
        ...prev,
        decks: [newDeck, ...prev.decks],
        selectedDeckId: newDeck.id,
        study: { deckId: newDeck.id, index: 0, flipped: false },
      }))
    }
    setDeckModalOpen(false)
    setEditingDeckId(null)
  }

  const deleteDeck = (deckId) => {
    const nextDecks = state.decks.filter((d) => d.id !== deckId)
    const nextSelected = nextDecks[0]?.id || null
    setState((prev) => ({
      ...prev,
      decks: nextDecks,
      selectedDeckId: nextSelected,
      study: { deckId: nextSelected, index: 0, flipped: false },
    }))
  }

  const saveCard = (card) => {
    if (!selectedDeck) return
    const nextCard = {
      id: cardEditing?.id || uid('card'),
      korean: card.korean.trim(),
      romanization: card.romanization.trim(),
      meaning: card.meaning.trim(),
      note: card.note.trim(),
    }
    if (!nextCard.korean || !nextCard.meaning) return

    setState((prev) => ({
      ...prev,
      decks: prev.decks.map((deck) => {
        if (deck.id !== selectedDeck.id) return deck
        const exists = deck.cards.some((c) => c.id === nextCard.id)
        return {
          ...deck,
          cards: exists
            ? deck.cards.map((c) => (c.id === nextCard.id ? nextCard : c))
            : [nextCard, ...deck.cards],
        }
      }),
    }))
    setCardEditing(null)
  }

  const deleteCard = (cardId) => {
    if (!selectedDeck) return
    setState((prev) => ({
      ...prev,
      decks: prev.decks.map((deck) => {
        if (deck.id !== selectedDeck.id) return deck
        return { ...deck, cards: deck.cards.filter((c) => c.id !== cardId) }
      }),
      study: { ...prev.study, index: 0, flipped: false },
    }))
  }

  const startStudy = () => setTab('study')

  const currentStudyDeck = useMemo(() => {
    const id = state.study.deckId || selectedDeck?.id
    return state.decks.find((d) => d.id === id) || selectedDeck || state.decks[0]
  }, [state.decks, selectedDeck, state.study.deckId])

  const studyIndex = Math.min(state.study.index, Math.max(0, (currentStudyDeck?.cards.length || 1) - 1))

  return (
    <div className="noise">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 p-4 md:p-6">
        <div className="w-full max-w-sm shrink-0">
          <DeckSidebar
            decks={state.decks}
            selectedDeckId={state.selectedDeckId}
            onSelectDeck={(id) => {
              setState((prev) => ({ ...prev, selectedDeckId: id, study: { ...prev.study, deckId: id, index: 0, flipped: false } }))
              setTab('cards')
            }}
            onCreateDeck={openCreateDeck}
            onRenameDeck={openEditDeck}
            onDeleteDeck={deleteDeck}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          />
        </div>

        <main className="flex min-w-0 flex-1 flex-col gap-4">
          {selectedDeck ? (
            <>
              <DeckHeader
                deck={selectedDeck}
                onEditDeck={() => openEditDeck(selectedDeck.id)}
                onStartStudy={startStudy}
              />

              <div className="glass flex flex-wrap gap-2 rounded-[28px] p-2">
                <TabButton active={tab === 'cards'} onClick={() => setTab('cards')}>Cards</TabButton>
                <TabButton active={tab === 'study'} onClick={() => setTab('study')}>Study</TabButton>
              </div>

              {tab === 'study' ? (
                <FlashcardStudy
                  deck={currentStudyDeck}
                  index={studyIndex}
                  isFlipped={state.study.flipped}
                  onFlip={() => setState((prev) => ({ ...prev, study: { ...prev.study, flipped: !prev.study.flipped } }))}
                  onPrev={() => setState((prev) => {
                    const deck = prev.decks.find((d) => d.id === prev.selectedDeckId)
                    if (!deck?.cards.length) return prev
                    return { ...prev, study: { ...prev.study, index: (prev.study.index - 1 + deck.cards.length) % deck.cards.length, flipped: false } }
                  })}
                  onNext={() => setState((prev) => {
                    const deck = prev.decks.find((d) => d.id === prev.selectedDeckId)
                    if (!deck?.cards.length) return prev
                    return { ...prev, study: { ...prev.study, index: (prev.study.index + 1) % deck.cards.length, flipped: false } }
                  })}
                  onReset={() => setState((prev) => ({ ...prev, study: { ...prev.study, flipped: false } }))}
                />
              ) : (
                <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                  <CardGrid
                    cards={selectedDeck.cards}
                    onEdit={(card) => setCardEditing(card)}
                    onDelete={deleteCard}
                  />
                  <CardForm
                    editingCard={cardEditing}
                    onSave={saveCard}
                    onCancel={() => setCardEditing(null)}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="glass flex flex-1 items-center justify-center rounded-[28px] p-10 text-center">
              <div>
                <h2 className="text-3xl font-bold">Create your first deck</h2>
                <p className="mt-2 text-slate-500 dark:text-slate-300">Add Korean vocabulary, then study with smooth flip cards.</p>
                <Button className="mt-5" onClick={openCreateDeck}>New deck</Button>
              </div>
            </div>
          )}
        </main>
      </div>

      <DeckModal
        open={deckModalOpen}
        initialDeck={editingDeckId ? state.decks.find((d) => d.id === editingDeckId) : null}
        onClose={() => {
          setDeckModalOpen(false)
          setEditingDeckId(null)
        }}
        onSave={saveDeck}
      />
    </div>
  )
}

function TabButton({ active, ...props }) {
  return (
    <button
      {...props}
      className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
        active
          ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-lg shadow-violet-500/20'
          : 'text-slate-600 hover:bg-white/50 dark:text-slate-200 dark:hover:bg-white/5'
      }`}
    />
  )
}

function DeckModal({ open, initialDeck, onClose, onSave }) {
  const [name, setName] = useState(initialDeck?.name || '')
  const [description, setDescription] = useState(initialDeck?.description || '')

  useEffect(() => {
    setName(initialDeck?.name || '')
    setDescription(initialDeck?.description || '')
  }, [initialDeck, open])

  return (
    <Modal
      open={open}
      title={initialDeck ? 'Edit deck' : 'Create deck'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ name, description })}>{initialDeck ? 'Save deck' : 'Create deck'}</Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Field label="Deck name" value={name} onChange={(e) => setName(e.target.value)} placeholder="TOPIK I" />
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Daily verbs, grammar patterns, exam prep..."
            rows={4}
            className="w-full rounded-2xl border border-white/40 bg-white/70 px-4 py-3 outline-none transition focus:ring-2 focus:ring-violet-400/60 dark:border-white/10 dark:bg-slate-950/40"
          />
        </div>
      </div>
    </Modal>
  )
}

function Field(props) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{props.label}</label>
      <input
        {...props}
        className="w-full rounded-2xl border border-white/40 bg-white/70 px-4 py-3 outline-none transition focus:ring-2 focus:ring-violet-400/60 dark:border-white/10 dark:bg-slate-950/40"
      />
    </div>
  )
}
