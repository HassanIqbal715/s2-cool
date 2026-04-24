import React, { useState, useEffect, useMemo } from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ZAxis } from 'recharts';
import StatusCard from '../components/StatusCard';

export default function NIECOptimisation() {
  // System tuning parameters
  const [inletTemp, setInletTemp] = useState(35); // °C
  const [inletHumidity, setInletHumidity] = useState(40); // %
  const [airVelocity, setAirVelocity] = useState(2.5); // m/s
  const [waterFlow, setWaterFlow] = useState(1.0); // L/min

  const [loading, setLoading] = useState(false);

  // Simulate an ML prediction engine based on current parameters
  const [optimizationData, setOptimizationData] = useState<any[]>([]);

  useEffect(() => {
    const fetchOptimization = async () => {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:8000/api/niec-optimization', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inlet_temp: inletTemp,
            inlet_humidity: inletHumidity,
            air_velocity: airVelocity,
            water_flow: waterFlow,
          }),
        });
        
        const result = await response.json();
        if (result.status === 'success') {
          setOptimizationData(result.optimization_curve);
        }
      } catch (error) {
        console.error("Optimization failed:", error);
      } finally {
        setLoading(false);
      }
    };

    // Debounce the fetch slightly so we don't spam the backend while dragging the slider
    const timeoutId = setTimeout(() => fetchOptimization(), 300);
    return () => clearTimeout(timeoutId);
  }, [inletTemp, inletHumidity, airVelocity, waterFlow]);

  // Derive current KPIs from the simulated data sweep
  const currentMetrics = optimizationData.find(d => d.isCurrent) || optimizationData[0];
  const peakCop = [...optimizationData].sort((a, b) => b.cop - a.cop)[0];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">NIEC Optimisation</h1>
          <p className="text-sm text-gray-500">Machine learning-based parametric tuning</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-md font-medium text-sm hover:bg-gray-50 transition-colors">
            Reset Defaults
          </button>
          <button className="bg-[#030213] text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-gray-800 transition-colors">
            Apply Optimal Settings
          </button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatusCard 
          title="Predicted COP" 
          value={currentMetrics?.cop.toString() || "0"} 
          valueColor="text-green-600" 
          icon="smile" 
        />
        <StatusCard 
          title="Cooling Capacity" 
          value={`${currentMetrics?.coolingCapacity} kW`} 
          valueColor="text-blue-600" 
          icon="thermometer" 
        />
        <StatusCard 
          title="Max Achievable COP" 
          value={peakCop?.cop.toString() || "0"} 
          valueColor="text-orange-500" 
          icon="solar" 
        />
        <StatusCard 
          title="Water Consumption" 
          value={`${waterFlow.toFixed(1)} L/m`} 
          valueColor="text-slate-700" 
          icon="plug" 
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Panel: Parameter Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col space-y-6">
          <h2 className="text-[#5B7FD5] font-medium border-b border-gray-100 pb-2">Environmental & System Parameters</h2>
          
          <div className="space-y-4">
            {/* Inlet Temp */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Inlet Temperature</label>
                <span className="text-sm text-gray-500">{inletTemp}°C</span>
              </div>
              <input 
                type="range" min="20" max="50" step="1" 
                value={inletTemp} onChange={(e) => setInletTemp(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5B7FD5]"
              />
            </div>

            {/* Inlet Humidity */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Relative Humidity</label>
                <span className="text-sm text-gray-500">{inletHumidity}%</span>
              </div>
              <input 
                type="range" min="10" max="90" step="1" 
                value={inletHumidity} onChange={(e) => setInletHumidity(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5B7FD5]"
              />
            </div>

            {/* Air Velocity */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Secondary Air Velocity</label>
                <span className="text-sm text-gray-500">{airVelocity} m/s</span>
              </div>
              <input 
                type="range" min="1.0" max="4.0" step="0.1" 
                value={airVelocity} onChange={(e) => setAirVelocity(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
              />
            </div>

            {/* Water Flow */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Wet Channel Water Flow</label>
                <span className="text-sm text-gray-500">{waterFlow.toFixed(1)} L/min</span>
              </div>
              <input 
                type="range" min="0.5" max="3.0" step="0.1" 
                value={waterFlow} onChange={(e) => setWaterFlow(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
              />
            </div>
          </div>

          <div className="mt-auto pt-4 bg-orange-50 border border-orange-100 rounded-lg p-3">
             <p className="text-xs text-orange-800 font-medium mb-1">AI Tuning Suggestion</p>
             <p className="text-xs text-orange-600">
               To maximize COP at current ambient conditions ({inletTemp}°C, {inletHumidity}% RH), decrease Air Velocity to <strong>{peakCop?.velocity} m/s</strong>. This will yield a COP of {peakCop?.cop}.
             </p>
          </div>
        </div>

        {/* Right Panel: Performance Curve Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-800">COP vs. Air Velocity Optimization Curve</h2>
            <p className="text-xs text-gray-500">Mapping system efficiency across operational states</p>
          </div>
          
          <div className="flex-1 min-h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis 
                  type="number" dataKey="velocity" name="Air Velocity" unit=" m/s" 
                  domain={['dataMin - 0.2', 'dataMax + 0.2']}
                  tick={{fill: '#6B7280', fontSize: 12}} 
                  axisLine={false} tickLine={false}
                />
                <YAxis 
                  type="number" dataKey="cop" name="COP" 
                  domain={['dataMin - 1', 'dataMax + 1']}
                  tick={{fill: '#6B7280', fontSize: 12}} 
                  axisLine={false} tickLine={false}
                />
                {/* ZAxis handles the bubble size based on cooling capacity */}
                <ZAxis type="number" dataKey="coolingCapacity" range={[50, 400]} name="Cooling Cap" unit=" kW" />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {/* Plot all points */}
                <Scatter name="Simulated States" data={optimizationData} fill="#8884d8">
                  {optimizationData.map((entry, index) => (
                    <cell key={`cell-${index}`} fill={entry.isCurrent ? '#EF4444' : '#5B7FD5'} fillOpacity={entry.isCurrent ? 1 : 0.6} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-2 text-xs text-gray-400 italic">
            * Red dot indicates current parameter configuration. Bubble size represents cooling capacity.
          </div>
        </div>

      </div>
    </div>
  );
}