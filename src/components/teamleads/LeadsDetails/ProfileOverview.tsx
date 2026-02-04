'use client';

import React, { useState } from 'react';
import { Copy, MapPin } from 'lucide-react';  // Removed X since close button is removed

interface Lead {
  id: number;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
  email: string;
  phone: string;
  state: string;
  country: string;
}

interface ProfileOverviewProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: (view: string) => void;
}

const ProfileOverview: React.FC<ProfileOverviewProps> = ({ lead, onClose, setCurrentView }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Removed h1 and lead info div (now in parent) */}
      
      {/* Contact Info header and bordered div (starts immediately after buttons) */}
      <h2 className="text-xl font-semibold mb-4">Contact Info</h2>
      <div className="border border-gray-300 rounded-lg p-4 bg-white">
        <div className="space-y-4">
          <div>
            <p className="text-gray-600"><strong>Email:</strong></p>
            <div className="relative inline-block">
              <span className="cursor-pointer hover:text-gray-800">{lead.email}</span>
              <button
                onClick={() => copyToClipboard(lead.email, 'email')}
                className="absolute left-full ml-2 opacity-0 hover:opacity-100 transition-opacity duration-200"
                title="Copy to clipboard"
              >
                <Copy className="h-4 w-4 text-gray-500 hover:text-gray-700" />
              </button>
            </div>
            {copiedField === 'email' && <span className="ml-2 text-green-600 text-sm">Copied!</span>}
          </div>
          
          <div>
            <p className="text-gray-600"><strong>Phone Number:</strong></p>
            <div className="relative inline-block">
              <span className="cursor-pointer hover:text-gray-800">{lead.phone}</span>
              <button
                onClick={() => copyToClipboard(lead.phone, 'phone')}
                className="absolute left-full ml-2 opacity-0 hover:opacity-100 transition-opacity duration-200"
                title="Copy to clipboard"
              >
                <Copy className="h-4 w-4 text-gray-500 hover:text-gray-700" />
              </button>
            </div>
            {copiedField === 'phone' && <span className="ml-2 text-green-600 text-sm">Copied!</span>}
          </div>
          
          <div>
            <MapPin className="inline h-4 w-4 mr-1 text-gray-600" />
            <span className="text-gray-600">{lead.state}, {lead.country}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileOverview;