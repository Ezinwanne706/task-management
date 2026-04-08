// 'use client';

// import { useState } from 'react';
// import { ChevronDown, ChevronUp, Plus, UserPlus, X, Loader2, Check } from 'lucide-react';
// import { Member } from '../types';
// import { getMembersByEmails, mockLeads } from './memberHelpers'; // Import mockLeads for lookup
// import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
// import { addMember } from '@/actions/projects/addMember';
// import toast from 'react-hot-toast';
// import { useRouter } from 'next/navigation';

// interface MembersSectionProps {
//     projectId: string;
//     teamLeads?: string[]; 
//     maxDisplay?: number;
// }

// export default function MembersSection({
//     projectId,
//     teamLeads = [],
//     maxDisplay = 4,
// }: MembersSectionProps) {
//     const router = useRouter();
//     const [showAll, setShowAll] = useState(false);
//     const [isAdding, setIsAdding] = useState(false);
//     const [userInput, setUserInput] = useState(''); // Changed name to userInput for clarity
//     const [isLoading, setIsLoading] = useState(false);

//     // Converts the string array ['email@ex.com'] into full Member objects using your helper
//     const allMembers: Member[] = teamLeads.length > 0 
//         ? getMembersByEmails(teamLeads) 
//         : [];

//     const displayedMembers = showAll ? allMembers : allMembers.slice(0, maxDisplay);
//     const remainingCount = allMembers.length - maxDisplay;

//     // --- ADD MEMBER LOGIC WITH MOCK LOOKUP ---
//     const handleAddMember = async () => {
//         const input = userInput.trim();
//         if (!input) {
//             toast.error("Please enter a Name or Email");
//             return;
//         }

//         setIsLoading(true);

//         // 1. LOOKUP: Find user in mockLeads by Name (case insensitive) or Email
//         const matchedUser = mockLeads.find(
//             user => 
//                 user.name.toLowerCase() === input.toLowerCase() || 
//                 user.email.toLowerCase() === input.toLowerCase()
//         );

//         // 2. IDENTIFIER: If found, use their email as the ID. Otherwise, use the raw input.
//         const identifierToSend = matchedUser ? matchedUser.email : input;

//         try {
//             const response = await addMember(projectId, {
//                 userIds: [identifierToSend]
//             });

//             if (response.status) {
//                 // Show the Name in the success toast if we found it
//                 const displayName = matchedUser ? matchedUser.name : identifierToSend;
//                 toast.success(response.message || `Added ${displayName} successfully`);
                
//                 setUserInput('');
//                 setIsAdding(false);
                
