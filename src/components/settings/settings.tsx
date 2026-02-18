"use client";
import { useState, useEffect, useRef } from 'react'; // Added useRef
import { User, Lock, Bell, CheckCircle, Camera, Settings } from 'lucide-react';
import ProfileForm from './ProfileForm';
import PasswordForm from './PasswordForm';
import NotificationForm from './NotificationForm';

export default function SettingsComponent() {
  const [tab, setTab] = useState('profile');
  const [toast, setToast] = useState({ show: false, msg: '' });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState("/Avatar (3).svg");

  const triggerToast = (msg: string) => setToast({ show: true, msg });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
        triggerToast("Profile picture uploaded!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraButtonClick = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ ...toast, show: false }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const menu = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleImageUpload}
      />

      <div className="flex items-center gap-4">
        <div className="p-4 bg-blue-100 text-blue-600 rounded-3xl shadow-sm shadow-blue-50">
          <Settings size={32} />
        </div>
        <div>
          <h1 className='text-3xl font-black text-gray-900'>Settings</h1>
          <p className='text-gray-400 font-medium'>Update your profile</p>
        </div>
      </div>

      {toast.show && (
        <div className="fixed top-8 right-8 z-100 flex items-center gap-3 bg-white text-black px-5 py-3 rounded-2xl shadow-2xl border border-white/10 animate-in fade-in slide-in-from-right-5 duration-300">
          <div className="bg-green-500 p-1 rounded-full"><CheckCircle size={16} className="text-white" /></div>
          <p className="text-sm font-medium">{toast.msg}</p>
        </div>
      )}

      <div className="py-4 flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-72 space-y-8">
          <div className="flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-50 shadow-md">
                <img 
                  src={avatar} 
                  alt="User Avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <button 
                onClick={handleCameraButtonClick}
                className="absolute bottom-0 right-0 p-2.5 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 cursor-pointer"
              >
                <Camera size={14} />
              </button>
            </div>
            <div className="mt-4">
              <h2 className="text-lg font-bold text-gray-900 leading-tight">Emmanuel Ojo</h2>
              <p className="text-sm font-semibold text-blue-600">CEO</p>
            </div>
          </div>

          <nav className="space-y-1">
            {menu.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  tab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm min-h-125">
          <div className="mb-8">
             <h1 className="text-2xl font-black text-gray-900 capitalize">{tab} Settings</h1>
             <div className="h-1.5 w-10 bg-blue-600 rounded-full mt-2" />
          </div>
          
          {tab === 'profile' && <ProfileForm onSave={() => triggerToast("Profile updated!")} />}
          {tab === 'security' && <PasswordForm onSave={() => triggerToast("Password changed!")} />}
          {tab === 'notifications' && <NotificationForm onSave={(m) => triggerToast(m)} />}
        </main>
      </div>
    </div>
  );
}