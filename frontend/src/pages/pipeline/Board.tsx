import {
  DndContext,
  type DragEndEvent,
  type DragMoveEvent,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { useEffect, useRef, useState } from "react"

import { useMoveDeal } from "@/api/pipeline"
import type { Card, Pipeline, Stage } from "@/api/types"
import { type ColumnSnapshot, dropTarget, shifted } from "@/lib/dropTarget"
import { fullIndex } from "@/lib/pipelineMove"

import { BoardColumn } from "./BoardColumn"
import { LiftedCard } from "./DraggableCard"

type Target = { stage: Stage; index: number }

type Props = {
  board: Pipeline
  /** The cards of each column that pass the search and the chip. */
  visible: Record<Stage, Card[]>
  onAdd: (stage: Stage) => void
  onError: (message: string | null) => void
}

type Tracked = ColumnSnapshot & { list: HTMLElement; origin: { x: number; y: number } }

/** Where the top of a column's card list is on screen, however far the page or the list has scrolled. */
function originOf(list: HTMLElement) {
  const box = list.getBoundingClientRect()
  return { x: box.left, y: box.top - list.scrollTop }
}

/** The columns as they were when the drag started, moved by any scrolling since. */
function scrolled(columns: Tracked[]): ColumnSnapshot[] {
  return columns.map((c) => {
    const now = originOf(c.list)
    return shifted(c, now.x - c.origin.x, now.y - c.origin.y)
  })
}

/** Where every column and card is on screen right now. Taken once when a drag starts. */
function snapshot(): Tracked[] {
  return [...document.querySelectorAll<HTMLElement>("[data-stage]")].map((column) => {
    const box = column.getBoundingClientRect()
    const cards = [...column.querySelectorAll<HTMLElement>("[data-card-id]")].map((el) => {
      const r = el.getBoundingClientRect()
      return { id: Number(el.dataset.cardId), mid: r.top + r.height / 2 }
    })
    const list = column.querySelector<HTMLElement>("[data-cards]")!
    return { stage: column.dataset.stage as Stage, left: box.left, right: box.right, cards, list, origin: originOf(list) }
  })
}

export function Board({ board, visible, onAdd, onError }: Props) {
  const move = useMoveDeal()
  const [activeId, setActiveId] = useState<number | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [slotHeight, setSlotHeight] = useState(120)
  const columns = useRef<Tracked[]>([])
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const track = (e: PointerEvent) => (pointer.current = { x: e.clientX, y: e.clientY })
    window.addEventListener("pointermove", track)
    return () => window.removeEventListener("pointermove", track)
  }, [])

  /** The pointer's place, or the middle of the lifted card when moved by keyboard. */
  function pointOf(event: DragMoveEvent | DragEndEvent) {
    if (event.activatorEvent instanceof PointerEvent) return pointer.current
    const r = event.active.rect.current.translated!
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor))

  const active = board.columns.flatMap((c) => c.cards).find((c) => c.id === activeId)
  const shownWithout = (stage: Stage, id: number) => visible[stage].filter((c) => c.id !== id)

  function update(event: DragMoveEvent) {
    const { x, y } = pointOf(event)
    const next = dropTarget(scrolled(columns.current), x, y, Number(event.active.id))
    setTarget((prev) => (prev && prev.stage === next.stage && prev.index === next.index ? prev : next))
  }

  function end(event: DragEndEvent) {
    const id = Number(event.active.id)
    const { x, y } = pointOf(event)
    const drop = dropTarget(scrolled(columns.current), x, y, id)
    setActiveId(null)
    setTarget(null)
    const column = board.columns.find((c) => c.stage === drop.stage)!
    const full = column.cards.map((c) => c.id).filter((i) => i !== id)
    const shown = shownWithout(drop.stage, id).map((c) => c.id)
    const index = fullIndex(full, shown, drop.index)
    const original = board.columns.find((c) => c.cards.some((card) => card.id === id))!
    if (original.stage === drop.stage && original.cards.findIndex((c) => c.id === id) === index) return
    move.mutate({ id, stage: drop.stage, index }, { onError: () => onError("The deal could not be moved, so it is back where it was. Try again.") })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={() => []}
      autoScroll={false}
      onDragStart={(e) => {
        onError(null)
        columns.current = snapshot()
        setActiveId(Number(e.active.id))
        setSlotHeight(e.active.rect.current.initial?.height ?? 120)
        setTarget(null)
      }}
      onDragMove={update}
      onDragEnd={end}
      onDragCancel={() => { setActiveId(null); setTarget(null) }}
    >
      <div className="grid grid-cols-6 items-start gap-2.5">
        {board.columns.map((column) => (
          <BoardColumn
            key={column.stage}
            column={column}
            cards={visible[column.stage]}
            today={board.today}
            activeId={activeId}
            slotAt={target?.stage === column.stage ? target.index : null}
            slotHeight={slotHeight}
            onAdd={() => onAdd(column.stage)}
          />
        ))}
      </div>
      <DragOverlay>{active && <LiftedCard card={active} today={board.today} />}</DragOverlay>
    </DndContext>
  )
}
