import React from 'react';
import { AlertTriangle, Phone } from 'lucide-react';

interface EmergencyBannerProps {
  title?: string;
  message?: string;
  contactName?: string;
  phone?: string;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  title = "Support is available",
  message = "Our analysis indicates you might be going through a difficult time. Please consider reaching out to a professional.",
  contactName = "Helpline",
  phone = "988"
}) => {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in slide-in-from-top duration-500">
      <div className="flex gap-3">
        <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-red-800">{title}</h3>
          <p className="text-sm text-red-700 mt-1">
            {message}
          </p>
        </div>
      </div>
      <a 
        href={`tel:${phone.replace(/\s/g, '')}`}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
      >
        <Phone className="w-4 h-4" />
        Call {contactName}
      </a>
    </div>
  );
};