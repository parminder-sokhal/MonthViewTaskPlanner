import React, { useState, useCallback } from 'react';
import { DndContext, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  format,
  isSameDay,
  parseISO,
  addDays,
  differenceInDays
} from 'date-fns';
import { CalendarTile } from './CalendarTile';
import { TaskBar } from './TaskBar';
import { TaskModal } from './TaskModal';
import { useTaskContext } from '../contexts/TaskContext';
import { Task, TaskCategory } from '../types/task';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function MonthView() {
  const { state, addTask, updateTask, deleteTask, setSelectedDates } = useTaskContext();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<Date | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const filteredTasks = useTaskContext().getFilteredTasks();

  const handleMouseDown = useCallback((date: Date) => {
    setIsSelecting(true);
    setSelectionStart(date);
    setSelectedDates([date]);
  }, [setSelectedDates]);

  const handleMouseEnter = useCallback((date: Date) => {
    if (isSelecting && selectionStart) {
      const start = selectionStart < date ? selectionStart : date;
      const end = selectionStart < date ? date : selectionStart;
      const selectedDates = eachDayOfInterval({ start, end });
      setSelectedDates(selectedDates);
    }
  }, [isSelecting, selectionStart, setSelectedDates]);

  const handleMouseUp = useCallback(() => {
    if (isSelecting && state.selectedDates.length > 0) {
      setIsSelecting(false);
      setShowTaskModal(true);
    }
  }, [isSelecting, state.selectedDates]);

  const handleTaskSubmit = (name: string, category: TaskCategory) => {
    if (editingTask) {
      updateTask({ ...editingTask, name, category });
      setEditingTask(null);
    } else if (state.selectedDates.length > 0) {
      const startDate = state.selectedDates[0];
      const endDate = state.selectedDates[state.selectedDates.length - 1];
      addTask(name, category, startDate, endDate);
    }
    setShowTaskModal(false);
    setSelectedDates([]);
  };

  const handleTaskEdit = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const task = active.data.current?.task as Task;
    const dropDate = over.data.current?.date as Date;

    if (!task || !dropDate) return;

    const taskDuration = differenceInDays(task.endDate, task.startDate);
    const newStartDate = dropDate;
    const newEndDate = addDays(dropDate, taskDuration);

    updateTask({
      ...task,
      startDate: newStartDate,
      endDate: newEndDate,
    });
  };

  const getTasksForDate = (date: Date) => {
    return filteredTasks.filter(task => {
      const taskStart = startOfWeek(task.startDate);
      const taskEnd = endOfWeek(task.endDate);
      return date >= taskStart && date <= taskEnd && 
             date >= task.startDate && date <= task.endDate;
    });
  };

  const getTaskPosition = (task: Task, date: Date) => {
    const isStartDate = isSameDay(task.startDate, date);
    const isEndDate = isSameDay(task.endDate, date);
    const isMiddle = !isStartDate && !isEndDate;

    let style: React.CSSProperties = {
      position: 'absolute',
      left: isStartDate ? '8px' : '0px',
      right: isEndDate ? '8px' : '0px',
      top: '32px',
      zIndex: 2,
    };

    if (isStartDate && isEndDate) {
      style.left = '8px';
      style.right = '8px';
    } else if (isStartDate) {
      style.borderTopRightRadius = '0';
      style.borderBottomRightRadius = '0';
    } else if (isEndDate) {
      style.borderTopLeftRadius = '0';
      style.borderBottomLeftRadius = '0';
    } else if (isMiddle) {
      style.borderRadius = '0';
    }

    return style;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">
          {format(currentMonth, 'MMMM yyyy')}
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <DndContext onDragEnd={handleDragEnd}>
        <div className="p-4">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-px mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="p-3 text-center text-sm font-semibold text-gray-700 bg-gray-50">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-px border border-gray-200">
            {calendarDays.map((date) => {
              const tasksForDate = getTasksForDate(date);
              const isSelected = state.selectedDates.some(selectedDate => 
                isSameDay(selectedDate, date)
              );

              return (
                <CalendarTile
                  key={format(date, 'yyyy-MM-dd')}
                  date={date}
                  currentMonth={currentMonth}
                  isSelected={isSelected}
                  onMouseDown={handleMouseDown}
                  onMouseEnter={handleMouseEnter}
                  onMouseUp={handleMouseUp}
                >
                  {tasksForDate.map(task => {
                    const style = getTaskPosition(task, date);
                    const isMainTile = isSameDay(task.startDate, date);
                    
                    return isMainTile ? (
                      <TaskBar
                        key={task.id}
                        task={task}
                        onEdit={handleTaskEdit}
                        onDelete={deleteTask}
                        style={style}
                      />
                    ) : (
                      <div
                        key={task.id}
                        style={style}
                        className={`
                          bg-blue-500 h-8 pointer-events-none
                          ${isSameDay(task.startDate, date) ? 'rounded-l-md' : ''}
                          ${isSameDay(task.endDate, date) ? 'rounded-r-md' : ''}
                          ${!isSameDay(task.startDate, date) && !isSameDay(task.endDate, date) ? 'rounded-none' : ''}
                        `}
                      />
                    );
                  })}
                </CalendarTile>
              );
            })}
          </div>
        </div>
      </DndContext>

      {/* Task Modal */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
          setSelectedDates([]);
        }}
        onSubmit={handleTaskSubmit}
        initialName={editingTask?.name}
        initialCategory={editingTask?.category}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      />
    </div>
  );
}