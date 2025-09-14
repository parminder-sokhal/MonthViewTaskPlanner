export type TaskCategory = 'To Do' | 'In Progress' | 'Review' | 'Completed';

export interface Task {
  id: string;
  name: string;
  category: TaskCategory;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
}

export interface TaskFilters {
  categories: TaskCategory[];
  timeRange: '1week' | '2weeks' | '3weeks' | null;
  searchQuery: string;
}