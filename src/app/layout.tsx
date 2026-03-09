// src/app/layout.tsx
import type { Metadata } from 'next';
import { DM_Sans, Geist, Geist_Mono } from 'next/font/google';
import { NextStepProvider, NextStep } from 'nextstepjs';
import './globals.css';
import { SidebarProvider } from '@/providers/sidebar-provider';
import HydrationProvider from '@/providers/HydrationProvider';
import { ProjectProvider } from '@/context/ProjectContext';
import { UserProvider } from '@/context/UserContext';
import steps from '@/components/tutorial/Tour';



const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

const dmSans = DM_Sans({
	subsets: ['latin'],
	weight: ['500', '600'],
	variable: '--font-dm-sans',
	display: 'swap',
});

export const metadata: Metadata = {
	title: 'ProTrack-Management – Executive Dashboard',
	description: 'Organization-wide overview and team performance metrics',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang='en'
			suppressHydrationWarning
		>
			<body
				className={`
          ${dmSans.variable}
          font-sans
          antialiased
          bg-gray-50
          min-h-screen
          text-gray-900
        `}
			>
				
		
			<UserProvider> 
			<ProjectProvider>
				<SidebarProvider> 
				<NextStepProvider> 
					<HydrationProvider>
					{/* Move NextStep here so it can see the rendered sidebar and children */}
					<NextStep steps={steps}>
						{children}
					</NextStep>
					</HydrationProvider>
				</NextStepProvider>
				</SidebarProvider>
			</ProjectProvider>
			</UserProvider>
				
			</body>
		</html>
	);
}
