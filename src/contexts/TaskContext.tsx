import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Task, TaskCategory, TaskFilters } from '../types/task';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { isWithinInterval, startOfDay, addDays } from 'date-fns';

interface TaskState {
  tasks: Task[];
  filters: TaskFilters;
  selectedDates: Date[];
  isCreatingTask: boolean;
}

type TaskAction =
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; task: Task }
  | { type: 'DELETE_TASK'; taskId: string }
  | { type: 'SET_FILTERS'; filters: Partial<TaskFilters> }
  | { type: 'SET_SELECTED_DATES'; dates: Date[] }
  | { type: 'SET_CREATING_TASK'; isCreating: boolean }
  | { type: 'LOAD_TASKS'; tasks: Task[] };

const initialState: TaskState = {
  tasks: [],
  filters: {
    categories: [],
    timeRange: null,
    searchQuery: '',
  },
  selectedDates: [],
  isCreatingTask: false,
};

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.task],
        selectedDates: [],
        isCreatingTask: false,
      };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task => 
          task.id === action.task.id ? action.task : task
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.taskId),
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.filters },
      };
    case 'SET_SELECTED_DATES':
      return {
        ...state,
        selectedDates: action.dates,
      };
    case 'SET_CREATING_TASK':
      return {
        ...state,
        isCreatingTask: action.isCreating,
      };
    case 'LOAD_TASKS':
      return {
        ...state,
        tasks: action.tasks,
      };
    default:
      return state;
  }
}

interface TaskContextType {
  state: TaskState;
  addTask: (name: string, category: TaskCategory, startDate: Date, endDate: Date) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  setFilters: (filters: Partial<TaskFilters>) => void;
  setSelectedDates: (dates: Date[]) => void;
  setCreatingTask: (isCreating: boolean) => void;
  getFilteredTasks: () => Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const [storedTasks, setStoredTasks] = useLocalStorage<any[]>('task-planner-tasks', []);

  // Load tasks from localStorage on mount
  useEffect(() => {
    const tasks = storedTasks.map((task: any) => ({
      ...task,
      startDate: new Date(task.startDate),
      endDate: new Date(task.endDate),
      createdAt: new Date(task.createdAt),
    }));
    dispatch({ type: 'LOAD_TASKS', tasks });
  }, []);

  // Save tasks to localStorage when tasks change
  useEffect(() => {
    setStoredTasks(state.tasks);
  }, [state.tasks, setStoredTasks]);

  const addTask = (name: string, category: TaskCategory, startDate: Date, endDate: Date) => {
    const task: Task = {
      id: crypto.randomUUID(),
      name,
      category,
      startDate,
      endDate,
      createdAt: new Date(),
    };
    dispatch({ type: 'ADD_TASK', task });
  };

  const updateTask = (task: Task) => {
    dispatch({ type: 'UPDATE_TASK', task });
  };

  const deleteTask = (taskId: string) => {
    dispatch({ type: 'DELETE_TASK', taskId });
  };

  const setFilters = (filters: Partial<TaskFilters>) => {
    dispatch({ type: 'SET_FILTERS', filters });
  };

  const setSelectedDates = (dates: Date[]) => {
    dispatch({ type: 'SET_SELECTED_DATES', dates });
  };

  const setCreatingTask = (isCreating: boolean) => {
    dispatch({ type: 'SET_CREATING_TASK', isCreating });
  };

  const getFilteredTasks = (): Task[] => {
    const { categories, timeRange, searchQuery } = state.filters;
    const now = new Date();

    return state.tasks.filter(task => {
      // Category filter
      if (categories.length > 0 && !categories.includes(task.category)) {
        return false;
      }

      // Search filter
      if (searchQuery && !task.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Time range filter
      if (timeRange) {
        const days = timeRange === '1week' ? 7 : timeRange === '2weeks' ? 14 : 21;
        const endDate = addDays(startOfDay(now), days);
        if (!isWithinInterval(task.startDate, { start: startOfDay(now), end: endDate })) {
          return false;
        }
      }

      return true;
    });
  };

  const value = {
    state,
    addTask,
    updateTask,
    deleteTask,
    setFilters,
    setSelectedDates,
    setCreatingTask,
    getFilteredTasks,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
}