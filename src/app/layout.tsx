// src/app/layout.tsx
<<<<<<< HEAD
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { SidebarProvider } from '@/providers/sidebar-provider';
// import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css'; // Import the provider
=======
import type { Metadata } from "next";
import { DM_Sans, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from '@/providers/sidebar-provider'; // Import the provider
>>>>>>> origin/staging

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

<<<<<<< HEAD
const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
});

=======
>>>>>>> origin/staging
// Load DM Sans with the weights we actually use
const dmSans = DM_Sans({
	subsets: ['latin'],
	weight: ['500', '600'],
	variable: '--font-dm-sans',
	display: 'swap', // prevents invisible text during font loading
});

export const metadata: Metadata = {
	title: 'ProTask Management – Executive Dashboard',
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
				<SidebarProvider>{children}</SidebarProvider>
			</body>
		</html>
	);
}
