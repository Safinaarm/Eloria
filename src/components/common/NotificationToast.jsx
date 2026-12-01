import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function NotificationToast() {
  const { notification, notify } = useStorage();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';
  const isError = notification.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-200">
      <div className={`p-4 rounded-xl shadow-2xl backdrop-blur-xl border flex items-start gap-3 ${
        isSuccess
          ? 'bg-slate-900/95 border-gold-500/50 text-slate-100 shadow-gold-500/10'
          : isError
          ? 'bg-slate-900/95 border-rose-500/50 text-slate-100 shadow-rose-500/10'
          : 'bg-slate-900/95 border-blue-500/50 text-slate-100 shadow-blue-500/10'
      }`}>
        <div className="mt-0.5 flex-shrink-0">
          {isSuccess && <CheckCircle2 className="w-5 h-5 text-gold-400" />}
          {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
          {!isSuccess && !isError && <Info className="w-5 h-5 text-blue-400" />}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">{notification.title}</p>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{notification.message}</p>
        </div>
      </div>
    </div>
  );
}
