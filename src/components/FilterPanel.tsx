import React from 'react';
import { useTaskContext } from '../contexts/TaskContext';
import { TaskCategory } from '../types/task';
import { Search, Filter } from 'lucide-react';

const categoryColors: Record<TaskCategory, string> = {
  'To Do': 'text-blue-600 bg-blue-50 border-blue-200',
  'In Progress': 'text-orange-600 bg-orange-50 border-orange-200',
  'Review': 'text-purple-600 bg-purple-50 border-purple-200',
  'Completed': 'text-green-600 bg-green-50 border-green-200',
};

export function FilterPanel() {
  const { state, setFilters } = useTaskContext();
  const { filters } = state;

  const handleCategoryToggle = (category: TaskCategory) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    setFilters({ categories: newCategories });
  };

  const handleTimeRangeChange = (timeRange: '1week' | '2weeks' | '3weeks' | null) => {
    setFilters({ timeRange: filters.timeRange === timeRange ? null : timeRange });
  };

  const handleSearchChange = (searchQuery: string) => {
    setFilters({ searchQuery });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-6">
        <Filter size={20} className="text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-900">Filters & Search</h2>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Categories</h3>
        <div className="space-y-2">
          {(['To Do', 'In Progress', 'Review', 'Completed'] as TaskCategory[]).map((category) => (
            <label key={category} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.categories.includes(category)}
                onChange={() => handleCategoryToggle(category)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className={`px-2 py-1 text-xs font-medium rounded border ${categoryColors[category]}`}>
                {category}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Time Range Filters */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Time Range</h3>
        <div className="space-y-2">
          {[
            { value: '1week', label: 'Tasks within 1 week' },
            { value: '2weeks', label: 'Tasks within 2 weeks' },
            { value: '3weeks', label: 'Tasks within 3 weeks' },
          ].map(({ value, label }) => (
            <label key={value} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="timeRange"
                checked={filters.timeRange === value}
                onChange={() => handleTimeRangeChange(value as any)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="timeRange"
              checked={filters.timeRange === null}
              onChange={() => handleTimeRangeChange(null)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-sm text-gray-700">All tasks</span>
          </label>
        </div>
      </div>
    </div>
  );
}