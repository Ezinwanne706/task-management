/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
'use client';
import { useState, useRef, useEffect } from 'react';
import { User, Lock, Bell, Camera, Settings, Loader2 } from 'lucide-react';
import ProfileForm from '@/components/settings/ProfileForm';
import PasswordForm from '@/components/settings/PasswordForm';
import NotificationForm from '@/components/settings/NotificationForm';
import { useToast } from '@/components/ui/toast';
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';

export default function SettingsComponent() {
	const { showToast } = useToast();
	const [tab, setTab] = useState('profile');
	const [userName, setUserName] = useState('User');
	const [userRole, setUserRole] = useState('');
	const [avatar, setAvatar] = useState('/Avatar (2).svg');
	const [loading, setLoading] = useState(true);

	const fileInputRef = useRef<HTMLInputElement>(null);

	// Load user data from token
	useEffect(() => {
		const token = Cookies.get('accessToken');
		if (token) {
			try {
				const decoded: any = jwt.decode(token);
				const name =
					decoded?.userName || decoded?.userEmail?.split('@')[0] || 'User';
				setUserName(name);
				setUserRole(decoded?.userType || 'User');
			} catch (error) {
				console.error('Failed to decode token:', error);
			}
		}
		setLoading(false);
	}, []);

	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onloadend = () => {
				setAvatar(reader.result as string);
				showToast('Profile picture uploaded successfully!', 'success');
			};
			reader.readAsDataURL(file);
		}
	};

	const handleCameraButtonClick = () => {
		fileInputRef.current?.click();
	};

	const menu = [
		{ id: 'profile', label: 'Profile', icon: User },
		{ id: 'security', label: 'Security', icon: Lock },
		{ id: 'notifications', label: 'Notifications', icon: Bell },
	];

	if (loading) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<Loader2
					className='animate-spin text-blue-600'
					size={40}
				/>
			</div>
		);
	}

	return (
		<div className='max-w-6xl mx-auto px-4 py-8 relative'>
			<input
				type='file'
				ref={fileInputRef}
				className='hidden'
				accept='image/*'
				onChange={handleImageUpload}
			/>

			<div className='flex items-center gap-4'>
				<div className='p-4 bg-blue-100 text-blue-600 rounded-3xl shadow-sm shadow-blue-50'>
					<Settings size={32} />
				</div>
				<div>
					<h1 className='text-3xl font-black text-gray-900'>Settings</h1>
					<p className='text-gray-400 font-medium'>
						Update your profile and preferences
					</p>
				</div>
			</div>

			<div className='py-4 flex flex-col md:flex-row gap-12'>
				<aside className='w-full md:w-72 space-y-8'>
					<div className='flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-gray-100 shadow-sm'>
						<div className='relative group'>
							<div className='w-24 h-24 rounded-full overflow-hidden border-4 border-blue-50 shadow-md'>
								<img
									src={avatar}
									alt='User Avatar'
									className='w-full h-full object-cover'
								/>
							</div>
							<button
								onClick={handleCameraButtonClick}
								className='absolute bottom-0 right-0 p-2.5 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 cursor-pointer'
							>
								<Camera size={14} />
							</button>
						</div>
						<div className='mt-4'>
							<h2 className='text-lg font-bold text-gray-900 leading-tight'>
								{userName}
							</h2>
							<p className='text-sm font-semibold text-blue-600'>{userRole}</p>
						</div>
					</div>

					<nav className='space-y-1'>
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

				<main className='flex-1 bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm min-h-125'>
					<div className='mb-8'>
						<h1 className='text-2xl font-black text-gray-900 capitalize'>
							{tab} Settings
						</h1>
						<div className='h-1.5 w-10 bg-blue-600 rounded-full mt-2' />
					</div>

					{tab === 'profile' && (
						<ProfileForm
							onSave={() =>
								showToast('Profile updated successfully!', 'success')
							}
						/>
					)}
					{tab === 'security' && (
						<PasswordForm
							onSave={() =>
								showToast('Password changed successfully!', 'success')
							}
						/>
					)}
					{tab === 'notifications' && (
						<NotificationForm onSave={(msg) => showToast(msg, 'info')} />
					)}
				</main>
			</div>
		</div>
	);
}
