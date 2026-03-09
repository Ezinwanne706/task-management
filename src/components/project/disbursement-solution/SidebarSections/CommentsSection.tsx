'use client';

import { useState, useRef, useEffect } from 'react';
import {
	Send,
	Paperclip,
	Smile,
	ChevronRight,
	MoreVertical,
	Edit2,
	Trash2,
	X,
	Check,
	Flag,
} from 'lucide-react';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

interface Comment {
	id: number;
	user: string;
	time: string;
	text: string;
	avatar: string;
	isOwnedByCurrentUser?: boolean;
}

export default function CommentsSection() {
	const [comments, setComments] = useState<Comment[]>([
		{
			id: 1,
			user: 'Chinedum Odii',
			time: 'Just now',
			text: 'The API integration for task tracking is done. We just need to test it on staging.',
			avatar: 'https://i.pravatar.cc/100?u=chinedu',
		},
		{
			id: 2,
			user: 'Bukola Alawiye',
			time: '2 days ago',
			text: 'Please review it before our sync tomorrow.',
			avatar: 'https://i.pravatar.cc/100?u=bukola',
		},
		{
			id: 3,
			user: 'You',
			time: '3 days ago',
			text: 'I have completed the initial design mockups for the dashboard.',
			avatar: 'https://i.pravatar.cc/100?u=currentuser',
			isOwnedByCurrentUser: true,
		},
	]);

	const [newComment, setNewComment] = useState('');
	const [showAllComments, setShowAllComments] = useState(false);
	const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
	const [editText, setEditText] = useState('');
	const [showOptionsId, setShowOptionsId] = useState<number | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const optionsRef = useRef<HTMLDivElement>(null);

	// Close options menu when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				optionsRef.current &&
				!optionsRef.current.contains(event.target as Node)
			) {
				setShowOptionsId(null);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const handleAddComment = (e: React.FormEvent) => {
		e.preventDefault();
		if (!newComment.trim()) return;

		const newCommentObj: Comment = {
			id: comments.length + 1,
			user: 'You',
			time: 'Just now',
			text: newComment,
			avatar: 'https://i.pravatar.cc/100?u=currentuser',
			isOwnedByCurrentUser: true,
		};

		setComments([newCommentObj, ...comments]);
		setNewComment('');
	};

	const startEditing = (comment: Comment) => {
		setEditingCommentId(comment.id);
		setEditText(comment.text);
		setShowOptionsId(null);
		// Focus the textarea after a small delay
		setTimeout(() => {
			const textarea = document.querySelector(
				`#edit-textarea-${comment.id}`,
			) as HTMLTextAreaElement;
			if (textarea) {
				textarea.focus();
				textarea.setSelectionRange(
					textarea.value.length,
					textarea.value.length,
				);
			}
		}, 10);
	};

	const saveEdit = (commentId: number) => {
		if (!editText.trim()) return;

		setComments(
			comments.map((comment) =>
				comment.id === commentId
					? { ...comment, text: editText, time: 'Just now (edited)' }
					: comment,
			),
		);

		setEditingCommentId(null);
		setEditText('');
	};

	const cancelEdit = () => {
		setEditingCommentId(null);
		setEditText('');
	};

	const deleteComment = (commentId: number) => {
		if (window.confirm('Are you sure you want to delete this comment?')) {
			setComments(comments.filter((comment) => comment.id !== commentId));
			setShowOptionsId(null);
		}
	};

	const toggleOptions = (commentId: number, e?: React.MouseEvent) => {
		if (e) {
			e.stopPropagation();
		}
		setShowOptionsId(showOptionsId === commentId ? null : commentId);
	};

	const handleKeyDown = (e: React.KeyboardEvent, commentId: number) => {
		if (e.key === 'Enter' && e.ctrlKey) {
			saveEdit(commentId);
		} else if (e.key === 'Escape') {
			cancelEdit();
		}
	};

	const displayedComments = showAllComments ? comments : comments.slice(0, 2);

	return (
		<div id='comment-upload'
			className='py-8 border-t border-gray-100'
			suppressHydrationWarning={true}
		>
			<h3
				className='text-xl font-semibold text-gray-900 mb-6'
				suppressHydrationWarning={true}
			>
				Comments
			</h3>

			{/* Comments List - MOVED UP (appears first) */}
			<div
				className='space-y-6 mb-6'
				suppressHydrationWarning={true}
			>
				{displayedComments.map((comment) => (
					<div
						key={comment.id}
						className='relative group'
						suppressHydrationWarning={true}
					>
						<div
							className='flex items-start gap-4'
							suppressHydrationWarning={true}
						>
							<img
								src={comment.avatar}
								alt={comment.user}
								className='h-8 w-8 rounded-full flex-shrink-0 mt-1'
								suppressHydrationWarning={true}
							/>
							<div
								className='flex-1'
								suppressHydrationWarning={true}
							>
								<div
									className='flex items-center justify-between mb-1'
									suppressHydrationWarning={true}
								>
									<div
										className='flex items-center gap-2'
										suppressHydrationWarning={true}
									>
										<p
											className='text-sm font-medium text-gray-900'
											suppressHydrationWarning={true}
										>
											{comment.user}
										</p>
										<span
											className='text-xs text-gray-400'
											suppressHydrationWarning={true}
										>
											• {comment.time}
										</span>
										{comment.isOwnedByCurrentUser && (
											<span
												className='text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full'
												suppressHydrationWarning={true}
											>
												You
											</span>
										)}
									</div>

									<div
										className='relative'
										ref={optionsRef}
										suppressHydrationWarning={true}
									>
										<HydrationSafeButton
											onClick={(e) => toggleOptions(comment.id, e)}
											className='p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity'
										>
											<MoreVertical size={16} />
										</HydrationSafeButton>

										{showOptionsId === comment.id && (
											<div
												className='absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10'
												suppressHydrationWarning={true}
											>
												{comment.isOwnedByCurrentUser ? (
													<>
														<HydrationSafeButton
															onClick={() => startEditing(comment)}
															className='flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg'
														>
															<Edit2 size={14} />
															Edit
														</HydrationSafeButton>
														<HydrationSafeButton
															onClick={() => deleteComment(comment.id)}
															className='flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg'
														>
															<Trash2 size={14} />
															Delete
														</HydrationSafeButton>
													</>
												) : (
													<HydrationSafeButton className='flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg'>
														<Flag size={14} />
														Report
													</HydrationSafeButton>
												)}
											</div>
										)}
									</div>
								</div>

								{editingCommentId === comment.id ? (
									<div
										className='space-y-2'
										suppressHydrationWarning={true}
									>
										<textarea
											id={`edit-textarea-${comment.id}`}
											value={editText}
											onChange={(e) => setEditText(e.target.value)}
											onKeyDown={(e) => handleKeyDown(e, comment.id)}
											className='w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
											rows={3}
											suppressHydrationWarning={true}
										/>
										<div
											className='flex items-center gap-2'
											suppressHydrationWarning={true}
										>
											<HydrationSafeButton
												onClick={() => saveEdit(comment.id)}
												className='px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-1'
											>
												<Check size={14} />
												Save
											</HydrationSafeButton>
											<HydrationSafeButton
												onClick={cancelEdit}
												className='px-3 py-1.5 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 flex items-center gap-1'
											>
												<X size={14} />
												Cancel
											</HydrationSafeButton>
											<span
												className='text-xs text-gray-500 ml-2'
												suppressHydrationWarning={true}
											>
												Press Ctrl+Enter to save
											</span>
										</div>
									</div>
								) : (
									<p
										className='text-sm text-gray-600 leading-relaxed whitespace-pre-wrap'
										suppressHydrationWarning={true}
									>
										{comment.text}
									</p>
								)}
							</div>
						</div>
					</div>
				))}
			</div>

			{/* View All Comments Button */}
			{comments.length > 2 && (
				<HydrationSafeButton
					onClick={() => setShowAllComments(!showAllComments)}
					className='w-full mt-2 mb-6 py-3 px-4 border border-gray-200 rounded-lg text-gray-700 font-medium text-sm hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors'
				>
					{showAllComments
						? 'Show Less'
						: `View All Comments (${comments.length})`}
					<ChevronRight
						size={16}
						className={`transition-transform ${showAllComments ? 'rotate-90' : ''}`}
					/>
				</HydrationSafeButton>
			)}

			{/* Comment Input - MOVED DOWN (appears at the bottom) */}
			<form
				onSubmit={handleAddComment}
				className='mt-4'
				suppressHydrationWarning={true}
			>
				<div
					className='relative rounded-lg border border-gray-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500'
					suppressHydrationWarning={true}
				>
					<textarea
						ref={textareaRef}
						value={newComment}
						onChange={(e) => setNewComment(e.target.value)}
						placeholder='Type a message...'
						className='w-full px-4 py-3 text-sm text-gray-900 placeholder-gray-500 bg-transparent rounded-lg focus:outline-none resize-none'
						rows={2}
						suppressHydrationWarning={true}
					/>
					<div
						className='flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-lg'
						suppressHydrationWarning={true}
					>
						<div
							className='flex items-center gap-2'
							suppressHydrationWarning={true}
						>
							<HydrationSafeButton
								type='button'
								className='p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded'
							>
								<Paperclip size={16} />
							</HydrationSafeButton>
							<HydrationSafeButton
								type='button'
								className='p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded'
							>
								<Smile size={16} />
							</HydrationSafeButton>
						</div>
						<HydrationSafeButton
							type='submit'
							disabled={!newComment.trim()}
							className={`p-2 rounded-lg transition-colors ${newComment.trim() ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
						>
							<Send size={16} />
						</HydrationSafeButton>
					</div>
				</div>
			</form>

			{comments.length === 0 && (
				<div
					className='text-center py-8'
					suppressHydrationWarning={true}
				>
					<div
						className='h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3'
						suppressHydrationWarning={true}
					>
						<Send className='h-6 w-6 text-gray-400' />
					</div>
					<p
						className='text-sm text-gray-500'
						suppressHydrationWarning={true}
					>
						No comments yet
					</p>
					<p
						className='text-xs text-gray-400 mt-1'
						suppressHydrationWarning={true}
					>
						Be the first to comment
					</p>
				</div>
			)}
		</div>
	);
}
