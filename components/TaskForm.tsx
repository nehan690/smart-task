
import React, { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { Priority } from '../types';
import { suggestPriority } from '../services/geminiService';

interface TaskFormProps {
  onClose: () => void;
  onSubmit: (task: {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string;
    category: string;
  }) => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    dueDate: new Date().toISOString().split('T')[0],
    category: 'General'
  });
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAiPriority = async () => {
    if (!formData.title) return;
    setLoadingAi(true);
    try {
      const priority = await suggestPriority(formData.title, formData.dueDate);
      setFormData(prev => ({ ...prev, priority }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Create New Task</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Task Title</label>
            <input 
              required
              type="text" 
              placeholder="e.g., Finalize project presentation" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Description</label>
            <textarea 
              rows={3}
              placeholder="Add details about your task..." 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all resize-none"
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Category</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all"
                value={formData.category}
                onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
              >
                <option>General</option>
                <option>Work</option>
                <option>Personal</option>
                <option>Shopping</option>
                <option>Health</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Due Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all"
                value={formData.dueDate}
                onChange={e => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">Priority Level</label>
              <button 
                type="button"
                onClick={handleAiPriority}
                disabled={!formData.title || loadingAi}
                className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 text-xs font-bold transition-opacity disabled:opacity-50"
              >
                {loadingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Suggest with AI
              </button>
            </div>
            <div className="flex gap-2">
              {(['low', 'medium', 'high', 'urgent'] as Priority[]).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, priority: p }))}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all ${
                    formData.priority === p 
                      ? p === 'urgent' ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-100' :
                        p === 'high' ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-100' :
                        p === 'medium' ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-100' :
                        'bg-slate-800 border-slate-800 text-white shadow-lg shadow-slate-200'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-1 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
