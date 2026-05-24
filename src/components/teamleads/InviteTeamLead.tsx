'use client';

import React, { useState, useEffect } from 'react';
import { useInviteTeamLead } from '@/actions/invite/hooks/useInviteTeamLead';
import { getRolesAction } from '@/actions/roles/getRolesAction';
import CreateRoleModal from '@/components/roles/CreateRoleModal';
import CreateDepartmentModal from '@/components/departments/CreateDepartmentModal';
import Image from 'next/image';
import { Loader2, AlertCircle, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import Cookies from 'js-cookie';
import { getDepartmentsAction } from '@/actions/department/getDepartmentsAction';
import { resendUserInvite } from '@/actions/invite/resendUserInvite';

interface InviteLeadProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    inviteData?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phoneNumber: string;
        userType: string;
        departmentId: string;
        roleId: string;
    } | null;
}

interface Department {
    id: string;
    name: string;
    description?: string;
}

interface Role {
    id: string;
    name: string;
    organizationId: string;
}

const USER_TYPES = [
    { value: 'MANAGEMENTSTAFF', label: 'Management Staff' },
    { value: 'TEAMLEAD', label: 'Team Lead' },
];

const formatPhoneNumber = (phone: string): string => {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0') && cleaned.length === 10) {
        return '+234' + cleaned.slice(1);
    }
    if (cleaned.startsWith('234') && cleaned.length === 12) {
        return '+' + cleaned;
    }
    if (phone.startsWith('+') && phone.length >= 10) {
        return phone.replace(/\s/g, '');
    }
    if (cleaned.length === 10 && !cleaned.startsWith('0')) {
        return '+234' + cleaned;
    }
    if (!phone.startsWith('+')) {
        return '+' + cleaned;
    }
    return phone.replace(/\s/g, '');
};

