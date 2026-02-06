// src/components/project/ProjectForm/CreateProject.tsx
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Check, X, Calendar, CheckCircle } from 'lucide-react';
import { mockLeads } from '../../teamleads/MockData';

interface FormData {
  projectName: string;
  description: string;
  deadline: string;
  priority: string;
  teamLeads: string[];
}

export default function CreateProject() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    projectName: '',
    description: '',
    deadline: '',
    priority: '',
    teamLeads: [],
  });
  const [searchQuery, setSearchQuery] = useState('');
  const deadlineInputRef = useRef<HTMLInputElement>(null);

  const steps = [
    { id: 1, title: 'Project Information' },
    { id: 2, title: 'Add Members' },
    { id: 3, title: 'Review & Confirm' },
  ];

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.projectName || !formData.deadline || !formData.priority) {
        alert('Please fill in all required fields: Project Name, Deadline, and Priority.');
        return;
      }
    } else if (currentStep === 2) {
      if (formData.teamLeads.length === 0) {
        alert('Please select at least one team lead.');
        return;
      }
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggleTeamLead = (email: string) => {
    if (formData.teamLeads.includes(email)) {
      setFormData(prev => ({
        ...prev,
        teamLeads: prev.teamLeads.filter(lead => lead !== email),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        teamLeads: [...prev.teamLeads, email],
      }));
    }
  };

  const handleRemoveTeamLead = (email: string) => {
    setFormData(prev => ({
      ...prev,
      teamLeads: prev.teamLeads.filter(lead => lead !== email),
    }));
  };

  const handleCancel = () => {
    
    setFormData({
      projectName: '',
      description: '',
      deadline: '',
      priority: '',
      teamLeads: [],
    });
    setCurrentStep(1);
  };

  const handleSubmit = () => {
    
    console.log('Form submitted:', formData);
    
    router.push('/dashboard/project/project');
  };

  const filteredLeads = mockLeads.filter(lead =>
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCalendarClick = () => {
    if (deadlineInputRef.current) {
      deadlineInputRef.current.showPicker?.() || deadlineInputRef.current.click();
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="border border-gray-200 bg-gray-200 p-4">
              <div className="flex items-center mb-2">
                <img
                  src="/Page Facing Up.svg" 
                  alt="Add Members"
                  className="w-10 h-10 mr-4 flex-shrink-0"
                />
                <h2 className="text-2xl font-bold text-gray-900">Project Details</h2>
              </div>
              <p className="text-sm text-gray-600">Fill in the basic details that describe your project. You can always update later.</p>
            </div>

            <div className="space-y-6">
              <div>
                <label htmlFor="projectName" className="block text-sm font-medium text-gray-700">
                  Project Name 
                </label>
                <input
                  type="text"
                  id="projectName"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">
                    Deadline 
                  </label>
                  <div className="relative">
                    <input
                      ref={deadlineInputRef}
                      type="date"
                      id="deadline"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      placeholder="Select Due Date"
                      className="mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={handleCalendarClick}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600"
                    >
                      <Calendar className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                    Priority 
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    required
                  >
                    <option value="">Select Priority</option>
                    <option value="low">Low</option>
                    <option value="mid">Mid</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="border border-gray-200 bg-gray-200 p-4">
              <div className="flex items-center mb-2">
                <img
                  src="/Busts in Silhouette.svg" 
                  alt="Add Members"
                  className="w-10 h-10 mr-4 flex-shrink-0"
                />
                <h2 className="text-2xl font-bold text-gray-900">Add Members</h2>
              </div>
              <p className="text-sm text-gray-600">Invite other leads who will be working on this project.</p>
            </div>
            <div>
              <input
                type="text"
                placeholder="Search team leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-3"
              />
              {formData.teamLeads.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {formData.teamLeads.map((email) => {
                    const lead = mockLeads.find(l => l.email === email);
                    return (
                      <div key={email} className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm">
                        <img
                          src={lead?.image}
                          alt={lead?.name}
                          className="w-5 h-5 rounded-full mr-2"
                        />
                        <span className="text-gray-700">{lead?.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTeamLead(email)}
                          className="ml-2 text-gray-500 hover:text-gray-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="mt-4">
                <div className="flex justify-between px-3 py-2 font-medium text-gray-700 border-b border-gray-300">
                  <span>Name</span>
                  <span>Department</span>
                </div>
                <div className="space-y-2">
                  {filteredLeads.map((lead) => (
                    <div key={lead.id} className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.teamLeads.includes(lead.email)}
                          onChange={() => handleToggleTeamLead(lead.email)}
                          className="mr-2"
                        />
                        <img
                          src={lead.image}
                          alt={lead.name}
                          className="w-8 h-8 rounded-full mr-2"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                          <p className="text-sm text-gray-500">{lead.email}</p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-700">{lead.department}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="border border-gray-200 bg-gray-200 p-4">
              <div className="flex items-center mb-2">
                <CheckCircle className="w-10 h-10 mr-4 flex-shrink-0 text-gray-600" />
                <h2 className="text-2xl font-bold text-gray-900">Review & Confirm</h2>
              </div>
              <p className="text-sm text-gray-600">Review and confirm project details and team leads.</p>
            </div>
            <div className="rounded-lg border border-gray-300 p-6 bg-gray-50">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Project Details</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Project Name</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formData.projectName}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Priority</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formData.priority}</dd>
                </div>
                {formData.description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">{formData.description}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Deadline</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formData.deadline}</dd>
                </div>
              </dl>
            </div>
            {formData.teamLeads.length > 0 && (
              <div className="rounded-lg border border-gray-300 p-6 bg-gray-50">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Team Leads</h3>
                <ul className="space-y-2">
                  {formData.teamLeads.map((email) => {
                    const lead = mockLeads.find(l => l.email === email);
                    return (
                      <li key={email} className="text-sm text-gray-900">{lead?.name} ({email})</li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col lg:flex-row h-full">
        
        <div className="lg:w-1/4 p-6">
          <nav aria-label="Progress">
            <ol className="space-y-4">
              {steps.map((step, stepIdx) => (
                <li key={step.title} className="flex items-start">
                  <div className="flex-shrink-0 relative">
                    {step.id < currentStep ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600">
                        <Check className="h-5 w-5 text-white" />
                      </div>
                    ) : step.id === currentStep ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-indigo-600 bg-white">
                        <span className="text-sm font-medium text-indigo-600">{step.id}</span>
                      </div>
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white">
                        <span className="text-sm font-medium text-gray-500">{step.id}</span>
                      </div>
                    )}
                 
                    {stepIdx < steps.length - 1 && (
                      <div className="absolute top-8 left-4 w-px h-8 border-l-2 border-dotted border-gray-300"></div>
                    )}
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className={`text-sm font-medium ${step.id <= currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>
                      {step.title}
                    </p>
                    <p className="text-sm text-gray-500">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Form Content */}
        <div className="flex-1 p-6">
          <form className="space-y-6">
            {renderStepContent()}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 1}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                {currentStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800"
                  >
                    Proceed
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-black"
                  >
                    Submit
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}