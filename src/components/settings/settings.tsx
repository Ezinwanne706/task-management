'use client';
import { useState, useRef, useEffect } from 'react';
import { User, Lock, Bell, Camera, Settings, Loader2 } from 'lucide-react';
import ProfileForm from '@/components/settings/ProfileForm';
import PasswordForm from '@/components/settings/PasswordForm';
// import NotificationForm from '@/components/settings/NotificationForm';
import { useToast } from '@/components/ui/toast';
import Cookies from 'js-cookie';
import Image from 'next/image';

export default function SettingsComponent() {
	const { showToast } = useToast();
	const [tab, setTab] = useState('profile');
	const [userName, setUserName] = useState('User');
	const [userRole, setUserRole] = useState('Organization');
	const [userPhone, setUserPhone] = useState('');
	const [userEmail, setUserEmail] = useState('');
	const [avatar, setAvatar] = useState('/Avatar (2).svg');
	const [loading, setLoading] = useState(true);

	const fileInputRef = useRef<HTMLInputElement>(null);

	// Load user data from localStorage
	useEffect(() => {
		const loadUserData = () => {
			setLoading(true);

			try {
				// Get user data from localStorage (saved during login)
				const userDataStr = localStorage.getItem('userData');

				if (userDataStr) {
					const userData = JSON.parse(userDataStr);
					console.log('📦 SettingsComponent - Loading userData:', userData);

					// Extract phone number - safely access userData
					const phone = userData?.phoneNumber || userData?.phone || '';
					if (phone) {
						setUserPhone(phone);
						localStorage.setItem('userPhone', phone);
					}

					// Extract email
					const email = userData?.email || '';
					if (email) {
						setUserEmail(email);
						localStorage.setItem('userEmail', email);
					}

					// Extract name
					if (userData?.fullName && userData.fullName !== 'User') {
						setUserName(userData.fullName);
					} else if (userData?.firstName && userData?.lastName) {
						const fullName =
							`${userData.firstName} ${userData.lastName}`.trim();
						setUserName(fullName);
					} else if (userData?.email) {
						const emailName = userData.email
							.split('@')[0]
							.replace(/[._-]/g, ' ')
							.replace(/\b\w/g, (char: string) => char.toUpperCase());
						setUserName(emailName);
					}

					// Extract role
					if (userData?.role) {
						setUserRole(userData.role);
					} else if (userData?.userRole) {
						setUserRole(userData.userRole);
					}

					// Store individual fields for other components
					if (userData?.fullName) {
						const nameParts = userData.fullName.split(' ').filter(Boolean);
						if (nameParts.length >= 1) {
							localStorage.setItem('userFirstName', nameParts[0]);
						}
						if (nameParts.length >= 2) {
							localStorage.setItem(
								'userLastName',
								nameParts.slice(1).join(' '),
							);
						}
						localStorage.setItem('userName', userData.fullName);
					} else if (userData?.firstName) {
						localStorage.setItem('userFirstName', userData.firstName);
						if (userData?.lastName) {
							localStorage.setItem('userLastName', userData.lastName);
						}
					}
				} else {
					console.warn('No userData found in localStorage');

					// Fallback: try to get individual fields
					const savedPhone = localStorage.getItem('userPhone');
					if (savedPhone) setUserPhone(savedPhone);

					const savedEmail = localStorage.getItem('userEmail');
					if (savedEmail) setUserEmail(savedEmail);

					const savedFirstName = localStorage.getItem('userFirstName');
					const savedLastName = localStorage.getItem('userLastName');
					if (savedFirstName || savedLastName) {
						setUserName(
							`${savedFirstName || ''} ${savedLastName || ''}`.trim(),
						);
					}
				}

				// Try to load saved avatar
				const savedAvatar = localStorage.getItem('userAvatar');
				if (savedAvatar) {
					setAvatar(savedAvatar);
				}
			} catch (error) {
				console.error('Error loading user data in SettingsComponent:', error);
			} finally {
				setLoading(false);
			}
		};

		loadUserData();

		// Listen for login events to refresh user data
		const handleUserLogin = () => {
			console.log('🔄 User login event received, refreshing data...');
			loadUserData();
		};

		// Listen for profile updates
		const handleProfileUpdate = (event: CustomEvent) => {
			console.log('🔄 Profile update event received:', event.detail);
			if (event.detail?.fullName) {
				setUserName(event.detail.fullName);
			}
			if (event.detail?.phone) {
				setUserPhone(event.detail.phone);
			}
			loadUserData(); // Reload all data
		};

		window.addEventListener('user-login', handleUserLogin);
		window.addEventListener(
			'profile-updated',
			handleProfileUpdate as EventListener,
		);

		return () => {
			window.removeEventListener('user-login', handleUserLogin);
			window.removeEventListener(
				'profile-updated',
				handleProfileUpdate as EventListener,
			);
		};
	}, []);

	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onloadend = () => {
				const avatarUrl = reader.result as string;
				setAvatar(avatarUrl);
				localStorage.setItem('userAvatar', avatarUrl);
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
    // { id: 'notifications', label: 'Notifications', icon: Bell },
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
								<Image
									src={avatar}
									alt={userName}
									width={96}
									height={96}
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
							{userPhone && (
								<p className='text-xs text-gray-400 mt-1'>{userPhone}</p>
							)}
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
							onSave={() => {
								showToast('Profile updated successfully!', 'success');
								// Refresh user data after profile update
								const userDataStr = localStorage.getItem('userData');
								if (userDataStr) {
									const userData = JSON.parse(userDataStr);
									if (userData.fullName) setUserName(userData.fullName);
									if (userData.role) setUserRole(userData.role);
									const phone = userData?.phoneNumber || userData?.phone || '';
									if (phone) setUserPhone(phone);
								}
							}}
						/>
					)}
					{tab === 'security' && (
						<PasswordForm
							onSave={() =>
								showToast('Password changed successfully!', 'success')
							}
						/>
					)}
					{/* {tab === 'notifications' && (
						<NotificationForm onSave={(msg) => showToast(msg, 'info')} />
					)} */}
				</main>
			</div>
		</div>
	);
}