//                 // 3. REFRESH: This updates the page data so the new member appears in the list
//                 router.refresh(); 
//             } else {
//                 toast.error(response.message || "User not found in system");
//             }
//         } catch (error: any) {
//             toast.error("An error occurred while adding the member");
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     return (
//         <div id='project-members' className='py-6'>
//             <div className='flex items-center justify-between mb-6'>
//                 <div className='flex items-center gap-2'>
//                     <h3 className='text-xl font-bold text-gray-900'>Members</h3>
//                     <span className='text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full'>
//                         {allMembers.length}
//                     </span>
//                 </div>
                
//                 <button 
//                     onClick={() => setIsAdding(!isAdding)}
//                     className={`p-1.5 rounded-lg border transition-all active:scale-95 ${
//                         isAdding ? 'bg-red-50 border-red-100 text-red-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
//                     }`}
//                 >
//                     {isAdding ? <X size={18} /> : <Plus size={18} />}
//                 </button>
//             </div>

//             {/* INPUT FIELD */}
//             {isAdding && (
//                 <div className="mb-6 p-3 bg-blue-50/40 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
//                     <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 px-1">Invite by Name or Email</p>
//                     <div className="flex gap-2">
//                         <input 
//                             type="text"
//                             value={userInput}
//                             onChange={(e) => setUserInput(e.target.value)}
//                             onKeyDown={(e) => e.key === 'Enter' && handleAddMember()}
//                             placeholder="e.g. Bukola Alawiye"
//                             disabled={isLoading}
//                             className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
//                         />
//                         <button 
//                             onClick={handleAddMember}
//                             disabled={isLoading}
//                             className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
//                         >
//                             {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
//                         </button>
//                     </div>
//                 </div>
//             )}

//             {/* MEMBERS LIST */}
//             <div className='space-y-5'>
//                 {allMembers.length > 0 ? (
//                     displayedMembers.map((member, index) => (
//                         <div key={member.email || index} className='flex items-center gap-3 group'>
//                             <div className='relative shrink-0'>
//                                 <img
//                                     src={member.avatar || '/Profile.svg'}
//                                     alt={member.name}
//                                     className='h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm'
//                                 />
//                                 <div className='absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full'></div>
//                             </div>
//                             <div className='flex-1 min-w-0'>
//                                 <p className='text-sm font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors'>
//                                     {member.name}
//                                 </p>
//                                 <p className='text-[11px] text-gray-500 truncate uppercase tracking-wider font-medium'>
//                                     {member.role}
//                                 </p>
//                             </div>
//                         </div>
//                     ))
//                 ) : (
//                     <div className="py-8 px-4 border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-center">
//                          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mb-3">
//                             <UserPlus size={24} />
//                          </div>
//                          <p className="text-sm text-gray-400 font-bold">No members yet</p>
//                          <p className="text-[10px] text-gray-400">Click the + to add users</p>
//                     </div>
//                 )}
//             </div>

//             {/* SHOW MORE BUTTON */}
//             {allMembers.length > maxDisplay && (
//                 <div className='mt-6 pt-4 border-t border-gray-50'>
//                     <HydrationSafeButton
//                         onClick={() => setShowAll(!showAll)}
//                         className='flex items-center gap-2 group w-full justify-center py-2 hover:bg-gray-50 rounded-xl transition-colors'
//                     >
//                         <span className='text-[10px] font-black text-gray-400 group-hover:text-blue-600 flex items-center gap-1 uppercase tracking-widest'>
//                             {showAll ? 'Show Less' : `+${remainingCount} More Members`} 
//                             {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
//                         </span>
//                     </HydrationSafeButton>
//                 </div>
//             )}
//         </div>
//     );
// }

'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Member } from '../types';
import { getMembersByEmails } from './memberHelpers';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

interface MembersSectionProps {
    projectId?: string; // Add this line to fix the Type Error
    teamLeads?: string[]; // Array of emails
    maxDisplay?: number;
}

export default function MembersSection({
    projectId, // Destructure it here (optional)
    teamLeads = [],
    maxDisplay = 5,
}: MembersSectionProps) {
    const [showAll, setShowAll] = useState(false);

    // Get members from emails using the helper
    const allMembers: Member[] =
        teamLeads.length > 0
            ? getMembersByEmails(teamLeads)
            : [
                    // Default fallback members
                    {
                        name: 'Chinedum Odii',
                        role: 'Lead, IT Innovation',
                        avatar: '/Profile-3.svg',
                        email: 'chinedum.odii@redtechlimited.com',
                        image: '/Profile-3.svg',
                        projects: [],
                    },
                    {
                        name: 'Busola Alao',
                        role: 'Lead, Human Resources',
                        avatar: '/Profile.svg',
                        email: 'busola.alao@redtechlimited.com',
                        image: '/Profile.svg',
                        projects: [],
                    },
                    {
                        name: 'David Akindele',
                        role: 'Lead, Project Management',
                        avatar: '/Profile-3.svg',
                        email: 'david.akindele@redtechlimited.com',
                        image: '/Profile-3.svg',
                        projects: [],
                    },
                ];

    const displayedMembers = showAll
        ? allMembers
        : allMembers.slice(0, maxDisplay);
    const remainingCount = allMembers.length - maxDisplay;

    return (
        <div id='project-members'
            className='py-6'
            suppressHydrationWarning={true}
        >
            <div className='flex items-center justify-between mb-6'>
                <h3
                    className='text-xl font-semibold text-gray-900'
                    suppressHydrationWarning={true}
                >
                    Members
                </h3>
                <span className='text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full'>
                    {allMembers.length}
                </span>
            </div>

            <div
                className='space-y-6'
                suppressHydrationWarning={true}
            >
                {displayedMembers.map((member, index) => (
                    <div
                        key={index}
                        className='flex items-center gap-3'
                        suppressHydrationWarning={true}
                    >
                        <img
                            src={member.avatar}
                            alt={member.name}
                            className='h-10 w-10 rounded-full object-cover border-2 border-gray-100'
                            suppressHydrationWarning={true}
                        />
                        <div
                            className='flex-1 min-w-0'
                            suppressHydrationWarning={true}
                        >
                            <p
                                className='text-sm font-semibold text-gray-900 truncate'
                                suppressHydrationWarning={true}
                            >
                                {member.name}
                            </p>
                            <p
                                className='text-xs text-gray-500 truncate'
                                suppressHydrationWarning={true}
                            >
                                {member.role}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Show "See All" button only if there are more members than maxDisplay */}
            {allMembers.length > maxDisplay && (
                <HydrationSafeButton
                    onClick={() => setShowAll(!showAll)}
                    className='mt-6 flex items-center gap-2 group w-full justify-center'
                >
                    {!showAll ? (
                        <>
                            <span
                                className='h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold border-2 border-white group-hover:bg-blue-100 transition-colors'
                                suppressHydrationWarning={true}
                            >
                                +{remainingCount}
                            </span>
                            <span className='text-sm font-bold text-blue-600 group-hover:underline flex items-center gap-1'>
                                See All Members <ChevronDown size={16} />
                            </span>
                        </>
                    ) : (
                        <>
                            <span className='text-sm font-bold text-blue-600 group-hover:underline flex items-center gap-1'>
                                Show Less <ChevronUp size={16} />
                            </span>
                        </>
                    )}
                </HydrationSafeButton>
            )}
        </div>
    );
}