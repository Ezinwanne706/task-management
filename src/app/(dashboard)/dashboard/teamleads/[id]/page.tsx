'use client';  

import { useParams, useRouter } from 'next/navigation';
import LeadsDetails from '@/components/teamleads/LeadsDetails/LeadsDetails';

function Page() {
  const { id } = useParams();  
  const router = useRouter();  

  return (
    <LeadsDetails
      leadId={Number(id)}  
      onClose={() => router.back()}  
    />
  );
}

export default Page;