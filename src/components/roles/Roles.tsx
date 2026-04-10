'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ShieldCheck, 
  UserPlus, 
  Building2, 
  FolderPlus, 
  Trash2, 
  Eye, 
  UserCog, 
  CheckCircle2,
  ArrowRight,
  Edit3,
  Search,
  ChevronLeft,
  Lock,
  Unlock
} from 'lucide-react';


interface Permission {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface Role {
  id: string;
  name: string;
  createdBy: string;
  dateCreated: string;
  permissions: string[];
}

const PERMISSIONS: Permission[] = [
  { id: 'can_create_role', label: 'Create Roles', description: 'Define new roles and permission sets.', icon: <ShieldCheck size={20} className="text-blue-500" /> },
  { id: 'can_assign_role', label: 'Assign Roles', description: 'Assign roles to team members.', icon: <UserCog size={20} className="text-purple-500" /> },
  { id: 'can_invite_user', label: 'Invite Users', description: 'Send invitations to new team members.', icon: <UserPlus size={20} className="text-green-500" /> },
  { id: 'can_create_department', label: 'Create Departments', description: 'Manage and create organizational departments.', icon: <Building2 size={20} className="text-orange-500" /> },
  { id: 'can_create_projects', label: 'Create Projects', description: 'Initiate new projects and workspaces.', icon: <FolderPlus size={20} className="text-indigo-500" /> },
  { id: 'can_delete_role', label: 'Delete Roles', description: 'Removal of existing roles from the system.', icon: <Trash2 size={20} className="text-red-500" /> },
  { id: 'can_view_performance', label: 'View Performance', description: 'Access tasks and metrics of other users.', icon: <Eye size={20} className="text-teal-500" /> }
];

const RoleManagement = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [view, setView] = useState<'table' | 'form'>('form');
  const [roleName, setRoleName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [isEditable, setIsEditable] = useState(true);

  useEffect(() => {
    if (roles.length > 0 && !editingRoleId) {
      setView('table');
    }
  }, [roles.length]);

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingRoleId) {
      setRoles(prev => prev.map(r => r.id === editingRoleId ? { ...r, name: roleName, permissions: selectedPermissions } : r));
    } else {
      const newRole: Role = {
        id: Math.random().toString(36).substr(2, 9),
        name: roleName,
        createdBy: 'Admin User',
        dateCreated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        permissions: selectedPermissions
      };
      setRoles([newRole, ...roles]);
    }

    resetForm();
    setView('table');
  };

  const handleEdit = (role: Role) => {
    setEditingRoleId(role.id);
    setRoleName(role.name);
    setSelectedPermissions(role.permissions);
    setIsEditable(false); 
    setView('form');
  };

  const resetForm = () => {
    setRoleName('');
    setSelectedPermissions([]);
    setEditingRoleId(null);
    setIsEditable(true);
  };

  const togglePermission = (id: string) => {
    if (!isEditable) return;
    setSelectedPermissions(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  if (view === 'form') {
    return (
      <div className="max-w-6xl mx-auto px-6  animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center mb-8">
            <button 
                onClick={() => setView('table')}
                className={`flex items-center gap-2 text-gray-500 font-bold hover:text-black transition-colors ${roles.length === 0 ? 'invisible' : ''}`}
            >
                <ChevronLeft size={20} /> Back to Roles
            </button>
            
            {editingRoleId && (
                <button 
                    onClick={() => setIsEditable(!isEditable)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${isEditable ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}
                >
                    {isEditable ? <Lock size={16} /> : <Unlock size={16} />}
                    {isEditable ? 'Lock for Viewing' : 'Enable Editing'}
                </button>
            )}
        </div>

        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {editingRoleId ? `Manage: ${roleName}` : 'Create New Role'}
          </h1>
          <p className="text-gray-500 mt-2 font-medium">
            {isEditable ? 'Define the abilities for this user role.' : 'Viewing current role abilities (Locked).'}
          </p>
        </div>

        <form onSubmit={handleSaveRole} className="space-y-8">
          <div className="bg-white p-8 border border-gray-200 rounded-[2.5rem] shadow-sm">
  <label className="block text-xl font-bold text-gray-900 mb-4">
    Role Title
  </label>
  <input
    type="text"
    required
    disabled={!isEditable}
    value={roleName}
    onChange={(e) => setRoleName(e.target.value)}
    placeholder="e.g. Management, Team Lead"
    className={`w-full max-w-md px-6 py-4 border rounded-2xl outline-none transition-all font-bold ${
      isEditable 
        ? 'bg-gray-50 border-gray-100 focus:ring-4 focus:ring-blue-50 focus:bg-white text-gray-900 placeholder:text-gray-400' 
        : 'bg-gray-100 border-transparent cursor-not-allowed text-gray-500'
    }`}
  />
</div>
          <div className="bg-white p-8 border border-gray-200 rounded-[2.5rem] shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Permissions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PERMISSIONS.map((perm) => {
                const isSelected = selectedPermissions.includes(perm.id);
                return (
                  <div
                    key={perm.id}
                    onClick={() => togglePermission(perm.id)}
                    className={`p-6 rounded-[2rem] border-2 transition-all ${
                      isSelected ? 'border-black bg-gray-50' : 'border-gray-50 bg-white'
                    } ${isEditable ? 'cursor-pointer hover:border-gray-200' : 'cursor-default opacity-80'}`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100">{perm.icon}</div>
                      {isSelected && <CheckCircle2 size={22} className="text-black" />}
                    </div>
                    <h4 className="font-bold text-gray-900">{perm.label}</h4>
                    <p className="text-xs text-gray-400 mt-1 font-medium leading-relaxed">{perm.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => setView('table')} className={`px-8 py-4 font-bold text-gray-400 ${roles.length === 0 ? 'hidden' : ''}`}>Discard</button>
            {isEditable && (
                <button type="submit" className="px-10 py-4 bg-black text-white rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                   {editingRoleId ? 'Update Role' : 'Save Role'} <ArrowRight size={20} />
                </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 font-sans animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Roles</h1>
          <p className="text-sm text-gray-500 mt-2 font-medium">Overview of created organizational roles.</p>
        </div>
        <button
          onClick={() => { resetForm(); setView('form'); }}
          className="flex items-center gap-2 px-6 py-4 bg-black text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl active:scale-95"
        >
          <Plus size={20} /> Create New Role
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
              <th className="px-10 py-6">Role Name</th>
              <th className="px-10 py-6">Created By</th>
              <th className="px-10 py-6">Date Created</th>
              <th className="px-10 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {roles.map((role) => (
              <tr key={role.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-10 py-6 font-bold text-gray-900">{role.name}</td>
                <td className="px-10 py-6 text-sm font-semibold text-gray-600">{role.createdBy}</td>
                <td className="px-10 py-6 text-sm font-semibold text-gray-600">{role.dateCreated}</td>
                <td className="px-10 py-6">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(role)} className="p-2.5 text-gray-400 hover:text-black hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-100 rounded-xl transition-all">
                      <Edit3 size={18} />
                    </button>
                    <button onClick={() => setRoles(roles.filter(r => r.id !== role.id))} className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-xl transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RoleManagement;