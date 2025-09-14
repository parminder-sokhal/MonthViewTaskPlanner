import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { format, isToday, isSameMonth } from 'date-fns';

interface CalendarTileProps {
  date: Date;
  currentMonth: Date;
  isSelected: boolean;
  onMouseDown: (date: Date) => void;
  onMouseEnter: (date: Date) => void;
  onMouseUp: () => void;
  children?: React.ReactNode;
}

export function CalendarTile({
  date,
  currentMonth,
  isSelected,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  children
}: CalendarTileProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: format(date, 'yyyy-MM-dd'),
    data: { date }
  });

  const isCurrentMonth = isSameMonth(date, currentMonth);
  const isCurrentDay = isToday(date);

  return (
    <div
      ref={setNodeRef}
      className={`
        relative border border-gray-200 min-h-[100px] p-2
        select-none cursor-pointer transition-all duration-150
        ${isSelected ? 'bg-blue-100 border-blue-300' : 'bg-white hover:bg-gray-50'}
        ${isOver ? 'bg-green-100 border-green-300' : ''}
        ${!isCurrentMonth ? 'text-gray-400 bg-gray-50' : ''}
      `}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown(date);
      }}
      onMouseEnter={() => onMouseEnter(date)}
      onMouseUp={onMouseUp}
    >
      <div className={`
        text-sm font-medium mb-2
        ${isCurrentDay ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center' : ''}
      `}>
        {format(date, 'd')}
      </div>
      
      <div className="space-y-1">
        {children}
      </div>
    </div>
  );
}