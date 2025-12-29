
import React, { useState, useEffect } from 'react';
import { Task, Status } from '../types';
import { Clock, CheckCircle, ListTodo, BrainCircuit } from 'lucide-react';
import { analyzeProductivity } from '../services/geminiService';

interface DashboardProps {
  tasks: Task[];
  onUpdateStatus: (id: string, status: Status) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, onUpdateStatus }) => {
  const [aiInsight, setAiInsight] = useState<string>('Analyzing your work patterns...');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      if (tasks.length === 0) {
        setAiInsight('Add some tasks to get personalized productivity advice!');
        return;
      }
      setLoading(true);
      try {
        const insight = await analyzeProductivity(tasks);
        setAiInsight(insight);
      } catch (err) {
        setAiInsight('Stay focused on your most urgent tasks today.');
      } finally {
        setLoading(false);
      }
    };
    fetchInsight();
  }, [tasks.length]);

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Welcome Back!</h2>
        <p className="text-slate-500">Here's an overview of your productivity today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<ListTodo className="text-blue-500" />} 
          label="Total Tasks" 
          value={stats.total} 
          bgColor="bg-blue-50" 
        />
        <StatCard 
          icon={<Clock className="text-amber-500" />} 
          label="In Progress" 
          value={stats.inProgress} 
          bgColor="bg-amber-50" 
        />
        <StatCard 
          icon={<CheckCircle className="text-emerald-500" />} 
          label="Completed" 
          value={stats.completed} 
          bgColor="bg-emerald-50" 
        />
        <StatCard 
          icon={<BrainCircuit className="text-purple-500" />} 
          label="Completion %" 
          value={stats.total ? Math.round((stats.completed / stats.total) * 100) + '%' : '0%'} 
          bgColor="bg-purple-50" 
        />
      </div>

      <div className="bg-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-100">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
            <BrainCircuit size={48} className="text-white" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold mb-2 flex items-center justify-center md:justify-start gap-2">
              Gemini AI Productivity Insight
              {loading && <div className="w-2 h-2 bg-white rounded-full animate-ping" />}
            </h3>
            <p className="text-indigo-100 text-lg italic">
              "{aiInsight}"
            </p>
          </div>
        </div>
        {/* Background Decorative Circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Urgent Tasks</h3>
          <div className="space-y-4">
            {tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length > 0 ? (
              tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                  <div>
                    <h4 className="font-semibold text-red-800">{task.title}</h4>
                    <p className="text-sm text-red-600">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={() => onUpdateStatus(task.id, 'completed')}
                    className="p-2 bg-white text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors border border-red-200"
                  >
                    <CheckCircle size={18} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-8">No urgent tasks currently. Great job!</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Upcoming Deadlines</h3>
          <div className="space-y-4">
            {tasks.filter(t => t.status !== 'completed').slice(0, 4).map(task => (
              <div key={task.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                <div className={`w-2 h-10 rounded-full ${
                  task.priority === 'high' ? 'bg-amber-400' : 
                  task.priority === 'urgent' ? 'bg-red-500' : 'bg-blue-400'
                }`} />
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800">{task.title}</h4>
                  <p className="text-sm text-slate-500">{task.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-700">{new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {tasks.length === 0 && <p className="text-slate-400 text-center py-8">No tasks scheduled yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, bgColor }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className={`${bgColor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <p className="text-slate-500 text-sm font-medium">{label}</p>
    <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
  </div>
);

export default Dashboard;
