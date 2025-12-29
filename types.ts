
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'todo' | 'in-progress' | 'completed';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: string;
  createdAt: string;
  subTasks: SubTask[];
  category: string;
  aiSuggested?: boolean;
}

export interface ProductivityStats {
  completedCount: number;
  totalCount: number;
  priorityDistribution: Record<Priority, number>;
  completionTrend: { date: string; count: number }[];
}
