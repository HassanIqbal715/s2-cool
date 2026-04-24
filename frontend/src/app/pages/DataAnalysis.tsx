import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import StatusCard from '../components/StatusCard';

export default function DataAnalysis() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState('cooling');
  const [selectedDataset, setSelectedDataset] = useState('1');
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Append the selected dataset as a query parameter
        const response = await fetch(`http://localhost:8000/api/data-analysis?dataset=${selectedDataset}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const result = await response.json();
        
        if (result.status === 'success') {
          setData(result.data);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedDataset]);

  // --- DYNAMIC KPI CALCULATIONS ---
  // We calculate these on the fly from the fetched data array
  let avgTotalCooling = "0.00";
  let avgCop = "0.00";
  let peakPowerDraw = "0.00";

  if (data.length > 0) {
    // Total Cooling = MVC (Qcoil) + IEC (Qiec)
    const totalCoolingSum = data.reduce((sum, row) => sum + (row.Qcoil || 0) + (row.Qiec || 0), 0);
    const totalPowerSum = data.reduce((sum, row) => sum + (row.ECompPower || 0), 0);
    const maxPower = Math.max(...data.map(row => row.ECompPower || 0));

    avgTotalCooling = (totalCoolingSum / data.length).toFixed(2);
    avgCop = totalPowerSum > 0 ? (totalCoolingSum / totalPowerSum).toFixed(2) : "0.00";
    peakPowerDraw = maxPower.toFixed(2);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">System Data Analysis</h1>
          <p className="text-sm text-gray-500">Historical performance metrics for the NIEC-MVC Hybrid</p>
        </div>
        <div className="flex gap-2">
          <select 
            className="bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-md text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
          >
            <option value="1">Dataset 1 (Baseline)</option>
            <option value="2">Dataset 2 (Heated Wet Channel)</option>
            <option value="3">Dataset 3 (T40 w10)</option>
          </select>
        </div>
      </div>

      {/* KPI Overview - Now fully dynamic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatusCard 
          title="Avg Total Cooling" 
          value={loading ? "..." : `${avgTotalCooling} kW`} 
          valueColor="text-blue-600" 
          icon="thermometer" 
        />
        <StatusCard 
          title="Avg COP" 
          value={loading ? "..." : avgCop} 
          valueColor="text-green-600" 
          icon="smile" 
        />
        <StatusCard 
          title="Peak Power Draw" 
          value={loading ? "..." : `${peakPowerDraw} kW`} 
          valueColor="text-orange-500" 
          icon="plug" 
        />
      </div>

      {/* Interactive Chart Section */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-medium text-gray-800">Performance Trends</h2>
          
          {/* View Toggles styled as secondary/tertiary actions */}
          <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => setActiveMetric('cooling')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${activeMetric === 'cooling' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Cooling Capacity
            </button>
            <button 
              onClick={() => setActiveMetric('power')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${activeMetric === 'power' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Power Consumption
            </button>
            <button 
              onClick={() => setActiveMetric('temp')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${activeMetric === 'temp' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Supply Temp
            </button>
          </div>
        </div>

        {loading ? (
          <div className="h-80 flex items-center justify-center text-gray-400">Loading experimental data from API...</div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {activeMetric === 'cooling' && (
                  <>
                    <Line type="monotone" name="MVC Cooling (Qcoil)" dataKey="Qcoil" stroke="#5B7FD5" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="IEC Cooling (Qiec)" dataKey="Qiec" stroke="#10B981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  </>
                )}
                {activeMetric === 'power' && (
                  <Line type="monotone" name="Compressor Power (kW)" dataKey="ECompPower" stroke="#F59E0B" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                )}
                {activeMetric === 'temp' && (
                  <Line type="monotone" name="Supply Air Temp (°C)" dataKey="SupplyTemp" stroke="#EF4444" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}