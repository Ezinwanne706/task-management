'use client';

import { useState, useEffect, useCallback } from 'react';
import { MoreVertical, Loader2, Trash2, Edit2, X, Check, Plus } from 'lucide-react';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import CommentInput from '@/components/project/disbursement-solution/SidebarSections/CommentInput';
import { createComment } from '@/actions/comments/postComments';
import { getComments } from '@/actions/comments/getComments';
import { deleteComment } from '@/actions/comments/deleteComments';
import { editComment } from '@/actions/comments/editComments';
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { useUser } from '@/context/UserContext'; 
import toast from 'react-hot-toast';

interface CommentsSectionProps {
    projectId: string;
    currentUserId: string;
    onViewAll?: () => void;
    hideHeader?: boolean;
}

export default function CommentsSection({ 
    projectId, 
    currentUserId, 
    onViewAll, 
    hideHeader = false 
}: CommentsSectionProps) {
    const { realUser } = useUser(); 
    const [comments, setComments] = useState<any[]>([]);
    const [orgUsers, setOrgUsers] = useState<User[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    const [showInput, setShowInput] = useState(false); 

    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        if (openMenuId) window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, [openMenuId]);

    const loadData = useCallback(async () => {
        if (!projectId) return;
        setIsFetching(true);
        try {
            // 1. Fetch Organization Users and Comments in parallel
            const [usersRes, commentsRes] = await Promise.all([
                getUsersAction({ pageSize: 100 }),
                getComments(projectId)
            ]);

            const userList = usersRes.success ? usersRes.data : [];
            setOrgUsers(userList);

            if (commentsRes.success) {
                const serverData = Array.isArray(commentsRes.data) 
                    ? commentsRes.data 
                    : (commentsRes.data?.comments || []);
                
                // 2. Hydrate names using the organization user list
                const hydratedData = serverData.map((c: any) => {
                    const isMe = c.userId === currentUserId;
                    
                    // Find the user in the organization list
                    const matchedUser = userList.find((u: User) => u.id === c.userId);

                    return {
                        ...c,
                        user: {
                            ...c.user,
                            firstName: matchedUser?.firstName || c.user?.firstName ,
                            lastName: matchedUser?.lastName || c.user?.lastName
                        }
                    };
                });

                const combined = hydratedData.sort((a: any, b: any) => 
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setComments(combined);
            }
        } finally {
            setIsFetching(false);
        }
    }, [projectId, currentUserId, realUser]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleAddComment = async (text: string) => {
        if (!text.trim() || isPosting) return;
        setIsPosting(true);
        try {
            const res = await createComment({ projectId, userId: currentUserId, comment: text });
            if (res.success) {
                toast.success("Comment added");
                setShowInput(false); 
                loadData();
            }
        } finally {
            setIsPosting(false);
        }
    };

    const handleSaveEdit = async (id: string) => {
        if (!editText.trim()) return;
        setEditingId(null);
        const res = await editComment({ id, comment: editText, projectId, userId: currentUserId });
        if (res.success) {
            toast.success("Comment updated");
            loadData();
        }
    };

    const handleDelete = async (id: string) => {
        // if (!confirm("Delete this comment?")) return;
        // setOpenMenuId(null);
        const res = await deleteComment(id);
        if (res.success) {
            toast.success("Comment deleted");
            loadData();
        }
    };

    return (
        <div className={`flex flex-col h-full ${hideHeader ? 'py-0' : 'py-4'}`}>
            {!hideHeader && (
                <div className="flex items-center justify-between mb-6 shrink-0">
                    <div className='flex items-center gap-2'>
                        <h3 className='text-xl font-bold text-[#101828]'>Comments</h3>
                        {isFetching && <Loader2 size={16} className="animate-spin text-gray-400" />}
                    </div>
                    <button 
                        onClick={() => setShowInput(!showInput)}
                        className={`p-1.5 rounded-sm transition-all duration-300 shadow-sm ${
                            showInput ? 'bg-gray-100 text-gray-500 rotate-45' : 'bg-gray-200 text-gray-500'
                        }`}
                    >
                        <Plus size={18} />
                    </button>
                </div>
            )}

            {showInput && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <CommentInput onAddComment={handleAddComment} />
                </div>
            )}

            <div className='space-y-6 mb-4 flex-1 overflow-y-auto custom-scrollbar min-h-0 pt-2'>
                {comments.length > 0 ? (
                    comments.map((comment) => {
                        const firstName = comment.user?.firstName || '';
                        const lastName = comment.user?.lastName || '';
                        const displayName = `${firstName} ${lastName}`.trim() || 'User';

                        return (
                            <div key={comment.id} className='relative flex items-start gap-4'>
                                <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
                                    {displayName !== 'User' ? displayName[0].toUpperCase() : 'U'}
                                </div>
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center justify-between'>
                                        <div className='flex items-center gap-2'>
                                            <p className='text-sm font-semibold text-gray-900 truncate'>{displayName}</p>
                                            <span className='text-[10px] text-gray-400'>
                                                • {new Date(comment.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        
                                        {comment.userId === currentUserId && (
                                            <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                                                <HydrationSafeButton 
                                                    onClick={() => setOpenMenuId(openMenuId === comment.id ? null : comment.id)}
                                                    className='p-1 text-gray-400 hover:bg-gray-100 rounded transition-colors'
                                                >
                                                    <MoreVertical size={14} />
                                                </HydrationSafeButton>

                                                {openMenuId === comment.id && (
                                                    <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-100 shadow-lg rounded-lg z-50 py-1">
                                                        <button onClick={() => { setEditingId(comment.id); setEditText(comment.comment); setOpenMenuId(null); }} className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                            <Edit2 size={12} /> Edit
                                                        </button>
                                                        <button onClick={() => handleDelete(comment.id)} className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-50">
                                                            <Trash2 size={12} /> Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {editingId === comment.id ? (
                                        <div className="mt-2 flex flex-col gap-2">
                                            <textarea 
                                                value={editText} 
                                                onChange={(e) => setEditText(e.target.value)} 
                                                className="w-full p-2 text-sm border border-blue-200 rounded-lg bg-blue-50/30 focus:outline-none focus:ring-1 focus:ring-blue-500" 
                                                rows={2} 
                                                autoFocus 
                                            />
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => setEditingId(null)} className="p-1 text-gray-400 hover:text-gray-600"><X size={16} /></button>
                                                <button onClick={() => handleSaveEdit(comment.id)} className="p-1 text-blue-600 hover:text-blue-700"><Check size={16} /></button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className='text-sm text-gray-600 leading-relaxed break-words whitespace-pre-wrap mt-0.5'>
                                            {comment.comment}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-10">
                         <p className='text-[10px] text-gray-400 font-bold uppercase tracking-widest'>No comments yet</p>
                    </div>
                )}
            </div>

            {onViewAll && (
                <div className="mt-auto shrink-0 bg-white pt-2">
                    <button onClick={onViewAll} className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors group">
                        View All Comments
                        <span className="group-hover:translate-x-1 transition-transform text-lg">→</span>
                    </button>
                </div>
            )}
        </div>
    );
}