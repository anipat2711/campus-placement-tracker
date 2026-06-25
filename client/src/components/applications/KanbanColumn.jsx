import { useDroppable, useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import ApplicationCard from './ApplicationCard';

function DraggableCard({ application, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application._id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <ApplicationCard application={application} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}

export default function KanbanColumn({ status, title, applications, color, onEdit, onDelete }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="w-72 min-w-[288px] flex-shrink-0 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
        <span className="font-semibold text-white">{title}</span>
        <span className="text-gray-400 text-sm">{applications.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-2 overflow-y-auto rounded-lg transition-colors ${
          isOver ? 'bg-white/5' : ''
        }`}
      >
        {applications.length === 0 ? (
          <div className="border border-dashed border-white/10 rounded-lg p-8 text-center text-gray-500">
            No applications
          </div>
        ) : (
          applications.map((app) => (
            <DraggableCard
              key={app._id}
              application={app}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
