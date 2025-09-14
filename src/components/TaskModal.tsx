import React, { useState, useEffect } from 'react';
import { TaskCategory } from '../types/task';
import { X } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, category: TaskCategory) => void;
  initialName?: string;
  initialCategory?: TaskCategory;
  title?: string;
}

const categoryColors: Record<TaskCategory, string> = {
  'To Do': 'bg-blue-100 text-blue-800 border-blue-200',
  'In Progress': 'bg-orange-100 text-orange-800 border-orange-200',
  'Review': 'bg-purple-100 text-purple-800 border-purple-200',
  'Completed': 'bg-green-100 text-green-800 border-green-200',
};

export function TaskModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialName = '', 
  initialCategory = 'To Do',
  title = 'Create New Task'
}: TaskModalProps) {
  const [name, setName] = useState(initialName);
  const [category, setCategory] = useState<TaskCategory>(initialCategory);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setCategory(initialCategory);
    }
  }, [isOpen, initialName, initialCategory]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim(), category);
      setName('');
      setCategory('To Do');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label htmlFor="taskName" className="block text-sm font-medium text-gray-700 mb-2">
              Task Name
            </label>
            <input
              type="text"
              id="taskName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter task name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['To Do', 'In Progress', 'Review', 'Completed'] as TaskCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`p-3 text-sm font-medium rounded-md border transition-all ${
                    category === cat 
                      ? categoryColors[cat] + ' ring-2 ring-offset-1 ring-blue-500' 
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {title.includes('Create') ? 'Create Task' : 'Update Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}