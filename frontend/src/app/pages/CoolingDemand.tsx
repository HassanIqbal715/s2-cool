import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import StatusCard from '../components/StatusCard';

export default function CoolingDemand() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataset, setSelectedDataset] = useState('1');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:8000/api/cooling-demand?dataset=${selectedDataset}`);
        const result = await response.json();
        if (result.status === 'success') {
          setData(result.data);
        }
      } catch (error) {
        console.error("Failed to fetch cooling demand:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedDataset]);

  // --- DYNAMIC KPI MATH ---
  let peakDemandVal = 0;
  let peakTime = "--:--";
  let iecPercentage = 0;

  if (data.length > 0) {
    // Find Peak
    const peakRow = [...data].sort((a, b) => b.demand - a.demand)[0];
    peakDemandVal = peakRow.demand;
    peakTime = peakRow.time;

    // Calculate Coverage
    const totalDemand = data.reduce((sum, r) => sum + r.demand, 0);
    const totalIec = data.reduce((sum, r) => sum + r.iec_supplied, 0);
    iecPercentage = totalDemand > 0 ? Math.round((totalIec / totalDemand) * 100) : 0;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Cooling Demand vs Supply</h1>
          <p className="text-sm text-gray-500">Thermal load tracking and hybrid system response</p>
        </div>
        <select 
          className="bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-md text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
          value={selectedDataset}
          onChange={(e) => setSelectedDataset(e.target.value)}
        >
          <option value="1">Dataset 1 (Baseline)</option>
          <option value="2">Dataset 2 (Heated Channel)</option>
          <option value="3">Dataset 3 (T40 w10)</option>
        </select>
      </div>

      {/* KPI Overview - NOW DYNAMIC */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatusCard 
          title="Peak Demand Time" 
          value={loading ? "..." : `${peakTime} (${peakDemandVal} kW)`} 
          valueColor="text-red-500" 
          icon="thermometer" 
        />
        <StatusCard 
          title="IEC Load Coverage" 
          value={loading ? "..." : `${iecPercentage}%`} 
          valueColor="text-green-600" 
          icon="smile" 
        />
        <StatusCard 
          title="System Status" 
          value={loading ? "..." : "Balanced"} 
          valueColor="text-gray-500" 
          icon="plug" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-800">Thermal Load Profile</h2>
            <p className="text-xs text-gray-500">Actual experimental Cooling Capacity distribution</p>
          </div>
          
          <div className="flex-1 min-h-[350px] w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-gray-400">Syncing with Python Backend...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  
                  <Bar dataKey="iec_supplied" name="IEC Supplied (kW)" stackId="a" fill="#10B981" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="mvc_supplied" name="MVC Supplied (kW)" stackId="a" fill="#5B7FD5" radius={[4, 4, 0, 0]} />
                  <Line type="monotone" dataKey="demand" name="Total Demand (kW)" stroke="#EF4444" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Side Panel stays for insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col">
          <h2 className="text-[#5B7FD5] font-medium mb-4">Demand Insights</h2>
          <div className="space-y-4 flex-1">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <label className="text-gray-500 text-xs font-semibold uppercase tracking-wider block mb-1">Efficiency Note</label>
              <p className="text-xs text-gray-800 mt-2">
                {iecPercentage > 50 
                  ? "The IEC unit is handling the majority of the thermal load. High system efficiency confirmed."
                  : "MVC load is dominant. Check NIEC water flow and ambient humidity for optimization opportunities."
                }
              </p>
            </div>
          </div>
          <button className="w-full mt-4 bg-[#030213] text-white py-2.5 rounded font-medium hover:bg-gray-800 transition-colors text-sm">
            Trigger Pre-Cooling
          </button>
        </div>
      </div>
    </div>
  );
}