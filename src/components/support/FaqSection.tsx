"use client";

import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How do I reset my password?",
    answer:
      "Navigate to Settings > Security. Enter your current password and your new desired password, then click Update Password.",
  },
  {
    question: "Can I manage multiple projects?",
    answer:
      "Yes, use the 'Project' tab in the sidebar to create new projects or switch between existing ones.",
  },
  {
    question: "How do I invite team members?",
    answer:
      "Go to Team Leads in the dashboard. Click on 'Invite' and enter the email address of the team lead or member.",
  },
  {
    question: "Is there a mobile app?",
    answer:
      "Currently, our dashboard is fully responsive for mobile browsers. A dedicated app is in our 2026 roadmap.",
  },
  {
    question: "How is my data secured?",
    answer:
      "We use industry-standard AES-256 encryption for all stored data and SSL for data in transit.",
  },
  {
    question: "Can I export my reports?",
    answer:
      "Yes, every report section has an 'Export' button that allows you to download data in CSV or PDF format.",
  },
  {
    question: "Can I disable my account?",
    answer: "At the moment, accounts can only be disabled by super admins.",
  },
  {
    question: "Is this currently open to people outside the organisation?",
    answer: "Protrack is only for Redtech staff at the moment.",
  },
  {
    question: "How do you confirm a task is actually complete?",
    answer: "Users are able to modify the status of uploaded tasks.",
  },
];

export default function FaqSection() {
  return (
    <div className="space-y-6 duration-700 animate-in fade-in">
      <div className="mb-2 flex items-center gap-2 text-[var(--pt-accent)]">
        <HelpCircle size={20} />
        <h3 className="font-bold tracking-tight text-[var(--pt-text)]">
          Frequently Asked Questions
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="group cursor-default rounded-[2.5rem] border border-[var(--pt-border)] bg-[var(--pt-surface)] p-8 shadow-sm transition-all duration-300 ease-out hover:z-10 hover:scale-105 hover:border-[var(--pt-accent)] hover:shadow-xl"
          >
            <h4 className="mb-3 text-base font-bold text-[var(--pt-text)] transition-colors group-hover:text-[var(--pt-accent)]">
              {faq.question}
            </h4>
            <p className="text-sm leading-relaxed text-[var(--pt-muted)]">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
