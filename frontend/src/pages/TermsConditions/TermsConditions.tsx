import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield } from 'lucide-react';

const sections = [
  {
    title: 'Acceptance of Terms',
    content: 'By creating an account and using the Employee Task Manager platform, you acknowledge that you have read, understood, and agree to be bound by these Terms & Conditions. If you do not agree with any part of these terms, you must discontinue use immediately.',
  },
  {
    title: 'User Responsibilities',
    content: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify the organization immediately of any unauthorized use of your account.',
  },
  {
    title: 'Account Security',
    content: 'Strong passwords are required and must be changed periodically. Sharing accounts or credentials is strictly prohibited. The organization reserves the right to suspend accounts that violate security policies.',
  },
  {
    title: 'Privacy & Data Protection',
    content: 'Your personal information is collected and processed in accordance with applicable data protection laws. We implement industry-standard security measures to protect your data from unauthorized access, alteration, or disclosure.',
  },
  {
    title: 'Employee Conduct',
    content: 'Users are expected to interact professionally and respectfully within the platform. Any form of harassment, discrimination, or misuse of the system will result in disciplinary action, including account termination.',
  },
  {
    title: 'Task Management Usage',
    content: 'Tasks assigned through this platform are official work assignments. Users are expected to complete tasks within the specified deadlines and update task status accurately to reflect progress.',
  },
  {
    title: 'Intellectual Property',
    content: 'All content, software, and materials provided within the platform are the intellectual property of the organization. Users may not reproduce, distribute, or create derivative works without explicit authorization.',
  },
  {
    title: 'Limitation of Liability',
    content: 'The organization shall not be held liable for any indirect, incidental, or consequential damages arising from the use or inability to use the platform, including but not limited to data loss or downtime.',
  },
  {
    title: 'Account Suspension',
    content: 'The organization reserves the right to suspend or terminate accounts at its discretion, including for violation of these terms, extended inactivity, or security concerns. Users will be notified of such actions where practicable.',
  },
  {
    title: 'Contact Information',
    content: 'For questions or concerns regarding these Terms & Conditions, please contact the administration team via the organization\'s official communication channels or reach out to your reporting manager.',
  },
];

export const TermsConditions: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-[820px] bg-white rounded-[24px] shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.05),0_32px_80px_rgba(37,99,235,0.10)] border border-[rgba(37,99,235,0.08)] p-6 lg:p-8 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06),0_40px_100px_rgba(37,99,235,0.12)]"
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="h-10 w-10 rounded-xl bg-[#0B2147] flex items-center justify-center shrink-0">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-[28px] font-extrabold text-[#0F172A] leading-tight tracking-tight">
              Terms & Conditions
            </h1>
            <p className="text-[12px] font-medium text-slate-400">
              Employee Task Manager — Platform Agreement
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 max-h-[60vh] overflow-y-auto pr-1">
          {sections.map((section, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <h2 className="text-[14px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-extrabold text-slate-500 shrink-0">
                  {i + 1}
                </span>
                {section.title}
              </h2>
              <p className="text-[13px] text-slate-600 leading-relaxed pl-7">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
          <Link
            to="/register"
            className="flex items-center gap-2 text-[13px] font-semibold text-blue-600 underline hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Registration
          </Link>
          <p className="text-[11px] text-slate-400 font-medium">
            Last updated: July 2026
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default TermsConditions;
