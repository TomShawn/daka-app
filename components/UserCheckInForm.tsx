import React, { useState, useRef, useEffect } from 'react';
import { CheckInRecord } from '../types';
import { saveRecord, compressImage } from '../services/storageService';
import { getCurrentUser } from '../services/authService';
import { Upload, Clock, Users, User, FileText, CheckCircle } from 'lucide-react';

export const UserCheckInForm: React.FC = () => {
  const [formData, setFormData] = useState({
    userName: '',
    durationMinutes: 60,
    colleagues: '',
    notes: '',
    checkInTime: new Date().toISOString().slice(0, 16), // Format for datetime-local
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-fill username from logged-in user
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setFormData(prev => ({ ...prev, userName: user.name }));
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        // Compress purely for local storage limits in this demo
        const compressed = await compressImage(base64);
        setImagePreview(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const record: CheckInRecord = {
      id: crypto.randomUUID(),
      userName: formData.userName,
      timestamp: new Date(formData.checkInTime).toISOString(),
      durationMinutes: Number(formData.durationMinutes),
      colleagues: formData.colleagues,
      imageUrl: imagePreview || undefined,
      notes: formData.notes,
    };

    // Simulate network delay for UX
    setTimeout(() => {
      saveRecord(record);
      setIsSubmitting(false);
      setSuccess(true);
      
      const user = getCurrentUser();

      // Reset after 2 seconds
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          userName: user ? user.name : '', // Keep user name filled
          durationMinutes: 60,
          colleagues: '',
          notes: '',
          checkInTime: new Date().toISOString().slice(0, 16),
        });
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 2000);
    }, 800);
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-8 text-white">
          <h2 className="text-3xl font-bold">每日打卡</h2>
          <p className="text-indigo-100 mt-2 opacity-90">记录您的活动和贡献。</p>
        </div>

        <div className="p-6 md:p-8">
          {success ? (
            <div className="flex flex-col items-center justify-center h-64 animate-in fade-in duration-500">
              <CheckCircle className="w-20 h-20 text-green-500 mb-4" />
              <h3 className="text-2xl font-bold text-slate-800">打卡成功！</h3>
              <p className="text-slate-500">今天辛苦了。</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* User Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">打卡人</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    name="userName"
                    required
                    value={formData.userName}
                    onChange={handleInputChange}
                    className="pl-10 w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="请输入您的姓名"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date Time */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">打卡时间</label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      name="checkInTime"
                      required
                      value={formData.checkInTime}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-600"
                    />
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">时长 (分钟)</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type="number"
                      name="durationMinutes"
                      min="1"
                      required
                      value={formData.durationMinutes}
                      onChange={handleInputChange}
                      className="pl-10 w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Colleagues */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">一起打卡的人 (必填)</label>
                <div className="relative">
                  <Users className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    name="colleagues"
                    required
                    value={formData.colleagues}
                    onChange={handleInputChange}
                    className="pl-10 w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="例如：张三, 李四"
                  />
                </div>
              </div>

              {/* Screenshot Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">凭证 / 截图</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    imagePreview ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1 text-center">
                    {imagePreview ? (
                      <div className="relative h-48 w-full object-contain">
                         <img src={imagePreview} alt="Preview" className="h-full mx-auto rounded-md shadow-sm" />
                         <p className="text-xs text-indigo-600 mt-2">点击更换图片</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="mx-auto h-12 w-12 text-slate-400" />
                        <div className="flex text-sm text-slate-600 justify-center">
                          <span className="relative rounded-md font-medium text-indigo-600 hover:text-indigo-500">
                            上传文件
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">支持 PNG, JPG, GIF (最大 5MB)</p>
                      </>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all ${
                  isSubmitting ? 'opacity-70 cursor-wait' : ''
                }`}
              >
                {isSubmitting ? '提交中...' : '提交打卡'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
