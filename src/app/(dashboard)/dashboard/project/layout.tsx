"use client";

import { ProjectProvider } from '@/context/ProjectContext';

export default function ProjectContextLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProjectProvider>
            {children}
        </ProjectProvider>
    );
}