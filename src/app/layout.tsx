// src/app/layout.tsx
import type { Metadata } from "next";
import { DM_Sans, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from '@/providers/sidebar-provider'; // Import the provider
import HydrationProvider from "@/providers/HydrationProvider";

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

// Load DM Sans with the weights we actually use
const dmSans = DM_Sans({
	subsets: ['latin'],
	weight: ['500', '600'],
	variable: '--font-dm-sans',
	display: 'swap', // prevents invisible text during font loading
});

export const metadata: Metadata = {
	title: 'ProTrack-Management – Executive Dashboard',
	description: 'Organization-wide overview and team performance metrics',
	// You can expand this later: icons, open graph, twitter cards, etc.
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
				<HydrationProvider>
					<SidebarProvider>{children}</SidebarProvider>
				</HydrationProvider>
			</body>
		</html>
	);
}