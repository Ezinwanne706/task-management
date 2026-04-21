/* eslint-disable react/no-unescaped-entities */
// src/components/roles/RoleTable.tsx

'use client';

import React from 'react';
import { Edit3, Trash2, Loader2, Search, X, Plus } from 'lucide-react';
import { Role } from './types';

interface RoleTableProps {
	roles: Role[];
	filteredRoles: Role[];
	loading: boolean;
	searchQuery: string;
	isSearchOpen: boolean;
	deletingRoleId: string | null;
	onSearchChange: (query: string) => void;
	onClearSearch: () => void;
	onOpenSearch: () => void;
	onCloseSearch: () => void;
	onEdit: (role: Role) => void;
	onDelete: (e: React.MouseEvent, roleId: string, roleName: string) => void;
	onCreateNew: () => void;
}

export const RoleTable: React.FC<RoleTableProps> = ({
	roles,
	filteredRoles,
	loading,
	searchQuery,
	isSearchOpen,
	deletingRoleId,
	onSearchChange,
	onClearSearch,
	onOpenSearch,
	onCloseSearch,
	onEdit,
	onDelete,
	onCreateNew,
}) => {
	return (
		<div className='max-w-7xl mx-auto px-4 sm:px-6'>
			<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8'>
				<div>
					<h1 className='text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight'>
						Roles
					</h1>
					<p className='text-xs sm:text-sm text-gray-500 mt-1 font-medium'>
						Overview of created organizational roles.
					</p>
				</div>
				<div className='flex items-center gap-3 w-full sm:w-auto'>
					<div className='relative flex-1 sm:flex-initial'>
						{isSearchOpen ? (
							<div className='flex items-center gap-2'>
								<div className='relative'>
									<Search
										size={18}
										className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
									/>
									<input
										type='text'
										placeholder='Search roles...'
										value={searchQuery}
										onChange={(e) => onSearchChange(e.target.value)}
										className='w-full sm:w-56 pl-10 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
										autoFocus
										suppressHydrationWarning
									/>
									{searchQuery && (
										<button
											onClick={onClearSearch}
											className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
											suppressHydrationWarning
										>
											<X size={14} />
										</button>
									)}
								</div>
								<button
									onClick={onCloseSearch}
									className='text-sm text-gray-500 hover:text-gray-700'
									suppressHydrationWarning
								>
									Cancel
								</button>
							</div>
						) : (
							<button
								onClick={onOpenSearch}
								className='flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-md font-medium text-gray-600 hover:bg-gray-50 transition-colors'
								suppressHydrationWarning
							>
								<Search size={16} /> Filter
							</button>
						)}
					</div>
					<button
						onClick={onCreateNew}
						className='flex items-center gap-2 px-4 sm:px-5 py-2 bg-black text-white rounded-lg font-semibold hover:bg-zinc-800 transition-all shadow-sm active:scale-95 text-md whitespace-nowrap'
						suppressHydrationWarning
					>
						<Plus size={16} /> Create New Role
					</button>
				</div>
			</div>

			{searchQuery && (
				<div className='mb-4 text-sm text-gray-500'>
					Found {filteredRoles.length} role
					{filteredRoles.length !== 1 ? 's' : ''} matching "{searchQuery}"
				</div>
			)}

			{loading ? (
				<div className='flex justify-center py-20'>
					<Loader2 className='animate-spin h-8 w-8 text-gray-400' />
				</div>
			) : (
				<div className='bg-white border border-gray-200 rounded-xl overflow-x-auto shadow-sm'>
					<table className='w-full text-left'>
						<thead>
							<tr className='text-[11px] font-black text-gray-400 uppercase tracking-wider border-b border-gray-100'>
								<th className='px-4 py-3 sm:px-6 sm:py-4'>Role Name</th>
								<th className='px-4 py-3 sm:px-6 sm:py-4'>Created At</th>
								<th className='px-4 py-3 sm:px-6 sm:py-4'>Status</th>
								<th className='px-4 py-3 sm:px-6 sm:py-4 text-right'>
									Actions
								</th>
							</tr>
						</thead>
						<tbody className='divide-y divide-gray-50'>
							{filteredRoles.length > 0 ? (
								filteredRoles.map((role) => (
									<tr
										key={role.id}
										className='hover:bg-gray-50/50 transition-colors'
									>
										<td className='px-4 py-3 sm:px-6 sm:py-4'>
											<span className='font-semibold text-gray-900 text-sm'>
												{role.name}
											</span>
										</td>
										<td className='px-4 py-3 sm:px-6 sm:py-4 text-xs sm:text-sm text-gray-500'>
											{role.createdAt
												? new Date(role.createdAt).toLocaleDateString('en-US', {
														year: 'numeric',
														month: 'short',
														day: 'numeric',
													})
												: 'N/A'}
										</td>
										<td className='px-4 py-3 sm:px-6 sm:py-4'>
											<span
												className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
													role.status?.toLowerCase() === 'active' ||
													role.status === 'SUCCESSFUL'
														? 'bg-green-50 text-green-600'
														: 'bg-gray-100 text-gray-500'
												}`}
											>
												{role.status || 'ACTIVE'}
											</span>
										</td>
										<td className='px-4 py-3 sm:px-6 sm:py-4'>
											<div className='flex justify-end gap-1 sm:gap-2'>
												<button
													onClick={() => onEdit(role)}
													className='p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-all'
													aria-label='Edit role'
													suppressHydrationWarning
												>
													<Edit3 size={16} />
												</button>
												<button
													onClick={(e) => onDelete(e, role.id, role.name)}
													disabled={deletingRoleId === role.id}
													className='p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50'
													aria-label='Delete role'
													suppressHydrationWarning
												>
													{deletingRoleId === role.id ? (
														<Loader2
															className='animate-spin'
															size={16}
														/>
													) : (
														<Trash2 size={16} />
													)}
												</button>
											</div>
										</td>
									</tr>
								))
							) : (
								<tr>
									<td
										colSpan={4}
										className='px-4 py-12 sm:py-16 text-center text-gray-400 font-medium text-sm'
									>
										{searchQuery
											? `No roles found matching "${searchQuery}"`
											: 'No roles found. Click "Create New Role" to add one.'}
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			)}

			<div className='mt-4 text-xs text-gray-400 px-2'>
				Total roles: {filteredRoles.length}
				{searchQuery && filteredRoles.length !== roles.length && (
					<span className='text-gray-400'>
						{' '}
						(filtered from {roles.length} total)
					</span>
				)}
			</div>
		</div>
	);
};
