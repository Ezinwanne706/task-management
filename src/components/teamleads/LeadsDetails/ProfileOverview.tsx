'use client';

import React, { useState } from 'react';
import { Copy, MapPin, Mail, Phone, Check } from 'lucide-react';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

// Updated to match your API user object
interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  roleId?: string;
  phoneNumber?: string; // Backend uses phoneNumber
  userPoints?: number;
  // email: string;     // Commented out as requested
  // state: string;     // Commented out as requested
  // country: string;   // Commented out as requested
}

interface ProfileOverviewProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;
}

const ProfileOverview: React.FC<ProfileOverviewProps> = ({ lead, onClose, setCurrentView }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  /**
   * Defensive formatting: checks if phone exists before calling .replace()
   * to avoid the "Cannot read properties of undefined (reading 'replace')" error.
   */
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "No phone number provided";
    
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }
    return phone; 
  };

  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Contact Information</h2>
      <div className="border border-gray-300 rounded-lg p-5 bg-white shadow-sm">
        <div className="space-y-5">
          
          {/* Email Section - Commented out as backend lacks data */}
          {/* <div className="group flex items-center justify-between max-w-fit">
            <div 
              className="flex items-center cursor-pointer hover:text-blue-600 transition-colors"
              onClick={() => copyToClipboard(lead.email, 'email')}
            >
              <Mail className="h-4 w-4 mr-2 text-gray-600 shrink-0" />
              <span className="text-sm md:text-base text-gray-700">{lead.email}</span>
              
              <div className="ml-3 flex items-center">
                {copiedField === 'email' ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4 text-gray-400 md:opacity-0 md:group-hover:opacity-100 transition-opacity" />
                )}
              </div>
            </div>
            {copiedField === 'email' && <span className="ml-2 text-green-600 text-xs font-bold animate-pulse">Copied!</span>}
          </div> 
          */}
          
          {/* Phone Section - Live Data */}
          <div className="group flex items-center justify-between max-w-fit">
            <div 
              className="flex items-center cursor-pointer hover:text-blue-600 transition-colors"
              onClick={() => lead.phoneNumber && copyToClipboard(lead.phoneNumber, 'phone')}
            >
              <Phone className="h-4 w-4 mr-2 text-gray-600 shrink-0" />
              <span className="text-sm md:text-base text-gray-700">
                {formatPhoneNumber(lead.phoneNumber)}
              </span>
              
              {lead.phoneNumber && (
                <div className="ml-3 flex items-center">
                  {copiedField === 'phone' ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-gray-400 md:opacity-0 md:group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              )}
            </div>
            {copiedField === 'phone' && <span className="ml-2 text-green-600 text-xs font-bold animate-pulse">Copied!</span>}
          </div>
          
          {/* Location Section - Commented out as backend lacks data */}
          {/* <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-2 text-gray-600 shrink-0" />
            <span className="text-sm md:text-base text-gray-700">{lead.state}, {lead.country}</span>
          </div> 
          */}

        </div>
      </div>
    </div>
  );
};

export default ProfileOverview;