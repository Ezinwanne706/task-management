// 'use client';

// import React, { useState } from 'react';

// interface InviteLeadProps {
// 	isOpen: boolean;
// 	onClose: () => void;
// }

// const InviteLead: React.FC<InviteLeadProps> = ({ isOpen, onClose }) => {
// 	const [formData, setFormData] = useState({
// 		name: '',
// 		email: '',
// 		role: '',
// 		department: '',
// 	});
// 	const [showSuccess, setShowSuccess] = useState(false);

// 	const handleChange = (
// 		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
// 	) => {
// 		setFormData({ ...formData, [e.target.name]: e.target.value });
// 	};

// 	const handleSubmit = (e: React.FormEvent) => {
// 		e.preventDefault();
// 		setShowSuccess(true);
// 		setFormData({ name: '', email: '', role: '', department: '' });
// 		onClose();
// 		setTimeout(() => {
// 			setShowSuccess(false);
// 		}, 3000);
// 	};

//   return (
//     <>
//       {showSuccess && (
//         <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-110 text-sm">
//           Email Successfully Sent to Team Lead!
//         </div>
//       )}
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-90 backdrop-blur-sm">
//           <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl max-h-svh z-100 border-8 border-gray-200">
//             <div className='border-gray-50 p-6 bg-gray-50 rounded-sm mb-4'>
//               <div id = 'teamleads-invite' className="flex items-center mb-4">
//                 <img src="/Members.svg" alt="Add Team Lead Icon" className="w-8 h-8 mr-2" />
//                 <h2 className="text-xl font-bold text-black">Add Team Lead</h2>
//               </div>
//               <p className='text-gray-400'>Invite team leads who will be working on this platform</p>
//             </div>
//             <form onSubmit={handleSubmit}>
//               <div className="mb-4">
//                 <label className="block text-gray-700 " htmlFor="name"> Full Name</label>
//                 <input
//                   type="text"
//                   id="name"
//                   name="name"
//                   placeholder='e.g. Ada Obi'
//                   value={formData.name}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black"
//                   required
//                 />
//               </div>
//               <div id='invite-form' className="mb-4">
//                 <label className="block text-gray-700 mb-2" htmlFor="email">Email Address</label>
//                 <input
//                   type="email"
//                   id="email"
//                   name="email"
//                   placeholder='e.g. adaobi@hello.com'
//                   value={formData.email}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black"
//                   required
//                 />
//               </div>
//               <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
//                 <div className="mb-4">
//                   <label className="block text-gray-700 mb-2" htmlFor="role">Role Title</label>
//                   <input
//                     type="text"
//                     id="role"
//                     name="role"
//                     placeholder='e.g. lead designer'
//                     value={formData.role}
//                     onChange={handleChange}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black"
//                     required
//                   />
//                 </div>
//                 <div className="mb-4">
//                   <label className="block text-gray-700 mb-2" htmlFor="department">Department</label>
//                   <div className="relative">
//                     <input
//                       type="text"
//                       id="department"
//                       name="department"
//                       placeholder='Enter or select department'
//                       value={formData.department}
//                       onChange={handleChange}
//                       className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md text-black caret-black"
//                       list="departments"
//                       required
//                     />
//                     <svg
//                       className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                     </svg>
//                     <datalist id="departments">
//                       <option value="Project" />
//                       <option value="Innovation" />
//                       <option value="Cyber Security" />
//                       <option value="Human Resources" />
//                       <option value="Sales" />
//                     </datalist>
//                   </div>
//                 </div>
//               </div>
//               <div className="flex justify-end">
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   className="mr-2 px-4 py-2 border-gray-200 text-gray-700 border-2 rounded-lg"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-2 bg-black text-white hover:bg-black rounded-lg"
//                 >
//                   Send Invitation
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default InviteLead;
