'use client';

import {
  X,
  ChevronRight,
  ChevronLeft,
  Plus,
  FileText,
  Figma,
} from 'lucide-react';
import { useState, useRef } from 'react';
import DatePicker from '@/components/ui/DatePicker';
import Dropdown from '@/components/ui/Dropdown';
import { CreateTaskPayload, TaskStatus, TaskPriority } from '@/actions/tasks/createTask'; 

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: any) => void;
}

interface FileItem {
  name: string;
  size: string;
  type: string;
}

export default function NewTaskModal({
  isOpen,
  onClose,
  onSubmit,
}: NewTaskModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<FileItem[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    status: 'To-do',
    priority: 'Low',
  });

  const [errors, setErrors] = useState<{
    title?: string;
    deadline?: string;
  }>({});

  if (!isOpen) return null;

  /* ---------------------- File Handling ---------------------- */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const newFiles = Array.from(e.target.files).map((file) => ({
      name: file.name,
      size: `${Math.round(file.size / 1024)} KB`,
      type: file.name.split('.').pop()?.toLowerCase() || '',
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const getFileIcon = (type: string) => {
    if (type === 'pdf') return <FileText size={18} className="text-red-500" />;
    if (type === 'fig' || type === 'figma')
      return <Figma size={18} className="text-purple-500" />;
    return <FileText size={18} className="text-blue-500" />;
  };

  /* ---------------------- Validation ---------------------- */
  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    }

    if (!formData.deadline) {
      newErrors.deadline = 'Deadline is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ---------------------- Submit ---------------------- */
  const handleSubmit = () => {
    if (!validateForm()) return;

    onSubmit({
      ...formData,
      files,
    });

    onClose();
  };

  /* ---------------------- UI ---------------------- */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-[640px] h-[665px] bg-white rounded-[20px] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-8 pt-8 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-gray-400">
              <ChevronLeft
                size={18}
                className="cursor-pointer hover:text-gray-600"
                onClick={onClose}
              />
              <ChevronRight size={14} />
              <nav className="flex items-center gap-2 text-[13px] font-medium">
                <span>Home</span>
                <span className="text-gray-300">/</span>
                <span>My Tasks</span>
                <span className="text-gray-300">/</span>
                <span className="text-gray-900">New Task</span>
              </nav>
            </div>

            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <h2 className="text-[24px] font-bold text-gray-900">New Task</h2>
            <span className="bg-purple-50 text-purple-500 text-[11px] font-bold px-2 py-0.5 rounded-md border border-purple-100 uppercase">
              Project
            </span>
          </div>
        </div>

        {/* Form */}
        <form className="flex-1 overflow-y-auto px-8 pb-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-[13px] font-bold text-gray-700 mb-2">
              Task Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="ex.: Document Review with Project Manager"
              className={`w-full px-4 py-3 rounded-xl text-sm border
                ${
                  errors.title
                    ? 'border-red-500'
                    : 'border-gray-200'
                }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-[13px] font-bold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Add a note..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none"
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-[13px] font-bold text-gray-700 mb-2">
              DeadlineProject Details
            </label>
            <DatePicker
              value={formData.deadline}
              onChange={(d) =>
                setFormData({ ...formData, deadline: d })
              }
              placeholder="Select date"
            />
            {errors.deadline && (
              <p className="mt-1 text-xs text-red-500">{errors.deadline}</p>
            )}
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-bold text-gray-700 mb-2">
                Status
              </label>
              <Dropdown
                options={[
                  { value: 'To-do', label: 'To-do' },
                  { value: 'In Progress', label: 'In Progress' },
                  { value: 'Completed', label: 'Completed' },
                ]}
                value={formData.status}
                onChange={(v) =>
                  setFormData({ ...formData, status: v })
                }
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-700 mb-2">
                Priority
              </label>
              <Dropdown
                options={[
                  { value: 'Low', label: 'Low' },
                  { value: 'Mid', label: 'Mid' },
                  { value: 'High', label: 'High' },
                ]}
                value={formData.priority}
                onChange={(v) =>
                  setFormData({ ...formData, priority: v })
                }
              />
            </div>
          </div>

          {/* Attachments */}
          <div>
            {/* <div className="flex items-center justify-between mb-3">
              <label className="text-[13px] font-bold text-gray-700">
                Attachments
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 text-[12px] font-bold flex items-center gap-1"
              >
                <Plus size={14} /> Add File
              </button>
            </div> */}

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              onChange={handleFileChange}
            />

            <div className="space-y-2">
              {files.map((file, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg border shadow-sm">
                      {getFileIcon(file.type)}
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-gray-800">
                        {file.name}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {file.size}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFiles((prev) =>
                        prev.filter((_, idx) => idx !== i)
                      )
                    }
                  >
                    <X size={14} className="text-gray-300 hover:text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-8 py-6 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-8 py-3 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-8 py-3 bg-[#1A1C1E] text-white rounded-xl text-sm font-bold flex items-center gap-2"
          >
            <Plus size={18} />
            Create Task
          </button>
        </div>
      </div>
    </div>
  );
}


// 'use client';

// import {
//   X,
//   ChevronRight,
//   ChevronLeft,
//   Plus,
//   FileText,
//   Figma,
// } from 'lucide-react';
// import { useState, useRef } from 'react';
// import DatePicker from '@/components/ui/DatePicker';
// import Dropdown from '@/components/ui/Dropdown';

// interface NewTaskModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSubmit: (taskData: any) => void;
// }

// interface FileItem {
//   name: string;
//   size: string;
//   type: string;
// }

// export default function NewTaskModal({
//   isOpen,
//   onClose,
//   onSubmit,
// }: NewTaskModalProps) {
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const [files, setFiles] = useState<FileItem[]>([]);

//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     deadline: '',
//     status: 'To-do',
//     priority: 'Low',
//   });

//   const [errors, setErrors] = useState<{
//     title?: string;
//     deadline?: string;
//   }>({});

//   if (!isOpen) return null;

//   /* ---------------------- File Handling ---------------------- */
//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (!e.target.files) return;

//     const newFiles = Array.from(e.target.files).map((file) => ({
//       name: file.name,
//       size: `${Math.round(file.size / 1024)} KB`,
//       type: file.name.split('.').pop()?.toLowerCase() || '',
//     }));

//     setFiles((prev) => [...prev, ...newFiles]);
//   };

//   const getFileIcon = (type: string) => {
//     if (type === 'pdf') return <FileText size={18} className="text-red-500" />;
//     if (type === 'fig' || type === 'figma')
//       return <Figma size={18} className="text-purple-500" />;
//     return <FileText size={18} className="text-blue-500" />;
//   };

//   /* ---------------------- Validation ---------------------- */
//   const validateForm = () => {
//     const newErrors: typeof errors = {};

//     if (!formData.title.trim()) {
//       newErrors.title = 'Task title is required';
//     }

//     if (!formData.deadline) {
//       newErrors.deadline = 'Deadline is required';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   /* ---------------------- Submit ---------------------- */
//   const handleSubmit = () => {
//     if (!validateForm()) return;

//     onSubmit({
//       ...formData,
//       files,
//     });

//     onClose();
//   };

//   /* ---------------------- UI ---------------------- */
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
//       <div className="relative w-[640px] h-[665px] bg-white rounded-[20px] shadow-2xl flex flex-col overflow-hidden">
//         {/* Header */}
//         <div className="px-8 pt-8 pb-4">
//           <div className="flex items-center justify-between mb-4">
//             <div className="flex items-center gap-2 text-gray-400">
//               <ChevronLeft
//                 size={18}
//                 className="cursor-pointer hover:text-gray-600"
//                 onClick={onClose}
//               />
//               <ChevronRight size={14} />
//               <nav className="flex items-center gap-2 text-[13px] font-medium">
//                 <span>Home</span>
//                 <span className="text-gray-300">/</span>
//                 <span>My Tasks</span>
//                 <span className="text-gray-300">/</span>
//                 <span className="text-gray-900">New Task</span>
//               </nav>
//             </div>

//             <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
//               <X size={20} />
//             </button>
//           </div>

//           <div className="flex items-center gap-3">
//             <h2 className="text-[24px] font-bold text-gray-900">New Task</h2>
//             <span className="bg-purple-50 text-purple-500 text-[11px] font-bold px-2 py-0.5 rounded-md border border-purple-100 uppercase">
//               Project
//             </span>
//           </div>
//         </div>

//         {/* Form */}
//         <form className="flex-1 overflow-y-auto px-8 pb-6 space-y-5">
//           {/* Title */}
//           <div>
//             <label className="block text-[13px] font-bold text-gray-700 mb-2">
//               Task Title
//             </label>
//             <input
//               type="text"
//               value={formData.title}
//               onChange={(e) =>
//                 setFormData({ ...formData, title: e.target.value })
//               }
//               placeholder="ex.: Document Review with Project Manager"
//               className={`w-full px-4 py-3 rounded-xl text-sm border
//                 ${
//                   errors.title
//                     ? 'border-red-500'
//                     : 'border-gray-200'
//                 }`}
//             />
//             {errors.title && (
//               <p className="mt-1 text-xs text-red-500">{errors.title}</p>
//             )}
//           </div>

//           {/* Description */}
//           <div>
//             <label className="block text-[13px] font-bold text-gray-700 mb-2">
//               Description
//             </label>
//             <textarea
//               rows={3}
//               value={formData.description}
//               onChange={(e) =>
//                 setFormData({ ...formData, description: e.target.value })
//               }
//               placeholder="Add a note..."
//               className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none"
//             />
//           </div>

//           {/* Deadline */}
//           <div>
//             <label className="block text-[13px] font-bold text-gray-700 mb-2">
//               DeadlineProject Details
//             </label>
//             <DatePicker
//               value={formData.deadline}
//               onChange={(d) =>
//                 setFormData({ ...formData, deadline: d })
//               }
//               placeholder="Select date"
//             />
//             {errors.deadline && (
//               <p className="mt-1 text-xs text-red-500">{errors.deadline}</p>
//             )}
//           </div>

//           {/* Status & Priority */}
//           <div className="grid grid-cols-2 gap-4">
//             <div>
//               <label className="block text-[13px] font-bold text-gray-700 mb-2">
//                 Status
//               </label>
//               <Dropdown
//                 options={[
//                   { value: 'To-do', label: 'To-do' },
//                   { value: 'In Progress', label: 'In Progress' },
//                   { value: 'Completed', label: 'Completed' },
//                 ]}
//                 value={formData.status}
//                 onChange={(v) =>
//                   setFormData({ ...formData, status: v })
//                 }
//               />
//             </div>

//             <div>
//               <label className="block text-[13px] font-bold text-gray-700 mb-2">
//                 Priority
//               </label>
//               <Dropdown
//                 options={[
//                   { value: 'Low', label: 'Low' },
//                   { value: 'Mid', label: 'Mid' },
//                   { value: 'High', label: 'High' },
//                 ]}
//                 value={formData.priority}
//                 onChange={(v) =>
//                   setFormData({ ...formData, priority: v })
//                 }
//               />
//             </div>
//           </div>

//           {/* Attachments */}
//           <div>
//             {/* <div className="flex items-center justify-between mb-3">
//               <label className="text-[13px] font-bold text-gray-700">
//                 Attachments
//               </label>
//               <button
//                 type="button"
//                 onClick={() => fileInputRef.current?.click()}
//                 className="text-blue-600 text-[12px] font-bold flex items-center gap-1"
//               >
//                 <Plus size={14} /> Add File
//               </button>
//             </div> */}

//             <input
//               ref={fileInputRef}
//               type="file"
//               className="hidden"
//               multiple
//               onChange={handleFileChange}
//             />

//             <div className="space-y-2">
//               {files.map((file, i) => (
//                 <div
//                   key={i}
//                   className="flex items-center justify-between p-3 rounded-xl bg-gray-50"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="bg-white p-2 rounded-lg border shadow-sm">
//                       {getFileIcon(file.type)}
//                     </div>
//                     <div>
//                       <p className="text-[12px] font-bold text-gray-800">
//                         {file.name}
//                       </p>
//                       <p className="text-[10px] text-gray-400">
//                         {file.size}
//                       </p>
//                     </div>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() =>
//                       setFiles((prev) =>
//                         prev.filter((_, idx) => idx !== i)
//                       )
//                     }
//                   >
//                     <X size={14} className="text-gray-300 hover:text-red-500" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </form>

//         {/* Footer */}
//         <div className="px-8 py-6 border-t flex justify-end gap-3">
//           <button
//             onClick={onClose}
//             className="px-8 py-3 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             className="px-8 py-3 bg-[#1A1C1E] text-white rounded-xl text-sm font-bold flex items-center gap-2"
//           >
//             <Plus size={18} />
//             Create Task
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
