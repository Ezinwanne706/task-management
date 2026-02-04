'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/dashboard/Dashboard';

export default function DashboardPage() {
	const [isPopulated, setIsPopulated] = useState(false);

	useEffect(() => {
		console.log('🏠 DashboardPage: State updated');
		console.log('📊 isPopulated:', isPopulated);
	}, [isPopulated]);

	const handlePopulate = () => {
		console.log('🎯 DashboardPage: handlePopulate called!');
		console.log('📈 Changing state from empty to populated...');
		setIsPopulated(true);
		console.log('✅ State updated! isPopulated is now:', true);
	};

	console.log('📝 DashboardPage rendering, isPopulated:', isPopulated);

	return (
		<div>
			<Dashboard
				variant={isPopulated ? 'populated' : 'empty'}
				onPopulate={handlePopulate}
			/>
		</div>
	);
}