'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, UserPlus, X, Loader2, Check } from 'lucide-react';
import { Member } from '../types';
import { getMembersByEmails, mockLeads } from './memberHelpers';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { addMember } from '@/actions/projects/addMember';
import toast from 'react-hot-toast';
import { useProjects } from '@/context/ProjectContext';

interface MembersSectionProps {
    projectId: string;
    teamLeads?: string[]; 
    maxDisplay?: number;
}

export default function MembersSection({
    projectId,
    teamLeads = [],
    maxDisplay = 4,
}: MembersSectionProps) {
    const { projects, refreshProjects } = useProjects();
    const [showAll, setShowAll] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Get the most up-to-date project data from Context
    const currentProject = projects.find(p => p.id === projectId);
    
    // Use the context data if available, otherwise fall back to props
    const activeEmails = currentProject?.teamLeads || teamLeads;

    const allMembers: Member[] = activeEmails.length > 0 
        ? getMembersByEmails(activeEmails) 
        : [];

    const displayedMembers = showAll ? allMembers : allMembers.slice(0, maxDisplay);
    const remainingCount = allMembers.length - maxDisplay;

    const handleAddMember = async () => {
        const input = userInput.trim();
        if (!input) return;

        setIsLoading(true);

        // Find user in mock data
        const matchedUser = mockLeads.find(
            user => user.name.toLowerCase() === input.toLowerCase() || 
                    user.email.toLowerCase() === input.toLowerCase()
        );
        
        const identifierToSend = matchedUser ? matchedUser.email : input;

        try {
            const response = await addMember(projectId, {
                userIds: [identifierToSend]
            });

            if (response.status || response.success) {
                toast.success(`Added ${matchedUser?.name || identifierToSend} successfully`);
                setUserInput('');
                setIsAdding(false);
                
                // CRITICAL: This re-fetches the project list so the new member appears
                await refreshProjects(); 
            } else {
                toast.error(response.message || "Failed to add member");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div id='project-members' className='py-6'>
            <div className='flex items-center justify-between mb-6'>
                <div className='flex items-center gap-2'>
                    <h3 className='text-xl font-bold text-gray-900'>Members</h3>
                    <span className='text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full'>
                        {allMembers.length}
                    </span>
                </div>
                
                <button 
                    onClick={() => setIsAdding(!isAdding)}
                    className={`p-1.5 rounded-lg border transition-all active:scale-95 ${
                        isAdding ? 'bg-red-50 border-red-100 text-red-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                >
                    {isAdding ? <X size={18} /> : <Plus size={18} />}
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-3 bg-blue-50/40 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                    <div className="flex gap-2">
                        <input 
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddMember()}
                            placeholder="Name or Email"
                            disabled={isLoading}
                            className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <button 
                            onClick={handleAddMember}
                            disabled={isLoading}
                            className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                        </button>
                    </div>
                </div>
            )}

            <div className='space-y-5'>
                {allMembers.length > 0 ? (
                    displayedMembers.map((member, index) => (
                        <div key={member.email || index} className='flex items-center gap-3 group animate-in fade-in'>
                            <div className='relative shrink-0'>
                                <img
                                    src={member.avatar || '/Profile.svg'}
                                    alt={member.name}
                                    className='h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm'
                                />
                            </div>
                            <div className='flex-1 min-w-0'>
                                <p className='text-sm font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors'>
                                    {member.name}
                                </p>
                                <p className='text-[11px] text-gray-500 truncate uppercase tracking-wider font-medium'>
                                    {member.role}
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="py-8 px-4 border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-center">
                         <p className="text-sm text-gray-400 font-bold">No members yet</p>
                    </div>
                )}
            </div>

            {allMembers.length > maxDisplay && (
                <div className='mt-6 pt-4 border-t border-gray-50'>
                    <HydrationSafeButton
                        onClick={() => setShowAll(!showAll)}
                        className='flex items-center gap-2 group w-full justify-center py-2 hover:bg-gray-50 rounded-xl'
                    >
                        <span className='text-[10px] font-black text-gray-400 group-hover:text-blue-600 flex items-center gap-1 uppercase tracking-widest'>
                            {showAll ? 'Show Less' : `+${remainingCount} More Members`} 
                            {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </span>
                    </HydrationSafeButton>
                </div>
            )}
        </div>
    );
}