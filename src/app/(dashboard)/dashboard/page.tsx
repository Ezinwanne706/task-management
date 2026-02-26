'use client';

import Dashboard from '@/components/dashboard/Dashboard';
import { useEffect } from 'react';

export default function DashboardPage() {
	useEffect(() => {
        const isNewUser = localStorage.getItem('protrack_new_user');
        const hasSeenWelcome = localStorage.getItem('protrack_welcome_played');

        if (isNewUser === 'true' && !hasSeenWelcome) {
            
            window.dispatchEvent(new CustomEvent('show-welcome-invitation'));
            console.log('📢 DashboardPage: New user detected, signal sent to VideoPortal');
        }
	})
	return (
		<div className="min-h-screen bg-gray-600">
      <Dashboard />
    </div>
	);
}
