"use client";
import { HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "How do I reset my password?",
    answer: "Navigate to Settings > Security. Enter your current password and your new desired password, then click Update Password."
  },
  {
    question: "Can I manage multiple projects?",
    answer: "Yes, use the 'Project' tab in the sidebar to create new projects or switch between existing ones."
  },
  {
    question: "How do I invite team members?",
    answer: "Go to Team Leads in the dashboard. Click on 'Invite' and enter the email address of the team lead or member."
  },
  {
    question: "Is there a mobile app?",
    answer: "Currently, our dashboard is fully responsive for mobile browsers. A dedicated app is in our 2026 roadmap."
  },
  {
    question: "How is my data secured?",
    answer: "We use industry-standard AES-256 encryption for all stored data and SSL for data in transit."
  },
  {
    question: "Can I export my reports?",
    answer: "Yes, every report section has an 'Export' button that allows you to download data in CSV or PDF format."
  }
  ,
  {
    question: "Can I disable my account?",
    answer: "At the moment, accounts can only be disabled by super admins."
  },
  {
    question: "Is this currently open to people outside the organisation?",
    answer: "Protrack is only for Redtech staff at the moment."
  },
  {
    question: "How do you confirm a task is actually complete?",
    answer: "Users are able to modify the status of uploaded tasks."
  }
];

export default function FaqSection() {
  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex items-center gap-2 text-blue-600 mb-2">
        <HelpCircle size={20} />
        <h3 className="font-bold text-gray-900 tracking-tight">Frequently Asked Questions</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {faqs.map((faq, index) => (
          <div 
            key={index} 
            className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm 
                       transition-all duration-300 ease-out
                       hover:scale-105 hover:shadow-xl hover:border-blue-200 hover:z-10 
                       cursor-default group"
          >
           
            <h4 className="font-bold text-gray-900 text-base mb-3 group-hover:text-blue-600 transition-colors">
              {faq.question}
            </h4>
            <p className="text-sm text-gray-500 leading-relaxed">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}