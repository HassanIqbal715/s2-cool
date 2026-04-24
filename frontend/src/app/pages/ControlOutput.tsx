import React, { useState, useEffect, useRef } from 'react';
import { Sliders, Power, Activity, Terminal, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ControlOutput() {
  const [controlMode, setControlMode] = useState<'AUTO' | 'MANUAL'>('AUTO');
  const [compressorFreq, setCompressorFreq] = useState(45); // Hz
  const [supplyFanSpeed, setSupplyFanSpeed] = useState(80); // %
  const [exhaustFanSpeed, setExhaustFanSpeed] = useState(75); // %
  const [pumpActive, setPumpActive] = useState(true);
  
  const [logs, setLogs] = useState<string[]>([
    '> SYSTEM INIT: S2Cool Hybrid Control Node v1.0.0',
    '> Establishing handshake with PLC...',
    '> Handshake OK. Awaiting telemetry.',
  ]);

  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the terminal
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Simulate AI control adjustments in AUTO mode
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (controlMode === 'AUTO') {
      interval = setInterval(() => {
        const adjustment = Math.random() > 0.5 ? 1 : -1;
        setCompressorFreq(prev => Math.min(60, Math.max(20, prev + adjustment)));
        
        addLog(`> AI_OPT: Adjusting MVC Compressor to ${compressorFreq + adjustment}Hz based on thermal load shift.`);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [controlMode, compressorFreq]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    setLogs(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  const handleModeSwitch = (mode: 'AUTO' | 'MANUAL') => {
    setControlMode(mode);
    addLog(`> SYS_CTRL: Master control mode switched to ${mode}.`);
  };

  const handleManualOverride = async (component: string, value: any) => {
    if (controlMode === 'AUTO') {
      handleModeSwitch('MANUAL');
    }
    
    // Send it to the backend
    try {
      const response = await fetch('http://localhost:8000/api/control-override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          component: component,
          value: String(value),
          mode: 'MANUAL'
        }),
      });
      
      const result = await response.json();
      addLog(`> OVERRIDE CONFIRMED: ${result.action}`);
    } catch (error) {
      addLog(`> ERROR: Failed to communicate with PLC for ${component}.`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header & Master Control */}
      <div className="flex justify-between items-center bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-[#5B7FD5]" />
            Hardware Control Output
          </h1>
          <p className="text-sm text-gray-500 mt-1">Direct equipment manipulation and PLC signaling</p>
        </div>
        
        <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-lg border border-gray-200">
          <span className="text-sm font-medium text-gray-600 uppercase tracking-wider">Master Control</span>
          <div className="flex rounded-md overflow-hidden shadow-sm">
            <button 
              onClick={() => handleModeSwitch('AUTO')}
              className={`px-4 py-2 text-sm font-bold transition-colors ${controlMode === 'AUTO' ? 'bg-[#10B981] text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
            >
              AI AUTO
            </button>
            <button 
              onClick={() => handleModeSwitch('MANUAL')}
              className={`px-4 py-2 text-sm font-bold transition-colors ${controlMode === 'MANUAL' ? 'bg-[#EF4444] text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
            >
              MANUAL
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Component Sliders */}
        <div className="xl:col-span-2 space-y-4">
          
          {/* MVC Compressor */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm transition-all hover:border-[#5B7FD5]">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#5B7FD5]" />
                <h3 className="font-medium text-gray-900">MVC Compressor Frequency</h3>
              </div>
              <span className="bg-blue-50 text-blue-700 font-mono px-3 py-1 rounded text-sm font-semibold border border-blue-100">
                {compressorFreq} Hz
              </span>
            </div>
            <input 
              type="range" min="20" max="60" step="1" 
              value={compressorFreq} 
              onChange={(e) => {
                setCompressorFreq(Number(e.target.value));
                handleManualOverride('MVC_COMPRESSOR', `${e.target.value}Hz`);
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5B7FD5]"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>Min: 20Hz</span>
              <span>Nominal: 45Hz</span>
              <span>Max: 60Hz</span>
            </div>
          </div>

          {/* IEC Supply Fan */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm transition-all hover:border-[#10B981]">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Power className="w-5 h-5 text-[#10B981]" />
                <h3 className="font-medium text-gray-900">IEC Primary Supply Fan</h3>
              </div>
              <span className="bg-green-50 text-green-700 font-mono px-3 py-1 rounded text-sm font-semibold border border-green-100">
                {supplyFanSpeed}%
              </span>
            </div>
            <input 
              type="range" min="0" max="100" step="5" 
              value={supplyFanSpeed} 
              onChange={(e) => {
                setSupplyFanSpeed(Number(e.target.value));
                handleManualOverride('IEC_SUPPLY_FAN', `${e.target.value}%`);
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
            />
          </div>

          {/* IEC Exhaust Fan & Water Pump */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-gray-900">IEC Exhaust Fan</h3>
                <span className="text-gray-600 font-mono font-semibold">{exhaustFanSpeed}%</span>
              </div>
              <input 
                type="range" min="0" max="100" step="5" 
                value={exhaustFanSpeed} 
                onChange={(e) => {
                  setExhaustFanSpeed(Number(e.target.value));
                  handleManualOverride('IEC_EXHAUST_FAN', `${e.target.value}%`);
                }}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-600"
              />
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <h3 className="font-medium text-gray-900">Wet Channel Pump</h3>
                {pumpActive ? (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <button 
                onClick={() => {
                  setPumpActive(!pumpActive);
                  handleManualOverride('WET_CHANNEL_PUMP', !pumpActive ? 'ON' : 'OFF');
                }}
                className={`w-full py-2.5 rounded font-bold text-sm transition-colors mt-4 ${pumpActive ? 'bg-[#030213] text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}
              >
                {pumpActive ? 'PUMP RUNNING' : 'PUMP OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Live Terminal / Signal Log */}
        <div className="bg-[#030213] rounded-xl shadow-lg border border-gray-800 flex flex-col overflow-hidden h-[500px] xl:h-auto">
          <div className="bg-gray-900 px-4 py-3 flex items-center gap-2 border-b border-gray-800">
            <Terminal className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-mono text-gray-400 tracking-wider">SIGNAL_TERMINAL_OUTPUT</span>
            {controlMode === 'AUTO' && (
              <span className="ml-auto flex items-center gap-2 text-xs text-[#10B981] font-mono">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]"></span>
                </span>
                LIVE
              </span>
            )}
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto font-mono text-xs text-[#10B981] space-y-1">
            {logs.map((log, i) => (
              <div key={i} className={`${log.includes('OVERRIDE') ? 'text-yellow-400' : ''} ${log.includes('MANUAL') ? 'text-red-400' : ''}`}>
                {log}
              </div>
            ))}
            <div ref={endOfMessagesRef} />
          </div>
        </div>

      </div>
    </div>
  );
}