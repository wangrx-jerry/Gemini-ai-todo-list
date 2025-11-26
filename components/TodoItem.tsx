import React, { useState } from 'react';
import { Todo, Priority, Subtask } from '../types';
import { 
  IconCheck, IconTrash, IconCalendar, IconChevronDown, 
  IconChevronUp, IconBrain, IconLoader 
} from './Icons';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onBreakdown: (id: string) => Promise<void>;
  onToggleSubtask: (todoId: string, subtaskId: string) => void;
  isBreakingDown: boolean;
  isDarkMode: boolean;
}

const priorityColorsDark = {
  [Priority.LOW]: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  [Priority.MEDIUM]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  [Priority.HIGH]: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const priorityColorsLight = {
  [Priority.LOW]: 'bg-blue-100 text-blue-700 border-blue-200',
  [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
  [Priority.HIGH]: 'bg-red-100 text-red-700 border-red-200',
};

export const TodoItem: React.FC<TodoItemProps> = ({ 
  todo, onToggle, onDelete, onBreakdown, onToggleSubtask, isBreakingDown, isDarkMode 
}) => {
  const [expanded, setExpanded] = useState(false);

  const completedClass = todo.completed 
    ? (isDarkMode ? 'opacity-50 line-through decoration-slate-500' : 'opacity-50 line-through decoration-slate-400')
    : '';

  const priorityColors = isDarkMode ? priorityColorsDark : priorityColorsLight;
  
  // Dynamic styles based on mode
  const containerClass = isDarkMode
    ? 'bg-glass border-white/5 hover:bg-glassHover text-white'
    : 'bg-white/70 border-white/40 hover:bg-white/90 text-slate-800 shadow-sm hover:shadow-md';
    
  const secondaryTextClass = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const iconButtonClass = isDarkMode 
    ? 'text-slate-400 hover:text-red-400 hover:bg-white/10' 
    : 'text-slate-400 hover:text-red-500 hover:bg-slate-100';
  
  const aiButtonClass = isDarkMode
    ? 'text-purple-400 hover:text-purple-300 hover:bg-white/10'
    : 'text-purple-600 hover:text-purple-700 hover:bg-purple-50';

  const checkboxBorderClass = isDarkMode 
    ? 'border-slate-500 hover:border-slate-300' 
    : 'border-slate-300 hover:border-slate-400 bg-white';

  return (
    <div className={`group mb-4 rounded-xl border p-4 transition-all shadow-lg backdrop-blur-md ${containerClass}`}>
      {/* Main Row */}
      <div className="flex items-center gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border transition-all ${
            todo.completed 
              ? 'bg-gradient-to-r from-primary to-secondary border-transparent' 
              : checkboxBorderClass
          }`}
        >
          {todo.completed && <IconCheck className="h-4 w-4 text-white" />}
        </button>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <div className={`text-lg font-medium truncate transition-all ${completedClass}`}>
            {todo.title}
          </div>
          <div className={`flex items-center gap-2 mt-1 text-xs ${secondaryTextClass}`}>
            <span className={`px-2 py-0.5 rounded border ${priorityColors[todo.priority]}`}>
              {todo.priority === Priority.HIGH ? '高优先级' : todo.priority === Priority.MEDIUM ? '中优先级' : '低优先级'}
            </span>
            {todo.dueDate && (
              <span className="flex items-center gap-1">
                <IconCalendar className="h-3 w-3" />
                {todo.dueDate}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          {!todo.completed && todo.subtasks.length === 0 && (
             <button
             onClick={() => onBreakdown(todo.id)}
             disabled={isBreakingDown}
             className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${aiButtonClass}`}
             title="AI 智能拆解"
           >
             {isBreakingDown ? <IconLoader className="h-5 w-5 animate-spin" /> : <IconBrain className="h-5 w-5" />}
           </button>
          )}
         
          <button
            onClick={() => onDelete(todo.id)}
            className={`p-2 rounded-lg transition-colors ${iconButtonClass}`}
          >
            <IconTrash className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Subtasks Section */}
      {todo.subtasks.length > 0 && (
        <div className="mt-3 pl-9">
          <button 
            onClick={() => setExpanded(!expanded)}
            className={`flex items-center gap-1 text-xs mb-2 transition-colors ${isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {expanded ? <IconChevronUp className="h-3 w-3" /> : <IconChevronDown className="h-3 w-3" />}
            {todo.subtasks.filter(s => s.completed).length}/{todo.subtasks.length} 子任务
          </button>
          
          {expanded && (
            <div className="space-y-2 animate-fadeIn">
              {todo.subtasks.map(sub => (
                <div key={sub.id} className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  <button
                    onClick={() => onToggleSubtask(todo.id, sub.id)}
                    className={`h-4 w-4 rounded border flex items-center justify-center transition-colors ${
                      sub.completed 
                        ? 'bg-slate-500 border-transparent' 
                        : (isDarkMode ? 'border-slate-600' : 'border-slate-300 bg-white')
                    }`}
                  >
                     {sub.completed && <IconCheck className="h-3 w-3 text-white" />}
                  </button>
                  <span className={sub.completed ? 'line-through opacity-50' : ''}>{sub.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};