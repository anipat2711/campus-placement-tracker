import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import KanbanColumn from './KanbanColumn';
import ApplicationCard from './ApplicationCard';
import { useUpdateApplication } from '../../hooks/useApplications';

const COLUMNS = [
  { status: 'wishlist', title: 'Wishlist', color: '#6B7280' },
  { status: 'applied', title: 'Applied', color: '#3B82F6' },
  { status: 'oa', title: 'OA', color: '#8B5CF6' },
  { status: 'interview', title: 'Interview', color: '#EAB308' },
  { status: 'offered', title: 'Offered', color: '#22C55E' },
  { status: 'rejected', title: 'Rejected', color: '#EF4444' },
  { status: 'withdrawn', title: 'Withdrawn', color: '#6B7280' },
];

const COLUMN_IDS = new Set(COLUMNS.map((c) => c.status));

export default function KanbanBoard({ applications, onEdit, onDelete }) {
  // Local mirror of the data so we can move cards optimistically on drag.
  const [items, setItems] = useState(applications);
  const [activeId, setActiveId] = useState(null);
  const updateMutation = useUpdateApplication();

  useEffect(() => {
    setItems(applications);
  }, [applications]);

  // Require a small drag distance so button clicks aren't swallowed as drags.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event) => setActiveId(event.active.id);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || !COLUMN_IDS.has(over.id)) return;

    const appId = active.id;
    const newStatus = over.id;
    const app = items.find((a) => a._id === appId);
    if (!app || app.status === newStatus) return;

    const previous = items;
    // Optimistically move the card.
    setItems((prev) =>
      prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
    );

    updateMutation.mutate(
      { id: appId, status: newStatus },
      { onError: () => setItems(previous) } // revert on failure
    );
  };

  const activeApp = items.find((a) => a._id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 h-full">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            title={col.title}
            color={col.color}
            applications={items.filter((a) => a.status === col.status)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <DragOverlay>
        {activeApp ? <ApplicationCard application={activeApp} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
