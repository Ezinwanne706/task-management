'use client';

import { ArrowRight } from 'lucide-react';
import React, { useState } from 'react';
import Image from 'next/image';
import { useToast } from '../ui/toast';
import { useRouter } from 'next/navigation';

const CreateDepartmentForm: React.FC = () => {
  const { showToast } = useToast();
  const router = useRouter();

  const [deptName, setDeptName] = useState('');
  const [description, setDescription] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // --- DUMMY LOGIC: Save a flag to localStorage so the Dashboard swaps views ---
    localStorage.setItem('hasDepartments', 'true');

    showToast(`New Department Created Successfully & Team lead Assigned.`, 'success');

    setDeptName('');
    setDescription('');
    setFirstName('');
    setLastName('');
    setEmail('');

    // Reroute to dashboard
    setTimeout(() => {
      router.push('/dashboard');
    }, 1200); 
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16">
        
        {/* Header  */}
        <div className="mb-10 p-6 bg-[#F9FAFB] rounded-lg">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex-shrink-0">
              <Image 
                src="/Ferris Wheel.svg" 
                alt="create" 
                width={32} 
                height={32}
                priority 
              />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Create Department
            </h1>
          </div>
          <p className="text-gray-500 text-md leading-relaxed ">
            Organize your workspace by setting up a new department and assigning a Team Lead to manage it.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Department Name */}
          <div className="space-y-3">
            <label htmlFor="departmentName" className="block text-base font-bold text-gray-900">
              Department Name
            </label>
            <input
              type="text"
              id="departmentName"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="e.g. Marketing Department"
              maxLength={100}
              required
              className="w-full px-5 py-4 text-base bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium"
            />
            <div className="text-right text-xs text-gray-400 font-medium">
              {deptName.length}/100
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <label htmlFor="description" className="block text-base font-bold text-gray-900">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a note..."
              maxLength={400}
              rows={6}
              className="w-full px-5 py-4 text-base bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 resize-none leading-relaxed font-medium"
            ></textarea>
            <div className="text-right text-xs text-gray-400 font-medium">
              {description.length}/400
            </div>
          </div>

          {/* Team Lead Section */}
          <div className="p-8 bg-[#F5F8FF] rounded-[2rem] border border-blue-700 space-y-6">
            <div className='border-b border-gray-300 py-4'>
            <h3 className="text-xl font-bold text-gray-900 mb-1 "> Assign Team Lead </h3>
      <p className="text-sm text-gray-500">
        Only existing members within your organization can be assigned.
      </p>
 </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Enter First Name</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Jane"
              className="w-full px-5 py-4 text-base bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 shadow-sm font-medium"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 ml-1">Enter Last Name</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Doe"
              className="w-full px-5 py-4 text-base bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 shadow-sm font-medium"
            />
          </div>
        </div>

        {/* Team Lead Email Section */}
        <div className="space-y-4">
          <div>
          </div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. janedoe@protrack.com"
            className="w-full px-5 py-4 text-base bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 shadow-sm font-medium"
          />
        </div>
        </div>

          {/* Form Actions */}
          <div className="flex justify-end items-center gap-6 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="text-base font-bold text-gray-500 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-10 py-4 text-base font-bold text-white bg-[#1A1C1E] rounded-2xl flex items-center gap-2 hover:bg-black transition-all active:scale-95 shadow-lg shadow-gray-200"
            >
              Proceed
              <ArrowRight size={20} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateDepartmentForm;