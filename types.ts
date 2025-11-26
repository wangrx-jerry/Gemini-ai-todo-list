export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate?: string; // ISO String
  subtasks: Subtask[];
  createdAt: number;
}

export interface AIParsedTask {
  title: string;
  priority: Priority;
  dueDate?: string;
}

export interface AISubtaskResponse {
  subtasks: string[];
}