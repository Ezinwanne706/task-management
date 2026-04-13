'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { MoreVertical, Loader2, Trash2, Edit2, X, Check } from 'lucide-react';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import CommentInput from './CommentInput';
import { createComment } from '@/actions/comments/postComments';
import { getComments } from '@/actions/comments/getComments';
import { deleteComment } from '@/actions/comments/deleteComments';
import { editComment } from '@/actions/comments/editComments';
import { useUser } from '@/context/UserContext'; 
import toast from 'react-hot-toast';

interface CommentsSectionProps {
    projectId: string;
    currentUserId: string;
}

export default function CommentsSection({ projectId, currentUserId }: CommentsSectionProps) {
    const { realUser } = useUser(); 
    
    const [comments, setComments] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    
    const optimisticCommentsRef = useRef<any[]>([]);

    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        if (openMenuId) window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, [openMenuId]);

    const loadData = useCallback(async () => {
        if (!projectId) return;
        setIsFetching(true);
        try {
            const res = await getComments(projectId);
            if (res.success) {
                const serverData = Array.isArray(res.data) ? res.data : (res.data?.comments || []);
                
                // --- HYDRATION LOGIC ---
                // Since the backend only stores userId, we manually attach 
                // your local name to your comments here.
                const hydratedData = serverData.map((c: any) => {
                    const isMe = c.userId === currentUserId;
                    
                    // Split your name for the avatar/display logic
                    const [fName, ...lNameParts] = (realUser?.fullName || "").split(" ");
                    const lName = lNameParts.join(" ");

                    return {
                        ...c,
                        user: {
                            ...c.user,
                            // Use server name if it exists, otherwise use local name if it's Me
                            firstName: c.user?.firstName || c.user?.first_name || (isMe ? fName : ''),
                            lastName: c.user?.lastName || c.user?.last_name || (isMe ? lName : '')
                        }
                    };
                });

                const serverCommentTexts = new Set(hydratedData.map((c: any) => c.comment));
                optimisticCommentsRef.current = optimisticCommentsRef.current.filter(oc => !serverCommentTexts.has(oc.comment));

                const serverIds = new Set(hydratedData.map((c: any) => c.id));
                const uniqueOptimistic = optimisticCommentsRef.current.filter(oc => !serverIds.has(oc.id));
                
                const combined = [...uniqueOptimistic, ...hydratedData].sort((a, b) => 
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
        const optimisticId = `temp-${Date.now()}`;
        const [fName, ...lNameParts] = (realUser?.fullName || 'Me').split(' ');
        
        const newComment = {
            id: optimisticId,
            userId: currentUserId,
            comment: text,
            createdAt: new Date().toISOString(),
            user: { firstName: fName, lastName: lNameParts.join(' ') }
        };

        optimisticCommentsRef.current = [newComment, ...optimisticCommentsRef.current];
        setComments(prev => [newComment, ...prev]);
        setIsPosting(true);

        try {
            const res = await createComment({ projectId, userId: currentUserId, comment: text });
            if (res.success) {
                toast.success("Comment added");
                optimisticCommentsRef.current = [];
                setTimeout(() => loadData(), 500);
            } else {
                setComments(prev => prev.filter(c => c.id !== optimisticId));
                toast.error("Failed to post");
            }
        } catch (err) {
            setComments(prev => prev.filter(c => c.id !== optimisticId));
        } finally {
            setIsPosting(false);
        }
    };

    const handleSaveEdit = async (id: string) => {
        if (!editText.trim()) return;
        const originalComments = [...comments];
        setComments(prev => prev.map(c => c.id === id ? { ...c, comment: editText } : c));
        setEditingId(null);
        const res = await editComment({ id, comment: editText, projectId, userId: currentUserId });
        if (res.success) {
            toast.success("Comment updated");
            loadData();
        } else {
            setComments(originalComments);
            toast.error(res.message || "Failed to update");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this comment?")) return;
        const previousComments = [...comments];
        setComments(prev => prev.filter(c => c.id !== id));
        setOpenMenuId(null);
        const res = await deleteComment(id);
        if (res.success) {
            toast.success("Comment deleted");
        } else {
            setComments(previousComments);
            toast.error("Failed to delete");
        }
    };

    return (
        <div className='py-8 border-t border-gray-100 flex flex-col'>
            <div className='flex items-center justify-between mb-6'>
                <h3 className='text-xl font-semibold text-gray-900'>Comments</h3>
                {isFetching && <Loader2 size={16} className="animate-spin text-gray-400" />}
            </div>

            <div className='space-y-6 mb-8 order-first'>
                {comments.map((comment) => {
                    // Pre-calculate display name inside the loop for clarity
                    const f = comment.user?.firstName || comment.user?.first_name || '';
                    const l = comment.user?.lastName || comment.user?.last_name || '';
                    const displayName = `${f} ${l}`.trim() || (comment.userId === currentUserId ? realUser?.fullName : 'User');

                    return (
                        <div key={comment.id} className='relative group flex items-start gap-4 animate-in fade-in'>
                            <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
                                {displayName?.[0] || 'U'}
                            </div>
                            <div className='flex-1 min-w-0'>
                                <div className='flex items-center justify-between relative'>
                                    <div className='flex items-center gap-2'>
                                        <p className='text-sm font-semibold text-gray-900 truncate'>
                                            {displayName}
                                        </p>
                                        <span className='text-[10px] text-gray-400'>
                                            • {new Date(comment.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    
                                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                                        <HydrationSafeButton 
                                            onClick={() => setOpenMenuId(openMenuId === comment.id ? null : comment.id)}
                                            className='p-1 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 rounded'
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
                                </div>

                                {editingId === comment.id ? (
                                    <div className="mt-2 flex flex-col gap-2">
                                        <textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="w-full p-2 text-sm border border-blue-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-blue-50/30" rows={2} autoFocus />
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md"><X size={16} /></button>
                                            <button onClick={() => handleSaveEdit(comment.id)} className="p-1.5 text-blue-600 hover:text-blue-700 rounded-md"><Check size={16} /></button>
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
                })}
            </div>
            
            <div className="mt-auto sticky bottom-0 bg-white py-2">
                <CommentInput onAddComment={handleAddComment} />
            </div>
        </div>
    );
}
// 'use client';

// import { useState, useEffect, useCallback, useRef } from 'react';
// import { MoreVertical, Loader2, Trash2, Edit2, X, Check } from 'lucide-react';
// import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
// import CommentInput from './CommentInput';
// import { createComment } from '@/actions/comments/postComments';
// import { getComments } from '@/actions/comments/getComments';
// import { deleteComment } from '@/actions/comments/deleteComments';
// import { editComment } from '@/actions/comments/editComments';

// // --- UPDATED IMPORT ---
// // Adjust the path below to wherever your UserContext file lives
// import { useUser } from '@/context/UserContext'; 
// import toast from 'react-hot-toast';

// interface CommentsSectionProps {
//     projectId: string;
//     currentUserId: string;
// }

// export default function CommentsSection({ projectId, currentUserId }: CommentsSectionProps) {
//     // Access your custom context
//     const { realUser } = useUser(); 
    
//     const [comments, setComments] = useState<any[]>([]);
//     const [isFetching, setIsFetching] = useState(true);
//     const [isPosting, setIsPosting] = useState(false);
//     const [openMenuId, setOpenMenuId] = useState<string | null>(null);
//     const [editingId, setEditingId] = useState<string | null>(null);
//     const [editText, setEditText] = useState('');
    
//     const optimisticCommentsRef = useRef<any[]>([]);

//     useEffect(() => {
//         const handleClickOutside = () => setOpenMenuId(null);
//         if (openMenuId) window.addEventListener('click', handleClickOutside);
//         return () => window.removeEventListener('click', handleClickOutside);
//     }, [openMenuId]);

//     const loadData = useCallback(async () => {
//         if (!projectId) return;
//         setIsFetching(true);
//         try {
//             const res = await getComments(projectId);
//             if (res.success) {
//                 const serverData = Array.isArray(res.data) ? res.data : (res.data?.comments || []);
//                 const serverCommentTexts = new Set(serverData.map((c: any) => c.comment));
                
//                 optimisticCommentsRef.current = optimisticCommentsRef.current.filter(oc => 
//                     !serverCommentTexts.has(oc.comment)
//                 );

//                 const serverIds = new Set(serverData.map((c: any) => c.id));
//                 const uniqueOptimistic = optimisticCommentsRef.current.filter(oc => !serverIds.has(oc.id));
                
//                 const combined = [...uniqueOptimistic, ...serverData].sort((a, b) => 
//                     new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
//                 );
//                 setComments(combined);
//             }
//         } finally {
//             setIsFetching(false);
//         }
//     }, [projectId]);

//     useEffect(() => { loadData(); }, [loadData]);

//     const handleAddComment = async (text: string) => {
//         if (!text.trim() || isPosting) return;
        
//         const optimisticId = `temp-${Date.now()}`;
        
//         // Handle name splitting from your realUser.fullName
//         const fullName = realUser?.fullName || 'Me';
//         const [fName, ...lNameParts] = fullName.split(' ');
//         const lName = lNameParts.join(' ');

//         const newComment = {
//             id: optimisticId,
//             comment: text,
//             createdAt: new Date().toISOString(),
//             user: { 
//                 firstName: fName, 
//                 lastName: lName 
//             }
//         };

//         optimisticCommentsRef.current = [newComment, ...optimisticCommentsRef.current];
//         setComments(prev => [newComment, ...prev]);
//         setIsPosting(true);

//         try {
//             const res = await createComment({ projectId, userId: currentUserId, comment: text });
//             if (res.success) {
//                 toast.success("Comment added");
//                 optimisticCommentsRef.current = [];
//                 setTimeout(() => loadData(), 500);
//             } else {
//                 optimisticCommentsRef.current = optimisticCommentsRef.current.filter(c => c.id !== optimisticId);
//                 setComments(prev => prev.filter(c => c.id !== optimisticId));
//                 toast.error("Failed to post");
//             }
//         } catch (err) {
//             setComments(prev => prev.filter(c => c.id !== optimisticId));
//         } finally {
//             setIsPosting(false);
//         }
//     };

//     const handleSaveEdit = async (id: string) => {
//         if (!editText.trim()) return;
//         const originalComments = [...comments];
//         setComments(prev => prev.map(c => c.id === id ? { ...c, comment: editText } : c));
//         setEditingId(null);

//         const res = await editComment({ id, comment: editText, projectId, userId: currentUserId });
//         if (res.success) {
//             toast.success("Comment updated");
//             loadData();
//         } else {
//             setComments(originalComments);
//             toast.error(res.message || "Failed to update");
//         }
//     };

//     const handleDelete = async (id: string) => {
//         if (!confirm("Delete this comment?")) return;
//         const previousComments = [...comments];
//         setComments(prev => prev.filter(c => c.id !== id));
//         setOpenMenuId(null);
//         const res = await deleteComment(id);
//         if (res.success) {
//             toast.success("Comment deleted");
//         } else {
//             setComments(previousComments);
//             toast.error("Failed to delete");
//         }
//     };

//     return (
//         <div className='py-8 border-t border-gray-100 flex flex-col'>
//             <div className='flex items-center justify-between mb-6'>
//                 <h3 className='text-xl font-semibold text-gray-900'>Comments</h3>
//                 {isFetching && <Loader2 size={16} className="animate-spin text-gray-400" />}
//             </div>

//             <div className='space-y-6 mb-8 order-first'>
//                 {comments.map((comment) => (
//                     <div key={comment.id} className='relative group flex items-start gap-4 animate-in fade-in'>
//                         <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
//                             {comment.user?.firstName?.[0] || 'U'}
//                         </div>
//                         <div className='flex-1 min-w-0'>
//                             <div className='flex items-center justify-between relative'>
//                                 <div className='flex items-center gap-2'>
//                                     <p className='text-sm font-semibold text-gray-900 truncate'>
//                                         {comment.user ? `${comment.user.firstName || ''} ${comment.user.lastName || ''}`.trim() : 'User'}
//                                     </p>
//                                     <span className='text-[10px] text-gray-400'>
//                                         • {new Date(comment.createdAt).toLocaleDateString()}
//                                     </span>
//                                 </div>
                                
//                                 <div className="relative" onClick={(e) => e.stopPropagation()}>
//                                     <HydrationSafeButton 
//                                         onClick={() => setOpenMenuId(openMenuId === comment.id ? null : comment.id)}
//                                         className='p-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 rounded'
//                                     >
//                                         <MoreVertical size={14} />
//                                     </HydrationSafeButton>

//                                     {openMenuId === comment.id && (
//                                         <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-100 shadow-lg rounded-lg z-50 py-1 overflow-hidden">
//                                             <button 
//                                                 onClick={() => {
//                                                     setEditingId(comment.id);
//                                                     setEditText(comment.comment);
//                                                     setOpenMenuId(null);
//                                                 }}
//                                                 className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
//                                             >
//                                                 <Edit2 size={12} /> Edit
//                                             </button>
//                                             <button 
//                                                 onClick={() => handleDelete(comment.id)}
//                                                 className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-50"
//                                             >
//                                                 <Trash2 size={12} /> Delete
//                                             </button>
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>

//                             {editingId === comment.id ? (
//                                 <div className="mt-2 flex flex-col gap-2">
//                                     <textarea
//                                         value={editText}
//                                         onChange={(e) => setEditText(e.target.value)}
//                                         className="w-full p-2 text-sm border border-blue-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-blue-50/30"
//                                         rows={2}
//                                         autoFocus
//                                     />
//                                     <div className="flex justify-end gap-2">
//                                         <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md">
//                                             <X size={16} />
//                                         </button>
//                                         <button onClick={() => handleSaveEdit(comment.id)} className="p-1.5 text-blue-600 hover:text-blue-700 rounded-md">
//                                             <Check size={16} />
//                                         </button>
//                                     </div>
//                                 </div>
//                             ) : (
//                                 <p className='text-sm text-gray-600 leading-relaxed break-words whitespace-pre-wrap mt-0.5'>
//                                     {comment.comment}
//                                 </p>
//                             )}
//                         </div>
//                     </div>
//                 ))}
//             </div>
            
//             <div className="mt-auto sticky bottom-0 bg-white py-2">
//                 <CommentInput onAddComment={handleAddComment} />
//             </div>
//         </div>
//     );
// }