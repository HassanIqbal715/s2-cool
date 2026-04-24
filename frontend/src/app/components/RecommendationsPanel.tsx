import { Check } from 'lucide-react';

export default function RecommendationsPanel() {
  return (
    <div className="w-80 bg-white rounded-lg shadow-sm p-5">
      <h2 className="text-[#5B7FD5] font-medium mb-4">AI Recommended Actions</h2>

      {/* Mode Suggestion */}
      <div className="mb-4">
        <label className="text-gray-600 text-sm block mb-2">Mode Suggestion:</label>
        <div className="bg-gray-100 px-3 py-2 rounded">
          <span className="text-gray-800 font-medium">PV + Grid</span>
        </div>
      </div>

      {/* Hybrid Strategy */}
      <div className="mb-4">
        <label className="text-gray-600 text-sm block mb-2">Hybrid Strategy:</label>
        <div className="bg-gray-100 px-3 py-2 rounded flex items-center justify-between">
          <span className="text-gray-800 font-medium">Balanced</span>
          <span className="text-gray-500 text-sm">(NIEC + MVC)</span>
        </div>
      </div>

      {/* Setpoints */}
      <div className="mb-4">
        <label className="text-gray-600 text-sm block mb-2">Setpoints:</label>
        <div className="bg-gray-100 px-3 py-2 rounded flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-8 h-8 text-[#5B7FD5]">
            <circle cx="12" cy="12" r="10" fill="currentColor"/>
            <path d="M12 2 L12 22 M2 12 L22 12 M6 6 L18 18 M18 6 L6 18" stroke="white" strokeWidth="1.5"/>
          </svg>
          <div className="flex-1 flex items-center gap-1">
            <div className="h-2 bg-[#5B7FD5] rounded" style={{ width: '40%' }}></div>
            <div className="h-2 bg-gray-800 rounded" style={{ width: '20%' }}></div>
            <div className="h-2 bg-gray-300 rounded" style={{ width: '40%' }}></div>
          </div>
        </div>
      </div>

      {/* NIEC Level */}
      <div className="mb-4">
        <label className="text-gray-600 text-sm block mb-2">NIEC Level:</label>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-200 rounded-full h-8 flex items-center px-1">
            <div className="bg-[#5B7FD5] h-6 rounded-full" style={{ width: '65%' }}></div>
          </div>
          <span className="bg-[#5B7FD5] text-white px-3 py-1 rounded text-sm font-medium">
            MED
          </span>
        </div>
      </div>

      {/* MVC Power */}
      <div className="mb-4">
        <label className="text-gray-600 text-sm block mb-2">MVC Power:</label>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-200 rounded-full h-8 flex items-center px-1">
            <div className="bg-[#5B7FD5] h-6 rounded-full" style={{ width: '45%' }}></div>
          </div>
          <span className="bg-[#5B7FD5] text-white px-3 py-1 rounded text-sm font-medium">
            LOW
          </span>
        </div>
      </div>

      {/* Confidence */}
      <div className="mb-6">
        <label className="text-gray-600 text-sm block mb-2">Confidence:</label>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
            <Check className="w-4 h-4 text-white" strokeWidth={3} />
          </div>
          <span className="text-green-600 font-medium">HIGH</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <button className="w-full bg-[#5B7FD5] text-white py-2.5 rounded font-medium hover:bg-[#4A6BC4] transition-colors">
          APPLY RECOMMENDATION
        </button>
        <button className="w-full bg-gray-200 text-gray-700 py-2.5 rounded font-medium hover:bg-gray-300 transition-colors">
          HOLD CURRENT SETTINGS
        </button>
        <button className="w-full bg-orange-500 text-white py-2.5 rounded font-medium hover:bg-orange-600 transition-colors">
          MANUAL OVERRIDE
        </button>
      </div>
    </div>
  );
}
