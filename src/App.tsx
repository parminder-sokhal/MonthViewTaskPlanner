import React from 'react';
import { TaskProvider } from './contexts/TaskContext';
import { MonthView } from './components/MonthView';
import { FilterPanel } from './components/FilterPanel';
import { Calendar } from 'lucide-react';

function App() {
  return (
    <TaskProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 py-4">
              <Calendar size={28} className="text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Task Planner</h1>
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                Month View
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filter Panel */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <FilterPanel />
              </div>
            </div>

            {/* Calendar */}
            <div className="lg:col-span-3">
              <MonthView />
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">How to use:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>Create tasks:</strong> Click and drag across calendar days to select dates, then fill in the task details</li>
              <li>• <strong>Move tasks:</strong> Drag tasks to different dates to reschedule them</li>
              <li>• <strong>Edit tasks:</strong> Click the menu button (⋯) on any task to edit or delete</li>
              <li>• <strong>Filter tasks:</strong> Use the sidebar to filter by category, time range, or search by name</li>
            </ul>
          </div>
        </div>
      </div>
    </TaskProvider>
  );
}

export default App;