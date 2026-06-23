/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useEffect } from 'react';
import { Save, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { editUser } from '@/actions/users/editUser';

interface ProfileFormProps {
	onSave: () => void;
}

export default function ProfileForm({ onSave }: ProfileFormProps) {
	const { showToast } = useToast();

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [success, setSuccess] = useState(false);

	const [formData, setFormData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
	});

	const [originalData, setOriginalData] = useState({
		firstName: '',
		lastName: '',
		phone: '',
	});

	// Load user data from localStorage
	useEffect(() => {
		const loadProfile = () => {
			try {
				// Get userId from localStorage
				const storedUserId = localStorage.getItem('userId');
				console.log('📦 Retrieved userId from localStorage:', storedUserId);
				if (storedUserId) {
					setUserId(storedUserId);
				}

				const userDataStr = localStorage.getItem('userData');

				if (userDataStr) {
					const userData = JSON.parse(userDataStr);
					console.log('📦 ProfileForm - Loading userData:', userData);

					let firstName = localStorage.getItem('userFirstName');
					let lastName = localStorage.getItem('userLastName');
					let phone = localStorage.getItem('userPhone');
					const email = localStorage.getItem('userEmail');

					if (!firstName && userData.firstName) firstName = userData.firstName;
					if (!lastName && userData.lastName) lastName = userData.lastName;
					if (!phone && userData.phone) phone = userData.phone;
					if (!phone && userData.phoneNumber) phone = userData.phoneNumber;

					if ((!firstName || !lastName) && userData.fullName) {
						const nameParts = userData.fullName.split(' ').filter(Boolean);
						firstName = firstName || nameParts[0] || '';
						lastName = lastName || nameParts.slice(1).join(' ') || '';
					}

					if (!firstName && !lastName && userData.email) {
						const emailName = userData.email.split('@')[0];
						const nameParts = emailName.replace(/[._-]/g, ' ').split(' ');
						firstName = nameParts[0] || '';
						lastName = nameParts.slice(1).join(' ') || '';
					}

					const finalPhone = phone || '08000000000';

					setFormData({
						firstName: firstName || '',
						lastName: lastName || '',
						email: email || userData.email || '',
						phone: finalPhone,
					});

					setOriginalData({
						firstName: firstName || '',
						lastName: lastName || '',
						phone: finalPhone,
					});

					if (firstName) localStorage.setItem('userFirstName', firstName);
					if (lastName) localStorage.setItem('userLastName', lastName);
					if (finalPhone) localStorage.setItem('userPhone', finalPhone);
					if (userData.email) localStorage.setItem('userEmail', userData.email);
				} else {
					console.warn('No userData found in localStorage');
				}
			} catch (err) {
				console.error('Failed to load profile:', err);
			}
		};

		loadProfile();
	}, []);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
		if (success) setSuccess(false);
		if (error) setError('');
	};

	const hasChanges = () => {
		return (
			formData.firstName !== originalData.firstName ||
			formData.lastName !== originalData.lastName
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setSuccess(false);

		if (!formData.firstName.trim()) {
			setError('First name is required');
			return;
		}

		if (!formData.lastName.trim()) {
			setError('Last name is required');
			return;
		}

		if (!hasChanges()) {
			setError('No changes to save');
			return;
		}

		// Get userId directly from localStorage at submission time
		const currentUserId = localStorage.getItem('userId');
		if (!currentUserId) {
			setError('User ID not found. Please logout and login again.');
			return;
		}

		setLoading(true);

		try {
			console.log('📤 Submitting profile update with userId:', currentUserId);
			console.log('📤 Data:', {
				firstName: formData.firstName.trim(),
				lastName: formData.lastName.trim(),
				phone: formData.phone,
			});

			const result = await editUser({
				userId: currentUserId,
				firstName: formData.firstName.trim(),
				lastName: formData.lastName.trim(),
				phone: formData.phone,
			});

			console.log('Edit user result:', result);

			if (!result.status) {
				throw new Error(result.message || 'Failed to update profile');
			}

			// Update localStorage with new values
			const fullName = `${formData.firstName} ${formData.lastName}`.trim();

			const userDataStr = localStorage.getItem('userData');
			if (userDataStr) {
				const userData = JSON.parse(userDataStr);
				userData.fullName = fullName;
				userData.firstName = formData.firstName;
				userData.lastName = formData.lastName;
				localStorage.setItem('userData', JSON.stringify(userData));
			}

			localStorage.setItem('userFirstName', formData.firstName);
			localStorage.setItem('userLastName', formData.lastName);
			localStorage.setItem('userName', fullName);

			setOriginalData({
				firstName: formData.firstName,
				lastName: formData.lastName,
				phone: formData.phone,
			});

			window.dispatchEvent(
				new CustomEvent('profile-updated', {
					detail: {
						fullName: fullName,
						firstName: formData.firstName,
						lastName: formData.lastName,
					},
				}),
			);

			window.dispatchEvent(new CustomEvent('user-login'));

			setSuccess(true);
			showToast('Profile updated successfully!', 'success');

			setTimeout(() => {
				onSave();
			}, 1500);
		} catch (err: any) {
			console.error('Submit error:', err);
			const errorMsg = err.message || 'Failed to update profile';
			setError(errorMsg);
			showToast(errorMsg, 'error');
		} finally {
			setLoading(false);
		}
	};

	if (success) {
		return (
			<div className='flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500'>
				<div className='w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4'>
					<CheckCircle2
						className='text-green-600'
						size={32}
					/>
				</div>
				<h3 className='text-lg font-bold text-gray-900 mb-1'>
					Profile Updated!
				</h3>
				<p className='text-sm text-gray-500'>
					Your profile has been updated successfully.
				</p>
			</div>
		);
	}

	return (
		<form
			onSubmit={handleSubmit}
			className='space-y-6 animate-in fade-in duration-500'
		>
			{error && (
				<div className='p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
					<AlertCircle
						size={16}
						className='mt-0.5 shrink-0'
					/>
					<span>{error}</span>
				</div>
			)}

			<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
				<div className='space-y-2'>
					<label className='text-sm font-medium text-gray-700'>
						First Name
					</label>
					<input
						type='text'
						name='firstName'
						value={formData.firstName}
						onChange={handleChange}
						placeholder='e.g. Onyekachi'
						className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all'
						disabled={loading}
					/>
				</div>

				<div className='space-y-2'>
					<label className='text-sm font-medium text-gray-700'>Last Name</label>
					<input
						type='text'
						name='lastName'
						value={formData.lastName}
						onChange={handleChange}
						placeholder='e.g. Ngwobia'
						className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all'
						disabled={loading}
					/>
				</div>
			</div>

			<div className='space-y-2'>
				<label className='text-sm font-medium text-gray-700'>
					Email Address
				</label>
				<input
					type='email'
					name='email'
					value={formData.email}
					onChange={handleChange}
					className='w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50'
					disabled={true}
				/>
				<p className='text-xs text-gray-400'>Email cannot be changed</p>
			</div>

			<button
				type='submit'
				disabled={loading || !hasChanges()}
				className='bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md'
			>
				{loading ? (
					<Loader2
						className='animate-spin'
						size={18}
					/>
				) : (
					<Save size={18} />
				)}
				Save Profile
			</button>

			{!hasChanges() && !loading && formData.firstName && (
				<p className='text-xs text-gray-400 text-center'>No changes to save</p>
			)}
		</form>
	);
}
function setUserId(_storedUserId: string) {
  throw new Error('Function not implemented.');
}

