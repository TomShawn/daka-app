import React from 'react';
import { ViewMode, User } from '../types';
import { LayoutList, UserCheck, LogOut, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  user: User;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, setView, user, onLogout }) => {
  return (
    <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <span className="font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-lg tracking-tight hidden md:block">SnapCheck 打卡系统</span>
            <span className="font-bold text-lg tracking-tight md:hidden">SnapCheck</span>
          </div>

          <div className="flex items-center space-x-4">
            {/* 只有管理员能看到视图切换 */}
            {user.role === 'admin' && (
              <div className="flex bg-slate-800 rounded-md p-1">
                <button
                  onClick={() => setView('user')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-sm text-sm font-medium transition-all ${
                    currentView === 'user'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <UserCheck size={16} />
                  <span>打卡</span>
                </button>
                <button
                  onClick={() => setView('admin')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-sm text-sm font-medium transition-all ${
                    currentView === 'admin'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutList size={16} />
                  <span>管理</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-medium text-slate-200">{user.name}</span>
                <span className="text-xs text-slate-500 capitalize">{user.role === 'admin' ? '管理员' : '员工'}</span>
              </div>
              <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-slate-300">
                 <UserIcon size={18} />
              </div>
              <button
                onClick={onLogout}
                className="text-slate-400 hover:text-white transition-colors p-1"
                title="退出登录"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
