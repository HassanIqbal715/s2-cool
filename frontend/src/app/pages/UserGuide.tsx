import React, { useState } from 'react';
import { BookOpen, Cpu, Sliders, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export default function UserGuide() {
  const [activeSection, setActiveSection] = useState<number | null>(0);

  const toggleSection = (index: number) => {
    setActiveSection(activeSection === index ? null : index);
  };

  const guideSections = [
    {
      title: "1. System Overview: NIEC + MVC Hybrid",
      icon: <Cpu className="w-5 h-5 text-[#5B7FD5]" />,
      content: (
        <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            The <strong>S2Cool Application</strong> monitors and controls a hybrid cooling process that combines 
            <strong> Novel Indirect Evaporative Cooling (NIEC)</strong> with <strong>Mechanical Vapor Compression (MVC)</strong>.
          </p>
          <p>
            By default, the AI attempts to shift as much of the thermal load to the NIEC unit as possible. The NIEC uses 
            water evaporation to cool the air without adding moisture to the supply air, using a fraction of the electricity. 
            The MVC (traditional compressor) only kicks in during peak demand or extreme ambient humidity when the NIEC cannot keep up.
          </p>
        </div>
      )
    },
    {
      title: "2. Operating Modes: Auto vs. Manual",
      icon: <Sliders className="w-5 h-5 text-[#10B981]" />,
      content: (
        <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            <strong>AI AUTO Mode:</strong> The default and recommended state. The system continuously ingests weather data, 
            PV forecasting, and indoor thermal load to dynamically adjust the MVC compressor frequency and IEC fan speeds to maximize COP (Coefficient of Performance).
          </p>
          <p>
            <strong>MANUAL Mode:</strong> Can be triggered from the <em>Control Output</em> page. This overrides the machine learning 
            algorithm and allows the operator to directly manipulate hardware setpoints via the PLC. Use this only for maintenance, 
            testing, or emergency overrides.
          </p>
        </div>
      )
    },
    {
      title: "3. Interpreting AI Recommendations",
      icon: <BookOpen className="w-5 h-5 text-orange-500" />,
      content: (
        <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            The dashboard features an <strong>AI Recommended Actions</strong> panel. This system runs parallel to the main control loop. 
            If the system is in Manual mode, or if the AI detects an optimization opportunity that requires human authorization 
            (e.g., pre-cooling a building prior to a forecasted heatwave), it will display a recommendation with a confidence score.
          </p>
          <p>
            Clicking "APPLY" will temporarily grant the AI permission to execute that specific load-shifting strategy.
          </p>
        </div>
      )
    },
    {
      title: "4. Troubleshooting & Alerts",
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      content: (
        <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 leading-relaxed">
          <li><strong>High Compressor Stress:</strong> Usually occurs during afternoon peak solar irradiance. Check the <em>PV Forecasting</em> page to see if solar generation can offset the grid import.</li>
          <li><strong>Low COP Warning:</strong> If the COP drops below 2.5, navigate to the <em>NIEC Optimisation</em> page to verify if ambient humidity is restricting evaporative potential.</li>
          <li><strong>PLC Disconnect:</strong> If the terminal on the <em>Control Output</em> page stops updating, verify the local network connection to the hardware node.</li>
        </ul>
      )
    }
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Operator User Guide</h1>
        <p className="text-sm text-gray-500 mt-1">Documentation and operational procedures for the S2Cool Hybrid System</p>
      </div>

      {/* Accordion Sections */}
      <div className="space-y-4">
        {guideSections.map((section, index) => (
          <div 
            key={index} 
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all"
          >
            <button 
              onClick={() => toggleSection(index)}
              className="w-full px-6 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {section.icon}
                <h2 className="text-base font-medium text-gray-900">{section.title}</h2>
              </div>
              {activeSection === index ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </button>
            
            {activeSection === index && (
              <div className="px-6 pb-5 pt-2 border-t border-gray-100 bg-gray-50">
                {section.content}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Support Card */}
      <div className="mt-8 bg-[#030213] rounded-xl p-6 text-white flex items-center justify-between shadow-md">
        <div>
          <h3 className="text-lg font-medium mb-1">Need further technical assistance?</h3>
          <p className="text-sm text-gray-400">Contact the lead engineering team or review the raw experimental data logs.</p>
        </div>
        <button className="bg-white text-[#030213] px-5 py-2.5 rounded-md font-bold text-sm hover:bg-gray-200 transition-colors">
          Download Full Specs
        </button>
      </div>
    </div>
  );
}