'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import LeadsDetails from '@/components/teamleads/LeadsDetails/LeadsDetails';
import { getRolesAction } from '@/actions/roles/getAllRoles'; 

function Page() {
  const { id } = useParams();  
  const router = useRouter();  
  const [roles, setRoles] = useState<any[]>([]);

  useEffect(() => {
    async function fetchRoles() {
      // Use the imported action here
      const res = await getRolesAction();
      
      if (res?.success) {
        setRoles(res.data);
      } else {
        console.error("Failed to fetch roles:", res?.message);
      }
    }
    
    fetchRoles();
  }, []); 

  return (
    <div className="h-screen w-full bg-white">
      <LeadsDetails
        leadId={id as string}  
        onClose={() => router.back()}  
        roles={roles} 
      />
    </div>
  );
}

export default Page;