import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Task, TaskCategory } from '../types/task';
import { MoreHorizontal, GripVertical } from 'lucide-react';

interface TaskBarProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  style?: React.CSSProperties;
}

const categoryColors: Record<TaskCategory, { bg: string; border: string; text: string }> = {
  'To Do': { bg: 'bg-blue-500', border: 'border-blue-600', text: 'text-white' },
  'In Progress': { bg: 'bg-orange-500', border: 'border-orange-600', text: 'text-white' },
  'Review': { bg: 'bg-purple-500', border: 'border-purple-600', text: 'text-white' },
  'Completed': { bg: 'bg-green-500', border: 'border-green-600', text: 'text-white' },
};

export function TaskBar({ task, onEdit, onDelete, style }: TaskBarProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task }
  });

  const colors = categoryColors[task.category];

  const taskStyle: React.CSSProperties = {
    ...style,
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={taskStyle}
      {...attributes}
      className={`
        ${colors.bg} ${colors.border} ${colors.text}
        px-3 py-2 rounded-md border shadow-sm
        flex items-center justify-between gap-2
        hover:shadow-md transition-all duration-200
        cursor-move group
        min-h-[32px]
      `}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <GripVertical 
          size={16} 
          className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
          {...listeners}
        />
        <span className="font-medium text-sm truncate">{task.name}</span>
      </div>
      
      <div className="flex items-center gap-1 flex-shrink-0">
        <div className="relative group/menu">
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="p-1 rounded hover:bg-black hover:bg-opacity-20 transition-colors"
          >
            <MoreHorizontal size={16} />
          </button>
          
          <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[120px] opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Edit Task
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              Delete Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}