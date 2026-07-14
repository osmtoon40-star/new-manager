import React from 'react';

const AuthPanelIllustration: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[260px]">
    <svg viewBox="0 0 380 320" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="panelGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <rect x="18" y="20" width="344" height="240" rx="28" fill="url(#panelGradient)" />
      <rect x="42" y="54" width="296" height="24" rx="12" fill="#0B2147" fillOpacity="0.9" />
      <rect x="42" y="94" width="208" height="18" rx="9" fill="#0B2147" fillOpacity="0.18" />
      <rect x="42" y="122" width="260" height="18" rx="9" fill="#0B2147" fillOpacity="0.12" />
      <rect x="42" y="150" width="180" height="18" rx="9" fill="#0B2147" fillOpacity="0.12" />
      <circle cx="82" cy="205" r="23" fill="#0B2147" fillOpacity="0.1" />
      <circle cx="135" cy="230" r="10" fill="#0B2147" fillOpacity="0.2" />
      <circle cx="190" cy="205" r="11" fill="#0B2147" fillOpacity="0.16" />
      <rect x="230" y="188" width="80" height="56" rx="16" fill="#ffffff" stroke="#0B2147" strokeOpacity="0.12" strokeWidth="2" />
      <rect x="244" y="206" width="16" height="8" rx="4" fill="#0B2147" fillOpacity="0.9" />
      <rect x="266" y="206" width="28" height="8" rx="4" fill="#0B2147" fillOpacity="0.35" />
      <rect x="244" y="222" width="50" height="10" rx="5" fill="#0B2147" fillOpacity="0.3" />
      <path d="M64 248C64 237.163 72.1634 229 83 229H108C118.837 229 127 237.163 127 248V278H64V248Z" fill="#0B2147" fillOpacity="0.08" />
      <path d="M82 248V264" stroke="#0B2147" strokeWidth="4" strokeLinecap="round" />
      <path d="M99 248V264" stroke="#0B2147" strokeWidth="4" strokeLinecap="round" />
      <path d="M63 274H127" stroke="#0B2147" strokeWidth="4" strokeLinecap="round" />
      <circle cx="284" cy="68" r="24" fill="#0B2147" fillOpacity="0.12" />
      <path d="M280 56L284 64L292 60" stroke="#0B2147" strokeWidth="3" strokeLinecap="round" />
    </svg>
  </div>
);

export default AuthPanelIllustration;
