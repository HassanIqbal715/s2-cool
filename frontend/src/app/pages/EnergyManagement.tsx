import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import StatusCard from '../components/StatusCard';

export default function EnergyManagement() {
  const [loadData, setLoadData] = useState<any[]>([]);
  const [breakdownData, setBreakdownData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('Today');

  // Chart Colors
  const COLORS = ['#F59E0B', '#5B7FD5', '#10B981', '#9CA3AF'];

  useEffect(() => {
    const fetchEnergyData = async () => {
      setLoading(true);
      
      // Simulating Daily Load Profile (Grid vs PV)
      const sampleLoad = Array.from({ length: 24 }, (_, i) => {
        const hour = i;
        // PV Generation curve (bell curve during the day)
        const pv = (hour >= 6 && hour <= 18) ? Math.sin(((hour - 6) / 12) * Math.PI) * 5.5 : 0;
        
        // System Demand curve (spikes in afternoon)
        const demand = 1.5 + ((hour >= 10 && hour <= 20) ? Math.sin(((hour - 10) / 10) * Math.PI) * 4.0 : 0) + Math.random() * 0.5;
        
        // Logic: Use PV first. If demand > PV, import from grid. If PV > demand, we have excess (or battery charge).
        const gridImport = Math.max(0, demand - pv);
        const pvConsumed = Math.min(demand, pv);

        return {
          time: `${hour.toString().padStart(2, '0')}:00`,
          TotalDemand: parseFloat(demand.toFixed(2)),
          GridImport: parseFloat(gridImport.toFixed(2)),
          PVConsumed: parseFloat(pvConsumed.toFixed(2)),
        };
      });
      setLoadData(sampleLoad);

      // Simulating Consumption Breakdown
      setBreakdownData([
        { name: 'MVC Compressor', value: 45.2 },
        { name: 'IEC Supply Fan', value: 18.5 },
        { name: 'IEC Exhaust Fan', value: 15.3 },
        { name: 'Water Pumps & Aux', value: 8.0 },
      ]);

      setLoading(false);
    };
    fetchEnergyData();
  }, [timeframe]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Energy Management</h1>
          <p className="text-sm text-gray-500">Power consumption breakdown and grid interaction</p>
        </div>
        <div className="flex gap-2 items-center">
          <select 
            className="bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-md text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
          >
            <option>Today</option>
            <option>Yesterday</option>
            <option>This Week</option>
          </select>
          <button className="bg-[#030213] text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-gray-800 transition-colors">
            Export Log
          </button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatusCard 
          title="Total Consumption" 
          value="42.8 kWh" 
          valueColor="text-slate-800" 
          icon="plug" 
        />
        <StatusCard 
          title="PV Self-Consumption" 
          value="64%" 
          valueColor="text-green-600" 
          icon="solar" 
        />
        <StatusCard 
          title="Grid Import" 
          value="15.4 kWh" 
          valueColor="text-red-500" 
          icon="thermometer" 
        />
        <StatusCard 
          title="Est. Savings" 
          value="$12.40" 
          valueColor="text-blue-600" 
          icon="smile" 
        />
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Area Chart: Load Profile */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-800">Daily Load & Source Profile</h2>
            <p className="text-xs text-gray-500">Tracking where your power is coming from over 24 hours</p>
          </div>
          
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">Loading energy profiles...</div>
          ) : (
            <div className="flex-1 min-h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={loadData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  
                  <Area type="monotone" dataKey="PVConsumed" name="Solar (PV) Used" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="GridImport" name="Grid Import" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.4} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Donut Chart: Consumption Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-800">Consumption Breakdown</h2>
            <p className="text-xs text-gray-500">Component level power draw</p>
          </div>
          
          <div className="flex-1 flex items-center justify-center min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => [`${value} kWh`, 'Consumption']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          {/* Custom Legend for Donut */}
          <div className="mt-4 space-y-2">
            {breakdownData.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}