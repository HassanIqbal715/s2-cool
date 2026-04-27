import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, ComposedChart, AreaChart, Area, Line, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine 
} from 'recharts';
import StatusCard from '../components/StatusCard';
import { Table as TableIcon, Activity, Zap, ThermometerSnowflake, Droplets, Smile } from 'lucide-react';

export default function DataAnalysis() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataset, setSelectedDataset] = useState('1');
  const [timeIndex, setTimeIndex] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:8000/api/data-analysis?dataset=${selectedDataset}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const result = await response.json();
        
        if (result.status === 'success' && result.data) {
          // Pre-calculate row-level metrics (Total Cooling and COP) for the charts/table
          const enrichedData = result.data.map((row: any) => {
            const totalCooling = (row.Qcoil || 0) + (row.Qiec || 0);
            const cop = row.ECompPower > 0 ? (totalCooling / row.ECompPower) : 0;
            return {
              ...row,
              TotalCooling: parseFloat(totalCooling.toFixed(2)),
              COP: parseFloat(cop.toFixed(2))
            };
          });
          setData(enrichedData);
          setTimeIndex(Math.floor(enrichedData.length / 2));
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedDataset]);

  const currentPoint = data[timeIndex] || null;

  // --- DYNAMIC KPI CALCULATIONS ---
  let avgTotalCooling = "0.00";
  let avgCop = "0.00";
  let peakPowerDraw = "0.00";
  let iecSharePct = "0";
  let minSupplyTemp = "0.0";

  if (data.length > 0) {
    const totalCoolingSum = data.reduce((sum, row) => sum + row.TotalCooling, 0);
    const totalIecSum = data.reduce((sum, row) => sum + (row.Qiec || 0), 0);
    const totalPowerSum = data.reduce((sum, row) => sum + (row.ECompPower || 0), 0);
    const maxPower = Math.max(...data.map(row => row.ECompPower || 0));
    const minTemp = Math.min(...data.map(row => row.SupplyTemp || 99));

    avgTotalCooling = (totalCoolingSum / data.length).toFixed(2);
    avgCop = totalPowerSum > 0 ? (totalCoolingSum / totalPowerSum).toFixed(2) : "0.00";
    peakPowerDraw = maxPower.toFixed(2);
    iecSharePct = totalCoolingSum > 0 ? ((totalIecSum / totalCoolingSum) * 100).toFixed(1) : "0";
    minSupplyTemp = minTemp.toFixed(1);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Experimental Data Analysis</h1>
          <p className="text-sm text-gray-500">Deep-dive into the NIEC-MVC Hybrid performance metrics</p>
        </div>
        <div className="flex gap-2">
          <select 
            className="bg-white border border-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm shadow-sm outline-none focus:ring-2 focus:ring-[#5B7FD5] font-medium"
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
          >
            <option value="1">Dataset 1 (Baseline Run)</option>
            <option value="2">Dataset 2 (Heated Wet Channel)</option>
            <option value="3">Dataset 3 (High Load T40_w10)</option>
          </select>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <StatusCard title="Avg Total Cooling" value={loading ? "..." : `${avgTotalCooling} kW`} valueColor="text-blue-600" icon="thermometer" />
        <StatusCard title="System COP" value={loading ? "..." : avgCop} valueColor="text-green-600" icon="smile" />
        <StatusCard title="Peak Compressor Power" value={loading ? "..." : `${peakPowerDraw} kW`} valueColor="text-orange-500" icon="plug" />
        <StatusCard title="IEC 'Free' Cooling Share" value={loading ? "..." : `${iecSharePct}%`} valueColor="text-[#10B981]" icon="wind" />
        <StatusCard title="Lowest Supply Temp" value={loading ? "..." : `${minSupplyTemp}°C`} valueColor="text-[#5B7FD5]" icon="snowflake" />
      </div>

      {/* Dual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Thermal Profile (Cooling vs Temp) */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-gray-700 uppercase tracking-widest mb-4 flex items-center gap-2">
            <ThermometerSnowflake className="w-4 h-4 text-[#5B7FD5]" /> Thermal Capacity & Supply
          </h2>
          <div className="h-[300px] w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-gray-400">Syncing with Python Backend...</div>
            ) : data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <YAxis yAxisId="right" orientation="right" domain={['dataMin - 2', 'dataMax + 2']} axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  
                  {/* Stacked cooling area */}
                  <Area yAxisId="left" type="monotone" dataKey="Qiec" name="IEC (Free Cooling)" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                  <Area yAxisId="left" type="monotone" dataKey="Qcoil" name="MVC (Active Cooling)" stackId="1" stroke="#5B7FD5" fill="#5B7FD5" fillOpacity={0.4} />
                  
                  {/* Temp Line */}
                  <Line yAxisId="right" type="monotone" dataKey="SupplyTemp" name="Supply Temp (°C)" stroke="#EF4444" strokeWidth={3} dot={false} />
                  {currentPoint && <ReferenceLine yAxisId="left" x={currentPoint.time} stroke="#030213" strokeDasharray="3 3" />}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">No data available</div>
            )}
          </div>
        </div>

        {/* Chart 2: Energy & Efficiency (Power vs COP) */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-gray-700 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-orange-500" /> Compressor Power vs System COP
          </h2>
          <div className="h-[300px] w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-gray-400">Syncing with Python Backend...</div>
            ) : data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <YAxis yAxisId="power" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} />
                  <YAxis yAxisId="cop" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 10}} domain={[0, 'dataMax + 2']} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  
                  {/* Power Bars */}
                  <Bar yAxisId="power" dataKey="ECompPower" name="Compressor Power (kW)" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={20} />
                  {/* COP Line */}
                  <Line yAxisId="cop" type="monotone" dataKey="COP" name="System COP" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981', strokeWidth: 0 }} />
                  
                  {currentPoint && <ReferenceLine yAxisId="power" x={currentPoint.time} stroke="#030213" strokeDasharray="3 3" />}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">No data available</div>
            )}
          </div>
        </div>

      </div>

      {/* Tabular Data Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-[#5B7FD5]" /> Experimental Data Log
          </h3>
          <span className="text-xs font-medium bg-white px-3 py-1 rounded-full border border-gray-200 text-gray-500">
            {data.length} Sample Points
          </span>
        </div>
        
        <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-400 uppercase bg-white sticky top-0 border-b border-gray-200 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider">Timestamp</th>
                <th className="px-6 py-4 font-bold tracking-wider text-[#10B981]">IEC Cooling (kW)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-[#5B7FD5]">MVC Cooling (kW)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-blue-800">Total Cooling (kW)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-orange-500">Comp. Power (kW)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-red-500">Supply Temp (°C)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-green-700">Calculated COP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((row, idx) => (
                <tr 
                  key={idx} 
                  className={`hover:bg-blue-50 transition-colors ${idx === timeIndex ? 'bg-blue-50/50 border-l-4 border-[#030213]' : ''}`}
                  onClick={() => setTimeIndex(idx)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="px-6 py-3 font-medium text-gray-900">{row.time}</td>
                  <td className="px-6 py-3">{row.Qiec}</td>
                  <td className="px-6 py-3">{row.Qcoil}</td>
                  <td className="px-6 py-3 font-bold bg-blue-50/30 text-blue-800">{row.TotalCooling}</td>
                  <td className="px-6 py-3 font-medium text-orange-600">{row.ECompPower}</td>
                  <td className="px-6 py-3 text-red-600">{row.SupplyTemp}</td>
                  <td className="px-6 py-3 font-bold text-green-700">{row.COP}</td>
                </tr>
              ))}
              {data.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">No tabular data available for this dataset.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}