const InviteLead: React.FC<InviteLeadProps> = ({
    isOpen,
    onClose,
    onSuccess,
    inviteData
}) => {
    const { showToast } = useToast();
    const isEditing = !!inviteData;
    
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        userType: '',
        departmentId: '',
        roleId: '',
    });

    const [departments, setDepartments] = useState<Department[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [inviteError, setInviteError] = useState<string | null>(null);
    const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
    const [showCreateDepartmentModal, setShowCreateDepartmentModal] = useState(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(0);
      
      const PAGE_SIZE = 10; 

    const { inviteLead } = useInviteTeamLead();
    const [isOtherRole, setIsOtherRole] = useState(false);
    const [customRoleName, setCustomRoleName] = useState('');

    
const getOrganizationId = (): string | undefined => {
    const orgId = Cookies.get('organizationId');
    return orgId;
};

    const loadData = async () => {
        setLoadingData(true);
        try {
            const orgId = getOrganizationId();
            console.log('📡 Loading data for organization:', orgId);

            const [deptsResult, rolesResult] = await Promise.all([
                getDepartmentsAction({
                    organizationId: orgId, 
          currentPage: currentPage, 
          pageSize: PAGE_SIZE,
                }),
                getRolesAction({
                    organizationId: orgId, 
          currentPage: currentPage, 
          pageSize: PAGE_SIZE,
                }),
            ]);

            if (deptsResult?.success) {
                setDepartments(deptsResult.data || []);
                console.log('✅ Loaded departments:', deptsResult.data?.length || 0);
            } else {
                console.error('Failed to load departments:', deptsResult?.error);
                showToast(deptsResult?.error || 'Failed to load departments', 'error');
            }

            if (rolesResult?.success) {
                setRoles(rolesResult.data || []);
                console.log('✅ Loaded roles:', rolesResult.data?.length || 0);
            } else {
                console.error('Failed to load roles:', rolesResult?.error);
                showToast(rolesResult?.error || 'Failed to load roles', 'error');
            }
        } catch (err) {
            console.error('Failed to load data:', err);
            showToast('Failed to load departments or roles', 'error');
        } finally {
            setLoadingData(false);
        }
    };

    const handleRoleCreated = () => {
        loadData();
        setShowCreateRoleModal(false);
    };

    const handleDepartmentCreated = () => {
        loadData();
        setShowCreateDepartmentModal(false);
    };

    useEffect(() => {
        if (isOpen) {
            loadData();
            setInviteError(null);
            setIsOtherRole(false);
            setCustomRoleName('');
            
            if (inviteData) {
                setFormData({
                    firstName: inviteData.firstName || '',
                    lastName: inviteData.lastName || '',
                    email: inviteData.email || '',
                    phoneNumber: inviteData.phoneNumber || '',
                    userType: inviteData.userType || '',
                    departmentId: inviteData.departmentId || '',
                    roleId: inviteData.roleId || '',
                });
            } else {
                setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    phoneNumber: '',
                    userType: '',
                    departmentId: '',
                    roleId: '',
                });
            }
        }
    }, [isOpen, inviteData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setInviteError(null);
    };

    const handleRoleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value === 'OTHER') {
            setIsOtherRole(true);
            setFormData((prev) => ({ ...prev, roleId: '' }));
            setCustomRoleName('');
        } else {
            setIsOtherRole(false);
            setFormData((prev) => ({ ...prev, roleId: value }));
            setCustomRoleName('');
        }
        setInviteError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setInviteError(null);

        const formattedPhone = formatPhoneNumber(formData.phoneNumber);
        const phoneRegex = /^\+[1-9][0-9]{9,14}$/;
        if (!phoneRegex.test(formattedPhone)) {
            setInviteError('Please enter a valid phone number (e.g., +2348012345678 or 08012345678)');
            setIsSubmitting(false);
            return;
        }

        if (!formData.userType) {
            setInviteError('Please select a user type');
            setIsSubmitting(false);
            return;
        }

        if (!formData.departmentId) {
            setInviteError('Please select a department');
            setIsSubmitting(false);
            return;
        }

        let finalRoleId = formData.roleId;
        if (isOtherRole) {
            if (!customRoleName.trim()) {
                setInviteError('Please enter a custom role name');
                setIsSubmitting(false);
                return;
            }
            setInviteError('Please use the "Create New" button to add a new role, then select it from the dropdown');
            setIsSubmitting(false);
            return;
        }

        if (!finalRoleId) {
            setInviteError('Please select a role');
            setIsSubmitting(false);
            return;
        }

        try {
            let result;
            if (isEditing && inviteData?.id) {
                result = await resendUserInvite({
                    invitationId: inviteData.id,
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phoneNumber: formattedPhone,
                    departmentId: formData.departmentId as any,
                    roleId: finalRoleId,
                });
                
                // standardizing structure for custom response resolution
                if (result && !result.error) {
                    result = { success: true };
                }
            } else {
                result = await inviteLead({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phoneNumber: formattedPhone,
                    userType: formData.userType,
                    departmentId: formData.departmentId,
                    roleId: finalRoleId,
                });
            }

            if (result?.success) {
                setShowSuccess(true);
                showToast(isEditing ? 'Invitation updated successfully!' : 'Invitation sent successfully!', 'success');
                
                setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    phoneNumber: '',
                    userType: '',
                    departmentId: '',
                    roleId: '',
                });
                setIsOtherRole(false);
                setCustomRoleName('');

                onSuccess?.();

                setTimeout(() => {
                    setShowSuccess(false);
                    onClose();
                }, 2000);
            } else if (result?.error) {
                setInviteError(result.error);
                showToast(result.error, 'error');
            }
        } catch (err: any) {
            console.error('Failed to process invitation:', err);
            const errorMsg = err.message || 'Failed to process invitation';
            setInviteError(errorMsg);
            showToast(errorMsg, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phoneNumber: '',
            userType: '',
            departmentId: '',
            roleId: '',
        });
        setIsOtherRole(false);
        setCustomRoleName('');
        setInviteError(null);
        onClose();
    };

    return (
        <>
            {showSuccess && (
                <div className='fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-110 text-sm'>
                    {isEditing ? 'Invitation updated successfully!' : 'Invitation sent successfully!'}
                </div>
            )}

            <CreateDepartmentModal
                isOpen={showCreateDepartmentModal}
                onClose={() => setShowCreateDepartmentModal(false)}
                onSuccess={handleDepartmentCreated}
            />

            <CreateRoleModal
                isOpen={showCreateRoleModal}
                onClose={() => setShowCreateRoleModal(false)}
                onSuccess={handleRoleCreated}
            />

            {isOpen && (
                <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-90 backdrop-blur-sm'>
                    <div className='bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto z-100 border-8 border-gray-200'>
                        
                        <div className='border p-6 bg-gray-50 rounded-sm mb-4'>
                            <div className='flex items-center mb-4'>
                                <Image
                                    src='/Members.svg'
                                    alt='Invite Member'
                                    width={18}
                                    height={18}
                                    className='mr-2'
                                />
                                <h2 className='text-xl font-bold text-black'>
                                    {isEditing ? 'Edit Invitation' : 'Invite Users'}
                                </h2>
                            </div>
                            <p className='text-gray-400'>
                                {isEditing 
                                    ? 'Update details, user type, role, and department information for this pending invitation.' 
                                    : 'Select user type, role, and department, then invite users to platform.'
                                }
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {inviteError && (
                                <div className='mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
                                    <AlertCircle size={16} className='mt-0.5 shrink-0' />
                                    <div>
                                        <p className='font-medium'>Submission Failed</p>
                                        <p>{inviteError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Full Name */}
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                                <div>
                                    <label className='block text-gray-700 mb-1' htmlFor='firstName'>
                                        First Name <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        id='firstName'
                                        name='firstName'
                                        placeholder='e.g. Ada'
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div>
                                    <label className='block text-gray-700 mb-1' htmlFor='lastName'>
                                        Last Name <span className='text-red-500'>*</span>
                                    </label>
                                    <input
                                        type='text'
                                        id='lastName'
                                        name='lastName'
                                        placeholder='e.g. Obi'
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className='mb-4'>
                                <label className='block text-gray-700 mb-1' htmlFor='email'>
                                    Email Address <span className='text-red-500'>*</span>
                                </label>
                                <input
                                    type='email'
                                    id='email'
                                    name='email'
                                    placeholder='e.g. adaobi@hello.com'
                                    value={formData.email}
                                    onChange={handleChange}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                    required
                                    disabled={isSubmitting}
                                />
                            </div>

                            {/* Phone Number */}
                            <div className='mb-4'>
                                <label className='block text-gray-700 mb-1' htmlFor='phoneNumber'>
                                    Phone Number <span className='text-red-500'>*</span>
                                </label>
                                <input
                                    type='tel'
                                    id='phoneNumber'
                                    name='phoneNumber'
                                    placeholder='e.g. 08012345678 or +2348012345678'
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                    required
                                    disabled={isSubmitting}
                                />
                                <p className='text-xs text-gray-400 mt-1'>
                                    Enter Nigerian number (e.g., 08012345678 or +2348012345678)
                                </p>
                            </div>

                            {/* User Type */}
                            <div className='mb-4'>
                                <label className='block text-gray-700 mb-1' htmlFor='userType'>
                                    User Type <span className='text-red-500'>*</span>
                                </label>
                                <select
                                    id='userType'
                                    name='userType'
                                    value={formData.userType}
                                    onChange={handleChange}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                    required
                                    disabled={isSubmitting || loadingData}
                                >
                                    <option value=''>Select User Type</option>
                                    {USER_TYPES.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                                <p className='text-xs text-gray-400 mt-1'>
                                    MANAGEMENTSTAFF → Management Portal | TEAMLEAD → Team Lead Portal
                                </p>
                            </div>

                            {/* ==================== DEPARTMENT SECTION ==================== */}
                            <div className='mb-4'>
                                <div className='flex justify-between items-center mb-1'>
                                    <label className='block text-gray-700' htmlFor='departmentId'>
                                        Department <span className='text-red-500'>*</span>
                                    </label>
                                </div>
                                <select
                                    id='departmentId'
                                    name='departmentId'
                                    value={formData.departmentId}
                                    onChange={handleChange}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                    required
                                    disabled={isSubmitting || loadingData}
                                >
                                    <option value=''>Select Department</option>
                                    {loadingData ? (
                                        <option disabled>Loading departments...</option>
                                    ) : (
                                        departments.map((dept) => (
                                            <option key={dept.id} value={dept.id}>
                                                {dept.name}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>

                            {/* ==================== ROLE SECTION ==================== */}
                            <div className='mb-4'>
                                <div className='flex justify-between items-center mb-1'>
                                    <label className='block text-gray-700 font-bold' htmlFor='roleId'>
                                        Role <span className='text-red-500'>*</span>
                                    </label>
                                </div>

                                <select
                                    id='roleId'
                                    name='roleId'
                                    value={isOtherRole ? 'OTHER' : formData.roleId}
                                    onChange={handleRoleSelectChange}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                    required={!isOtherRole}
                                    disabled={isSubmitting || loadingData}
                                >
                                    <option value=''>Select Role</option>
                                    {loadingData ? (
                                        <option disabled>Loading roles...</option>
                                    ) : (
                                        roles.map((role) => (
                                            <option key={role.id} value={role.id}>
                                                {role.name}
                                            </option>
                                        ))
                                    )}
                                    <option value='OTHER' className='font-bold text-blue-600'>
                                        + Other (Create new role)
                                    </option>
                                </select>

                                {isOtherRole && (
                                    <div className='mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md'>
                                        <p className='text-xs text-blue-700'>
                                            💡 To add a new role, click the <strong>"Create New"</strong> button above. 
                                            Once created, it will appear in this dropdown automatically.
                                        </p>
                                    </div>
                                )}

                                <p className='text-xs text-gray-400 mt-1'>
                                    The role determines what permissions the user will have
                                </p>
                            </div>

                            {loadingData && (
                                <div className='mb-4 p-3 bg-blue-50 text-blue-700 rounded-md text-sm flex items-center gap-2'>
                                    <Loader2 className='animate-spin' size={16} />
                                    Loading departments and roles...
                                </div>
                            )}

                            {/* Buttons */}
                            <div className='flex justify-end gap-3 pt-4 border-t'>
                                <button
                                    type='button'
                                    onClick={handleClose}
                                    className='px-4 py-2 border-gray-300 text-gray-700 border-2 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50'
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type='submit'
                                    className='px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50 flex items-center gap-2'
                                    disabled={
                                        isSubmitting ||
                                        loadingData ||
                                        !formData.firstName ||
                                        !formData.lastName ||
                                        !formData.email ||
                                        !formData.phoneNumber ||
                                        !formData.userType ||
                                        !formData.departmentId ||
                                        (!isOtherRole && !formData.roleId)
                                    }
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className='animate-spin h-4 w-4' /> {isEditing ? 'Updating...' : 'Sending...'}
                                        </>
                                    ) : (
                                        isEditing ? 'Update Invitation' : 'Send Invitation'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default InviteLead;
// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useInviteTeamLead } from '@/actions/invite/hooks/useInviteTeamLead';
// import { getRolesAction } from '@/actions/roles/getRolesAction';
// import CreateRoleModal from '@/components/roles/CreateRoleModal';
// import CreateDepartmentModal from '@/components/departments/CreateDepartmentModal';
// import Image from 'next/image';
// import { Loader2, AlertCircle, Plus } from 'lucide-react';
// import { useToast } from '@/components/ui/toast';
// import Cookies from 'js-cookie';
// import { getDepartmentsAction } from '@/actions/department/getDepartmentsAction';

// interface InviteLeadProps {
//     isOpen: boolean;
//     onClose: () => void;
//     onSuccess?: () => void;
// }

// interface Department {
//     id: string;
//     name: string;
//     description?: string;
// }

// interface Role {
//     id: string;
//     name: string;
//     organizationId: string;
// }

// const USER_TYPES = [
//     { value: 'MANAGEMENTSTAFF', label: 'Management Staff' },
//     { value: 'TEAMLEAD', label: 'Team Lead' },
// ];

// const formatPhoneNumber = (phone: string): string => {
//     let cleaned = phone.replace(/\D/g, '');
//     if (cleaned.startsWith('0') && cleaned.length === 10) {
//         return '+234' + cleaned.slice(1);
//     }
//     if (cleaned.startsWith('234') && cleaned.length === 12) {
//         return '+' + cleaned;
//     }
//     if (phone.startsWith('+') && phone.length >= 10) {
//         return phone.replace(/\s/g, '');
//     }
//     if (cleaned.length === 10 && !cleaned.startsWith('0')) {
//         return '+234' + cleaned;
//     }
//     if (!phone.startsWith('+')) {
//         return '+' + cleaned;
//     }
//     return phone.replace(/\s/g, '');
// };

// const InviteLead: React.FC<InviteLeadProps> = ({
//     isOpen,
//     onClose,
//     onSuccess,
// }) => {
//     const { showToast } = useToast();
    
//     const [formData, setFormData] = useState({
//         firstName: '',
//         lastName: '',
//         email: '',
//         phoneNumber: '',
//         userType: '',
//         departmentId: '',
//         roleId: '',
//     });

//     const [departments, setDepartments] = useState<Department[]>([]);
//     const [roles, setRoles] = useState<Role[]>([]);
//     const [loadingData, setLoadingData] = useState(false);
//     const [showSuccess, setShowSuccess] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [inviteError, setInviteError] = useState<string | null>(null);
//     const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
//     const [showCreateDepartmentModal, setShowCreateDepartmentModal] = useState(false);

//     const { inviteLead } = useInviteTeamLead();
//     const [isOtherRole, setIsOtherRole] = useState(false);
//     const [customRoleName, setCustomRoleName] = useState('');

//     const getOrganizationId = (): string => {
//         const orgId = Cookies.get('organizationId');
//         return orgId || 'O-8MK40T3K62';
//     };

//     const loadData = async () => {
//         setLoadingData(true);
//         try {
//             const orgId = getOrganizationId();
//             console.log('📡 Loading data for organization:', orgId);

//             const [deptsResult, rolesResult] = await Promise.all([
//                 getDepartmentsAction({
//                     organizationId: orgId,
//                     pageSize: 100
//                 }),
//                 getRolesAction({
//                     organizationId: orgId,
//                     pageSize: 100
//                 }),
//             ]);

//             if (deptsResult?.success) {
//                 setDepartments(deptsResult.data || []);
//                 console.log('✅ Loaded departments:', deptsResult.data?.length || 0);
//             } else {
//                 console.error('Failed to load departments:', deptsResult?.error);
//                 showToast(deptsResult?.error || 'Failed to load departments', 'error');
//             }

//             if (rolesResult?.success) {
//                 setRoles(rolesResult.data || []);
//                 console.log('✅ Loaded roles:', rolesResult.data?.length || 0);
//             } else {
//                 console.error('Failed to load roles:', rolesResult?.error);
//                 showToast(rolesResult?.error || 'Failed to load roles', 'error');
//             }
//         } catch (err) {
//             console.error('Failed to load data:', err);
//             showToast('Failed to load departments or roles', 'error');
//         } finally {
//             setLoadingData(false);
//         }
//     };

//     const handleRoleCreated = () => {
//         loadData();
//         setShowCreateRoleModal(false);
//     };

//     const handleDepartmentCreated = () => {
//         loadData();
//         setShowCreateDepartmentModal(false);
//     };

//     useEffect(() => {
//         if (isOpen) {
//             loadData();
//             setInviteError(null);
//             setIsOtherRole(false);
//             setCustomRoleName('');
//             setFormData({
//                 firstName: '',
//                 lastName: '',
//                 email: '',
//                 phoneNumber: '',
//                 userType: '',
//                 departmentId: '',
//                 roleId: '',
//             });
//         }
//     }, [isOpen]);

//     const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//         const { name, value } = e.target;
//         setFormData((prev) => ({ ...prev, [name]: value }));
//         setInviteError(null);
//     };

//     const handleRoleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//         const value = e.target.value;
//         if (value === 'OTHER') {
//             setIsOtherRole(true);
//             setFormData((prev) => ({ ...prev, roleId: '' }));
//             setCustomRoleName('');
//         } else {
//             setIsOtherRole(false);
//             setFormData((prev) => ({ ...prev, roleId: value }));
//             setCustomRoleName('');
//         }
//         setInviteError(null);
//     };

//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();
//         setIsSubmitting(true);
//         setInviteError(null);

//         const formattedPhone = formatPhoneNumber(formData.phoneNumber);
//         const phoneRegex = /^\+[1-9][0-9]{9,14}$/;
//         if (!phoneRegex.test(formattedPhone)) {
//             setInviteError('Please enter a valid phone number (e.g., +2348012345678 or 08012345678)');
//             setIsSubmitting(false);
//             return;
//         }

//         if (!formData.userType) {
//             setInviteError('Please select a user type');
//             setIsSubmitting(false);
//             return;
//         }

//         if (!formData.departmentId) {
//             setInviteError('Please select a department');
//             setIsSubmitting(false);
//             return;
//         }

//         let finalRoleId = formData.roleId;
//         if (isOtherRole) {
//             if (!customRoleName.trim()) {
//                 setInviteError('Please enter a custom role name');
//                 setIsSubmitting(false);
//                 return;
//             }
//             setInviteError('Please use the "Create New" button to add a new role, then select it from the dropdown');
//             setIsSubmitting(false);
//             return;
//         }

//         if (!finalRoleId) {
//             setInviteError('Please select a role');
//             setIsSubmitting(false);
//             return;
//         }

//         try {
//             const result = await inviteLead({
//                 firstName: formData.firstName,
//                 lastName: formData.lastName,
//                 email: formData.email,
//                 phoneNumber: formattedPhone,
//                 userType: formData.userType,
//                 departmentId: formData.departmentId,
//                 roleId: finalRoleId,
//             });

//             if (result?.success) {
//                 setShowSuccess(true);
//                 showToast('Invitation sent successfully!', 'success');
                
//                 setFormData({
//                     firstName: '',
//                     lastName: '',
//                     email: '',
//                     phoneNumber: '',
//                     userType: '',
//                     departmentId: '',
//                     roleId: '',
//                 });
//                 setIsOtherRole(false);
//                 setCustomRoleName('');

//                 onSuccess?.();

//                 setTimeout(() => {
//                     setShowSuccess(false);
//                     onClose();
//                 }, 2000);
//             } else if (result?.error) {
//                 setInviteError(result.error);
//                 showToast(result.error, 'error');
//             }
//         } catch (err: any) {
//             console.error('Failed to invite:', err);
//             const errorMsg = err.message || 'Failed to send invitation';
//             setInviteError(errorMsg);
//             showToast(errorMsg, 'error');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const handleClose = () => {
//         setFormData({
//             firstName: '',
//             lastName: '',
//             email: '',
//             phoneNumber: '',
//             userType: '',
//             departmentId: '',
//             roleId: '',
//         });
//         setIsOtherRole(false);
//         setCustomRoleName('');
//         setInviteError(null);
//         onClose();
//     };

//     return (
//         <>
//             {showSuccess && (
//                 <div className='fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-110 text-sm'>
//                     Invitation sent successfully!
//                 </div>
//             )}

//             <CreateDepartmentModal
//                 isOpen={showCreateDepartmentModal}
//                 onClose={() => setShowCreateDepartmentModal(false)}
//                 onSuccess={handleDepartmentCreated}
//             />

//             <CreateRoleModal
//                 isOpen={showCreateRoleModal}
//                 onClose={() => setShowCreateRoleModal(false)}
//                 onSuccess={handleRoleCreated}
//             />

//             {isOpen && (
//                 <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-90 backdrop-blur-sm'>
//                     <div className='bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto z-100 border-8 border-gray-200'>
                        
//                         <div className='border p-6 bg-gray-50 rounded-sm mb-4'>
//                             <div className='flex items-center mb-4'>
//                                 <Image
//                                     src='/Members.svg'
//                                     alt='Invite Member'
//                                     width={18}
//                                     height={18}
//                                     className='mr-2'
//                                 />
//                                 <h2 className='text-xl font-bold text-black'>
//                                     Invite Users
//                                 </h2>
//                             </div>
//                             <p className='text-gray-400'>
//                                 Select user type, role, and department, then invite users to platform.
//                             </p>
//                         </div>

//                         <form onSubmit={handleSubmit}>
//                             {inviteError && (
//                                 <div className='mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
//                                     <AlertCircle size={16} className='mt-0.5 shrink-0' />
//                                     <div>
//                                         <p className='font-medium'>Invitation Failed</p>
//                                         <p>{inviteError}</p>
//                                     </div>
//                                 </div>
//                             )}

//                             {/* Full Name */}
//                             <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
//                                 <div>
//                                     <label className='block text-gray-700 mb-1' htmlFor='firstName'>
//                                         First Name <span className='text-red-500'>*</span>
//                                     </label>
//                                     <input
//                                         type='text'
//                                         id='firstName'
//                                         name='firstName'
//                                         placeholder='e.g. Ada'
//                                         value={formData.firstName}
//                                         onChange={handleChange}
//                                         className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                         required
//                                         disabled={isSubmitting}
//                                     />
//                                 </div>
//                                 <div>
//                                     <label className='block text-gray-700 mb-1' htmlFor='lastName'>
//                                         Last Name <span className='text-red-500'>*</span>
//                                     </label>
//                                     <input
//                                         type='text'
//                                         id='lastName'
//                                         name='lastName'
//                                         placeholder='e.g. Obi'
//                                         value={formData.lastName}
//                                         onChange={handleChange}
//                                         className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                         required
//                                         disabled={isSubmitting}
//                                     />
//                                 </div>
//                             </div>

//                             {/* Email */}
//                             <div className='mb-4'>
//                                 <label className='block text-gray-700 mb-1' htmlFor='email'>
//                                     Email Address <span className='text-red-500'>*</span>
//                                 </label>
//                                 <input
//                                     type='email'
//                                     id='email'
//                                     name='email'
//                                     placeholder='e.g. adaobi@hello.com'
//                                     value={formData.email}
//                                     onChange={handleChange}
//                                     className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                     required
//                                     disabled={isSubmitting}
//                                 />
//                             </div>

//                             {/* Phone Number */}
//                             <div className='mb-4'>
//                                 <label className='block text-gray-700 mb-1' htmlFor='phoneNumber'>
//                                     Phone Number <span className='text-red-500'>*</span>
//                                 </label>
//                                 <input
//                                     type='tel'
//                                     id='phoneNumber'
//                                     name='phoneNumber'
//                                     placeholder='e.g. 08012345678 or +2348012345678'
//                                     value={formData.phoneNumber}
//                                     onChange={handleChange}
//                                     className='w-full px-3 py-2 border border-gray-300 rounded-md text-black caret-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                     required
//                                     disabled={isSubmitting}
//                                 />
//                                 <p className='text-xs text-gray-400 mt-1'>
//                                     Enter Nigerian number (e.g., 08012345678 or +2348012345678)
//                                 </p>
//                             </div>

//                             {/* User Type */}
//                             <div className='mb-4'>
//                                 <label className='block text-gray-700 mb-1' htmlFor='userType'>
//                                     User Type <span className='text-red-500'>*</span>
//                                 </label>
//                                 <select
//                                     id='userType'
//                                     name='userType'
//                                     value={formData.userType}
//                                     onChange={handleChange}
//                                     className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                     required
//                                     disabled={isSubmitting || loadingData}
//                                 >
//                                     <option value=''>Select User Type</option>
//                                     {USER_TYPES.map((type) => (
//                                         <option key={type.value} value={type.value}>
//                                             {type.label}
//                                         </option>
//                                     ))}
//                                 </select>
//                                 <p className='text-xs text-gray-400 mt-1'>
//                                     MANAGEMENTSTAFF → Management Portal | TEAMLEAD → Team Lead Portal
//                                 </p>
//                             </div>

//                             {/* ==================== DEPARTMENT SECTION ==================== */}
//                             <div className='mb-4'>
//                                 <div className='flex justify-between items-center mb-1'>
//                                     <label className='block text-gray-700' htmlFor='departmentId'>
//                                         Department <span className='text-red-500'>*</span>
//                                     </label>
//                                     {/* <button
//                                         type="button"   // ← FIXED: Important!
//                                         onClick={() => setShowCreateDepartmentModal(true)}
//                                         className='text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1'
//                                         disabled={isSubmitting || loadingData}
//                                     >
//                                         <Plus size={12} />
//                                         Create New
//                                     </button> */}
//                                 </div>
//                                 <select
//                                     id='departmentId'
//                                     name='departmentId'
//                                     value={formData.departmentId}
//                                     onChange={handleChange}
//                                     className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                     required
//                                     disabled={isSubmitting || loadingData}
//                                 >
//                                     <option value=''>Select Department</option>
//                                     {loadingData ? (
//                                         <option disabled>Loading departments...</option>
//                                     ) : (
//                                         departments.map((dept) => (
//                                             <option key={dept.id} value={dept.id}>
//                                                 {dept.name}
//                                             </option>
//                                         ))
//                                     )}
//                                 </select>
//                             </div>

//                             {/* ==================== ROLE SECTION ==================== */}
//                             <div className='mb-4'>
//                                 <div className='flex justify-between items-center mb-1'>
//                                     <label className='block text-gray-700 font-bold' htmlFor='roleId'>
//                                         Role <span className='text-red-500'>*</span>
//                                     </label>
//                                     {/* <button
//                                         type="button"   // ← FIXED: Important!
//                                         onClick={() => setShowCreateRoleModal(true)}
//                                         className='text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1'
//                                         disabled={isSubmitting || loadingData}
//                                     >
//                                         <Plus size={12} />
//                                         Create New
//                                     </button> */}
//                                 </div>

//                                 <select
//                                     id='roleId'
//                                     name='roleId'
//                                     value={isOtherRole ? 'OTHER' : formData.roleId}
//                                     onChange={handleRoleSelectChange}
//                                     className='w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-2 focus:ring-blue-500 focus:border-transparent'
//                                     required={!isOtherRole}
//                                     disabled={isSubmitting || loadingData}
//                                 >
//                                     <option value=''>Select Role</option>
//                                     {loadingData ? (
//                                         <option disabled>Loading roles...</option>
//                                     ) : (
//                                         roles.map((role) => (
//                                             <option key={role.id} value={role.id}>
//                                                 {role.name}
//                                             </option>
//                                         ))
//                                     )}
//                                     <option value='OTHER' className='font-bold text-blue-600'>
//                                         + Other (Create new role)
//                                     </option>
//                                 </select>

//                                 {isOtherRole && (
//                                     <div className='mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md'>
//                                         <p className='text-xs text-blue-700'>
//                                             💡 To add a new role, click the <strong>"Create New"</strong> button above. 
//                                             Once created, it will appear in this dropdown automatically.
//                                         </p>
//                                     </div>
//                                 )}

//                                 <p className='text-xs text-gray-400 mt-1'>
//                                     The role determines what permissions the user will have
//                                 </p>
//                             </div>

//                             {loadingData && (
//                                 <div className='mb-4 p-3 bg-blue-50 text-blue-700 rounded-md text-sm flex items-center gap-2'>
//                                     <Loader2 className='animate-spin' size={16} />
//                                     Loading departments and roles...
//                                 </div>
//                             )}

//                             {/* Buttons */}
//                             <div className='flex justify-end gap-3 pt-4 border-t'>
//                                 <button
//                                     type='button'
//                                     onClick={handleClose}
//                                     className='px-4 py-2 border-gray-300 text-gray-700 border-2 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50'
//                                     disabled={isSubmitting}
//                                 >
//                                     Cancel
//                                 </button>
//                                 <button
//                                     type='submit'
//                                     className='px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50 flex items-center gap-2'
//                                     disabled={
//                                         isSubmitting ||
//                                         loadingData ||
//                                         !formData.firstName ||
//                                         !formData.lastName ||
//                                         !formData.email ||
//                                         !formData.phoneNumber ||
//                                         !formData.userType ||
//                                         !formData.departmentId ||
//                                         (!isOtherRole && !formData.roleId)
//                                     }
//                                 >
//                                     {isSubmitting ? (
//                                         <>
//                                             <Loader2 className='animate-spin h-4 w-4' /> Sending...
//                                         </>
//                                     ) : (
//                                         'Send Invitation'
//                                     )}
//                                 </button>
//                             </div>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </>
//     );
// };

// export default InviteLead;