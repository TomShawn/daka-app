import React, { useState, useEffect, useMemo } from 'react';
import { CheckInRecord } from '../types';
import { getRecords, clearRecords } from '../services/storageService';
import { generateAttendanceSummary } from '../services/geminiService';
import { Search, Filter, Trash2, Bot, Calendar, Download } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [records, setRecords] = useState<CheckInRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  useEffect(() => {
    // Load records on mount
    setRecords(getRecords());
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch = record.userName.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesDate = true;
      const recordDate = new Date(record.timestamp);
      
      if (startDate) {
        matchesDate = matchesDate && recordDate >= new Date(startDate);
      }
      if (endDate) {
        // Set end date to end of day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchesDate = matchesDate && recordDate <= end;
      }

      return matchesSearch && matchesDate;
    });
  }, [records, searchTerm, startDate, endDate]);

  const stats = useMemo(() => {
    const totalDuration = filteredRecords.reduce((acc, r) => acc + r.durationMinutes, 0);
    const uniqueUsers = new Set(filteredRecords.map(r => r.userName)).size;
    return { totalDuration, uniqueUsers, count: filteredRecords.length };
  }, [filteredRecords]);

  // Transform data for chart
  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    filteredRecords.forEach(r => {
      data[r.userName] = (data[r.userName] || 0) + r.durationMinutes;
    });
    return Object.entries(data).map(([name, minutes]) => ({
      name,
      hours: parseFloat((minutes / 60).toFixed(1))
    })).sort((a, b) => b.hours - a.hours);
  }, [filteredRecords]);

  const handleClearData = () => {
    if (confirm('确定要清空所有本地数据吗？此操作无法撤销。')) {
      clearRecords();
      setRecords([]);
    }
  };

  const handleGenerateSummary = async () => {
    if (filteredRecords.length === 0) {
      alert("没有可供分析的记录。");
      return;
    }
    setIsGeneratingAi(true);
    const summary = await generateAttendanceSummary(filteredRecords);
    setAiSummary(summary);
    setIsGeneratingAi(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">管理后台</h2>
          <p className="text-slate-500 text-sm">监控团队出勤和绩效</p>
        </div>
        <div className="flex gap-2">
          <button 
             onClick={handleClearData}
             className="px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Trash2 size={16} /> 清除数据
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase">打卡总数</p>
          <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.count}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase">活跃人数</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.uniqueUsers}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium uppercase">总时长 (小时)</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{(stats.totalDuration / 60).toFixed(1)}h</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="搜索姓名..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full rounded-lg border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
           <div className="relative">
             <span className="absolute left-3 top-2.5 text-slate-400"><Calendar size={16}/></span>
             <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="pl-9 w-full sm:w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
             />
           </div>
           <span className="self-center text-slate-400">-</span>
           <div className="relative">
             <span className="absolute left-3 top-2.5 text-slate-400"><Calendar size={16}/></span>
             <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="pl-9 w-full sm:w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
             />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h3 className="font-semibold text-slate-800">最近动态</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="px-6 py-3">姓名</th>
                  <th className="px-6 py-3">时间</th>
                  <th className="px-6 py-3">时长</th>
                  <th className="px-6 py-3">一起打卡</th>
                  <th className="px-6 py-3">凭证</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="bg-white border-b hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">{record.userName}</td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(record.timestamp).toLocaleDateString()} <br/>
                        <span className="text-xs">{new Date(record.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {record.durationMinutes}m
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 truncate max-w-xs">{record.colleagues || '-'}</td>
                      <td className="px-6 py-4">
                        {record.imageUrl ? (
                           <a href={record.imageUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">查看</a>
                        ) : (
                          <span className="text-slate-400">无图片</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      没有找到匹配的记录。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: AI & Chart */}
        <div className="space-y-6">
           {/* Chart */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
             <h3 className="font-semibold text-slate-800 mb-4">贡献榜 (小时)</h3>
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="hours" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* AI Summary */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bot className="text-indigo-400" />
                <h3 className="font-semibold text-lg">AI 智能分析</h3>
              </div>
              <button 
                onClick={handleGenerateSummary}
                disabled={isGeneratingAi}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
              >
                {isGeneratingAi ? '分析中...' : '生成周报'}
              </button>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4 min-h-[150px] text-sm text-slate-200 leading-relaxed overflow-y-auto max-h-[300px]">
              {aiSummary ? (
                <div className="prose prose-invert prose-sm">
                   <pre className="whitespace-pre-wrap font-sans">{aiSummary}</pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <p className="text-center">点击“生成周报”让 Gemini 分析打卡数据。</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
