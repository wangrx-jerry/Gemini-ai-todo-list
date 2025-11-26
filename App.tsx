import React, { useState, useEffect } from 'react';
import { Todo, Priority, Subtask } from './types';
import { TodoItem } from './components/TodoItem';
import { parseTaskWithAI, generateSubtasks } from './services/geminiService';
import { IconPlus, IconSparkles, IconLoader, IconCheck, IconSun, IconMoon } from './components/Icons';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAiMode, setIsAiMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [breakingDownId, setBreakingDownId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // 初始化加载一些示例数据
  useEffect(() => {
    setTodos([
      {
        id: '1',
        title: '体验 NovaTask AI 的魔力',
        completed: false,
        priority: Priority.HIGH,
        createdAt: Date.now(),
        subtasks: [
          { id: 's1', title: '尝试输入 "明天上午10点开会" 并开启 AI 模式', completed: false },
          { id: 's2', title: '点击任务右侧的 "大脑" 图标进行智能拆解', completed: false }
        ]
      }
    ]);
  }, []);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setLoading(true);
    let newTodo: Todo;

    try {
      if (isAiMode) {
        // AI Magic Parse
        const parsed = await parseTaskWithAI(inputValue);
        newTodo = {
          id: crypto.randomUUID(),
          title: parsed.title,
          completed: false,
          priority: parsed.priority,
          dueDate: parsed.dueDate,
          subtasks: [],
          createdAt: Date.now()
        };
      } else {
        // Standard Add
        newTodo = {
          id: crypto.randomUUID(),
          title: inputValue,
          completed: false,
          priority: Priority.MEDIUM,
          subtasks: [],
          createdAt: Date.now()
        };
      }

      setTodos(prev => [newTodo, ...prev]);
      setInputValue('');
    } catch (error) {
      console.error("Failed to add todo", error);
      alert("添加任务失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleToggle = (id: string) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const handleToggleSubtask = (todoId: string, subtaskId: string) => {
    setTodos(prev => prev.map(t => {
      if (t.id !== todoId) return t;
      return {
        ...t,
        subtasks: t.subtasks.map(s => 
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        )
      };
    }));
  };

  const handleBreakdown = async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    setBreakingDownId(id);
    try {
      const subtaskTitles = await generateSubtasks(todo.title);
      const newSubtasks: Subtask[] = subtaskTitles.map(title => ({
        id: crypto.randomUUID(),
        title,
        completed: false
      }));

      setTodos(prev => prev.map(t => 
        t.id === id ? { ...t, subtasks: [...t.subtasks, ...newSubtasks] } : t
      ));
    } catch (err) {
      console.error(err);
      alert("AI 拆解失败，请稍后重试");
    } finally {
      setBreakingDownId(null);
    }
  };

  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;
  const progress = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  // Define background styles for modes
  const bgStyle = isDarkMode ? {
    backgroundColor: '#0f172a',
    backgroundImage: `
      radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
      radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), 
      radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%)
    `
  } : {
    backgroundImage: 'linear-gradient(to bottom right, #e0e7ff, #f3e8ff, #fce7f3)',
  };

  return (
    <div 
      className={`min-h-screen transition-colors duration-500 p-4 md:p-8 flex justify-center ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}
      style={bgStyle}
    >
      <div className="w-full max-w-2xl relative">
        
        {/* Header Section */}
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-2">
              NovaTask AI
            </h1>
            <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
              您的 AI 智能生产力助手
            </p>
          </div>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-full transition-all ${
              isDarkMode 
                ? 'bg-white/10 hover:bg-white/20 text-yellow-300' 
                : 'bg-white/60 hover:bg-white/80 text-slate-600 shadow-sm'
            }`}
            title="切换主题"
          >
            {isDarkMode ? <IconSun className="h-6 w-6" /> : <IconMoon className="h-6 w-6" />}
          </button>
        </header>
          
        {/* Progress Bar */}
        <div className="mb-8">
          <div className={`flex justify-between text-sm mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            <span>完成度</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className={`h-2 w-full rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-300/50'}`}>
            <div 
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Input Section */}
        <div className="relative mb-8 group z-10">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
          <form 
            onSubmit={handleAddTodo}
            className={`relative rounded-2xl p-2 flex items-center shadow-2xl border transition-all ${
              isDarkMode 
                ? 'bg-[#1e293b] border-white/10' 
                : 'bg-white border-white/60'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsAiMode(!isAiMode)}
              className={`p-3 rounded-xl transition-all duration-300 ${
                isAiMode 
                  ? 'bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-purple-500/20' 
                  : (isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-400 hover:text-purple-600 hover:bg-purple-50')
              }`}
              title={isAiMode ? "AI 增强模式已开启" : "点击开启 AI 增强模式"}
            >
              <IconSparkles className={`h-5 w-5 ${isAiMode ? 'animate-pulse' : ''}`} />
            </button>
            
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isAiMode ? "试试：明天下午3点提醒我给客户打电话，很重要..." : "添加一个新的任务..."}
              className={`flex-1 bg-transparent border-none outline-none px-4 ${
                isDarkMode ? 'text-white placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'
              }`}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className={`p-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isDarkMode 
                  ? 'bg-white/10 hover:bg-white/20 text-white' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {loading ? <IconLoader className="h-5 w-5 animate-spin" /> : <IconPlus className="h-5 w-5" />}
            </button>
          </form>
          {isAiMode && (
             <div className="absolute -bottom-6 left-2 text-xs text-purple-400 flex items-center gap-1 animate-fadeIn">
                <IconSparkles className="h-3 w-3" />
                <span>AI 将自动分析标题、优先级和时间</span>
             </div>
          )}
        </div>

        {/* Todo List */}
        <div className="space-y-4">
          {todos.length === 0 ? (
            <div className={`text-center py-20 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
              <p>暂无任务，开始高效的一天吧！</p>
            </div>
          ) : (
            <>
              {todos.filter(t => !t.completed).map(todo => (
                <TodoItem 
                  key={todo.id} 
                  todo={todo} 
                  onToggle={handleToggle} 
                  onDelete={handleDelete}
                  onBreakdown={handleBreakdown}
                  onToggleSubtask={handleToggleSubtask}
                  isBreakingDown={breakingDownId === todo.id}
                  isDarkMode={isDarkMode}
                />
              ))}
              
              {todos.some(t => t.completed) && (
                 <div className="pt-8">
                    <h3 className={`text-sm font-semibold uppercase tracking-wider mb-4 border-b pb-2 ${
                      isDarkMode ? 'text-slate-500 border-white/5' : 'text-slate-400 border-slate-200'
                    }`}>已完成</h3>
                    <div className="opacity-60">
                      {todos.filter(t => t.completed).map(todo => (
                        <TodoItem 
                          key={todo.id} 
                          todo={todo} 
                          onToggle={handleToggle} 
                          onDelete={handleDelete}
                          onBreakdown={handleBreakdown}
                          onToggleSubtask={handleToggleSubtask}
                          isBreakingDown={false}
                          isDarkMode={isDarkMode}
                        />
                      ))}
                    </div>
                 </div>
              )}
            </>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default App;