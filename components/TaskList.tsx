
import React, { useState } from 'react';
import { 
  MoreVertical, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Tag, 
  BrainCircuit, 
  CheckCircle2, 
  Circle,
  Loader2,
  ListTodo
} from 'lucide-react';
import { Task, Status, Priority } from '../types';
import { getSmartSubtasks } from '../services/geminiService';

interface TaskListProps {
  tasks: Task[];
  onUpdateStatus: (id: string, status: Status) => void;
  onDelete: (id: string) => void;
  onAddSubTasks: (id: string, subTasks: { title: string }[]) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onUpdateStatus, onDelete, onAddSubTasks }) => {
  const [loadingAi, setLoadingAi] = useState<string | null>(null);

  const handleGenerateSubtasks = async (task: Task) => {
    setLoadingAi(task.id);
    try {
      const subtasks = await getSmartSubtasks(task.title, task.description);
      onAddSubTasks(task.id, subtasks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(null);
    }
  };

  const priorityColors: Record<Priority, string> = {
    low: 'bg-slate-100 text-slate-600 border-slate-200',
    medium: 'bg-blue-50 text-blue-600 border-blue-200',
    high: 'bg-amber-50 text-amber-600 border-amber-200',
    urgent: 'bg-red-50 text-red-600 border-red-200'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Your Tasks</h2>
        <div className="flex gap-2">
          <select className="bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-sm outline-none">
            <option>All Tasks</option>
            <option>To Do</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <div key={task.id} className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-200 transition-all shadow-sm hover:shadow-lg">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <button 
                    onClick={() => onUpdateStatus(task.id, task.status === 'completed' ? 'todo' : 'completed')}
                    className="mt-1 flex-shrink-0 transition-transform hover:scale-110"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="text-emerald-500" size={24} />
                    ) : (
                      <Circle className="text-slate-300" size={24} />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                      <h3 className={`text-lg font-bold transition-all ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.title}
                      </h3>
                    </div>
                    <p className="text-slate-500 text-sm mb-4 line-clamp-2">{task.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Tag size={14} />
                        <span>{task.category}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} />
                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                      </div>
                      {task.subTasks.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <ChevronRight size={14} />
                          <span>{task.subTasks.filter(s => s.completed).length}/{task.subTasks.length} subtasks</span>
                        </div>
                      )}
                    </div>

                    {task.subTasks.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {task.subTasks.map(sub => (
                          <div key={sub.id} className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg">
                            <div className={`w-1.5 h-1.5 rounded-full ${sub.completed ? 'bg-emerald-400' : 'bg-slate-300'}`} />
                            {sub.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleGenerateSubtasks(task)}
                    disabled={loadingAi === task.id}
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-xs font-bold py-1.5 px-3 bg-indigo-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {loadingAi === task.id ? <Loader2 size={14} className="animate-spin" /> : <BrainCircuit size={14} />}
                    AI Breakdown
                  </button>
                  <button 
                    onClick={() => onDelete(task.id)}
                    className="flex items-center gap-2 text-red-500 hover:text-red-600 text-xs font-bold py-1.5 px-3 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            {/* Fix: Added ListTodo to the imports from lucide-react above */}
            <ListTodo size={48} strokeWidth={1} className="mb-4" />
            <p className="text-lg">No tasks found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
