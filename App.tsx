
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  Plus, 
  Sparkles, 
  LogOut,
  Bell,
  Search,
  Filter
} from 'lucide-react';
import TaskList from './components/TaskList';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import TaskForm from './components/TaskForm';
import { Task, Priority, Status } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'analytics'>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('smart_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('smart_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask: Omit<Task, 'id' | 'createdAt' | 'status' | 'subTasks'>) => {
    const task: Task = {
      ...newTask,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      status: 'todo',
      subTasks: []
    };
    setTasks(prev => [task, ...prev]);
    setIsTaskModalOpen(false);
  };

  const updateTaskStatus = (taskId: string, status: Status) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const addSubTask = (taskId: string, subTasks: { title: string }[]) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const newSubs = subTasks.map(s => ({
          id: Math.random().toString(36).substr(2, 5),
          title: s.title,
          completed: false
        }));
        return { ...t, subTasks: [...t.subTasks, ...newSubs] };
      }
      return t;
    }));
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tasks, searchQuery]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">SmartTask AI</h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<CheckSquare size={20} />} 
            label="My Tasks" 
            active={activeTab === 'tasks'} 
            onClick={() => setActiveTab('tasks')} 
          />
          <NavItem 
            icon={<BarChart3 size={20} />} 
            label="Productivity" 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')} 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className="flex items-center gap-3 w-full p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors">
            <Settings size={20} />
            <span className="font-medium text-sm">Settings</span>
          </button>
          <button className="flex items-center gap-3 w-full p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1">
            <LogOut size={20} />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search tasks or categories..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full">
              <Bell size={20} />
            </button>
            <button 
              onClick={() => setIsTaskModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-all shadow-lg shadow-indigo-200"
            >
              <Plus size={18} />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'dashboard' && (
            <Dashboard tasks={tasks} onUpdateStatus={updateTaskStatus} />
          )}
          {activeTab === 'tasks' && (
            <TaskList 
              tasks={filteredTasks} 
              onUpdateStatus={updateTaskStatus} 
              onDelete={deleteTask}
              onAddSubTasks={addSubTask}
            />
          )}
          {activeTab === 'analytics' && (
            <Analytics tasks={tasks} />
          )}
        </div>
      </main>

      {isTaskModalOpen && (
        <TaskForm 
          onClose={() => setIsTaskModalOpen(false)} 
          onSubmit={addTask} 
        />
      )}
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full p-3 rounded-xl font-medium transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-600' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    {icon}
    <span className="text-sm">{label}</span>
  </button>
);

export default App;
