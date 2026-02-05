// src/app/page.tsx - UPDATED WITH PROVIDER AND REDIRECT
"use client";

import { useState, useEffect } from "react";
import { SidebarProvider } from "@/providers/sidebar-provider";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/dashboard/header/Header";
import Dashboard from "@/components/dashboard/Dashboard"; 
import { useSidebar } from "@/providers/sidebar-provider";
import LeadsStatus from "@/components/teamleads/LeadsStatus"; 
'use client';

import { useState, useEffect } from 'react';
import { SidebarProvider } from '@/providers/sidebar-provider';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/dashboard/header/Header';
import Dashboard from '@/components/dashboard/Dashboard'; // Commented out since we're using LeadsStatus
import { useSidebar } from '@/providers/sidebar-provider';
import LeadsStatus from '@/components/teamleads/LeadsStatus'; // Import LeadsStatus from src/components/
import { redirect } from 'next/navigation';

function DashboardContent() {
  const { collapsed } = useSidebar();
  const [isPopulated, setIsPopulated] = useState(false);

  const EXPANDED_WIDTH = 272;
  const COLLAPSED_WIDTH = 88;

  const handlePopulate = () => {
    setIsPopulated(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      <div
        className="flex-1 transition-all duration-300 ease-in-out"
        style={{
          marginLeft: collapsed
            ? `${COLLAPSED_WIDTH}px`
            : `${EXPANDED_WIDTH}px`,
        }}
      >
        <Header />
        <div className="min-h-[calc(100vh-72px)]">
          <LeadsStatus /> 
          
          <Dashboard
            variant={isPopulated ? "populated" : "empty"}
            onPopulate={handlePopulate}
          />
        </div>
      </div>
    </div>
  );
	const { collapsed } = useSidebar();

	const EXPANDED_WIDTH = 272;
	const COLLAPSED_WIDTH = 88;

	return (
		<div className='min-h-screen bg-gray-50 flex'>
			{/* Sidebar */}
			<Sidebar />

			{/* Main Content Area */}
			<div
				className='flex-1 transition-all duration-300 ease-in-out'
				style={{
					marginLeft: collapsed
						? `${COLLAPSED_WIDTH}px`
						: `${EXPANDED_WIDTH}px`,
				}}
			>
				{/* Header */}
				<Header />

				{/* Dashboard Content - Now using LeadsStatus */}
				<div className='min-h-[calc(100vh-72px)]'>
					<LeadsStatus /> {/* Added LeadsStatus here */}
					{/* If you want to keep Dashboard, uncomment below and add it alongside */}
					{/* <Dashboard /> */}
				</div>
			</div>
		</div>
	);
}

export default function HomePage() {
	// Add redirect logic here
	useEffect(() => {
		redirect('/dashboard'); // Redirects to the main dashboard page
	}, []);

	// Optional: Show a loading state while redirecting
	return (
		<SidebarProvider>
			<div className='min-h-screen flex items-center justify-center'>
				<p>Redirecting to dashboard...</p>
			</div>
		</SidebarProvider>
	);
}
