import { Thermometer, Sun, Plug, Smile } from 'lucide-react';

interface StatusCardProps {
  title: string;
  value: string;
  valueColor: string;
  icon: 'thermometer' | 'solar' | 'plug' | 'smile';
}

export default function StatusCard({ title, value, valueColor, icon }: StatusCardProps) {
  const renderIcon = () => {
    const iconClass = "w-9 h-9";
    
    if (icon === 'thermometer') {
      return <Thermometer className={`${iconClass} text-red-500`} />;
    }
    if (icon === 'solar') {
      return (
        <div className="relative">
          <Sun className={`${iconClass} text-orange-500 absolute -top-1 -left-1`} />
          <div className="w-10 h-10 ml-7 mt-3">
            <svg viewBox="0 0 48 48" className="w-full h-full">
              <rect x="0" y="12" width="48" height="24" fill="#5B7FD5" rx="2"/>
              <path d="M0 20 L48 20 M0 28 L48 28" stroke="white" strokeWidth="1"/>
              <path d="M12 12 L12 36 M24 12 L24 36 M36 12 L36 36" stroke="white" strokeWidth="1"/>
            </svg>
          </div>
        </div>
      );
    }
    if (icon === 'plug') {
      return (
        <div className="flex items-center gap-1">
          <Plug className="w-9 h-9 text-slate-700" />
          <div className="flex gap-1">
            <div className="w-3 h-7 bg-slate-700 rounded"></div>
            <div className="w-3 h-7 bg-slate-400 rounded"></div>
          </div>
        </div>
      );
    }
    if (icon === 'smile') {
      return (
        <div className="w-11 h-11 rounded-full border-2 border-green-600 flex items-center justify-center">
          <Smile className="w-7 h-7 text-green-600" />
        </div>
      );
    }
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">{title}</h3>
          <p className={`text-2xl font-semibold leading-tight ${valueColor}`}>{value}</p>
        </div>
        <div className="ml-2">
          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
            {renderIcon()}
          </div>
        </div>
      </div>
    </div>
  );
}
