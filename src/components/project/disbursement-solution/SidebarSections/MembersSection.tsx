// app/projects/disbursement-solution/components/SidebarSections/MembersSection.tsx
import { Member } from '../types';

export default function MembersSection() {
  const members: Member[] = [
    { name: 'Bukola Alawiye', role: 'Lead, Product Development', avatar: 'https://i.pravatar.cc/100?u=bukola' },
    { name: 'Chinedum Odii', role: 'Lead, IT Innovation', avatar: 'https://i.pravatar.cc/100?u=chinedu' },
    { name: 'Odulu Amos', role: 'Lead, MCC', avatar: 'https://i.pravatar.cc/100?u=amos' },
    { name: 'Ugo Umeseaka', role: 'Chief Operating Officer', avatar: 'https://i.pravatar.cc/100?u=ugo' },
  ];

  return (
    <div className="py-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">Members</h3>

      <div className="space-y-6">
        {members.map((member, index) => (
          <div key={index} className="flex items-center gap-3">
            <img 
              src={member.avatar} 
              alt={member.name} 
              className="h-10 w-10 rounded-full object-cover" 
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-normal text-gray-900">{member.name}</p>
              <p className="text-xs text-gray-500">{member.role}</p>
            </div>
          </div>
        ))}
      </div>

      <button className="mt-6 flex items-center gap-2 group">
        <span className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold border-2 border-white">
          +5
        </span>
        <span className="text-sm font-bold text-blue-600 group-hover:underline">
          See All Members
        </span>
      </button>
    </div>
  );
}