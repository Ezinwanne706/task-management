"use client";
import { useState } from 'react';
import { Bell } from 'lucide-react';

interface NotificationFormProps {
  onSave: (msg: string) => void;
}

export default function NotificationForm({ onSave }: NotificationFormProps) {
  const [prefs, setPrefs] = useState({
    emails: true,
    tasks: true,
    project: false,
  });

  const notificationOptions = [
    {
      id: 'emails',
      title: 'Email Notifications',
      description: 'Receive a daily summary of your team’s activity and progress.',
    },
    {
      id: 'tasks',
      title: 'Tasks Notification',
      description: 'Get notified immediately when a task is close to its deadline.',
    },
    {
      id: 'project',
      title: 'Project Notification',
      description: 'Receive alerts when any change is made to a project.',
    },
  ];

  const handleToggle = (key: string) => {
    const typedKey = key as keyof typeof prefs;
    const newVal = !prefs[typedKey];
    
    setPrefs((prev) => ({ ...prev, [typedKey]: newVal }));
    
    const option = notificationOptions.find(opt => opt.id === key);
    onSave(`${option?.title} ${newVal ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 text-blue-600 mb-6">
        <Bell size={20} />
        <h3 className="font-bold text-gray-900 tracking-tight">Notification Channels</h3>
      </div>
      
      <div className="space-y-4">
        {notificationOptions.map((option) => {
          const isActive = prefs[option.id as keyof typeof prefs];
          
          return (
            <div 
              key={option.id} 
              className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-gray-100 transition-all hover:border-blue-200 hover:bg-white hover:shadow-sm group"
            >
              <div className="max-w-[80%]">
                <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {option.title}
                </p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {option.description}
                </p>
              </div>

              <button 
                onClick={() => handleToggle(option.id)}
                className={`w-12 h-6 rounded-full transition-all duration-300 relative focus:outline-none ring-offset-2 focus:ring-2 focus:ring-blue-500 ${
                  isActive ? 'bg-blue-600 shadow-inner' : 'bg-gray-300'
                }`}
              >
                <div 
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 transform ${
                    isActive ? 'translate-x-7' : 'translate-x-1'
                  }`} 
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}