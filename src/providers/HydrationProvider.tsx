'use client';

import { useEffect, useState } from 'react';

export default function HydrationProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	// Return the same structure but with suppressHydrationWarning
	return (
		<div suppressHydrationWarning={true}>
			{children}
		</div>
	);
}