import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import StatusCard from '../components/StatusCard';

export default function KPIReports() {
  const [reportRange, setReportRange] = useState('Last 6 Months');

  // Simulated Monthly KPI Data showing the advantage of the hybrid system
  const monthlyData = [
    { month: 'Oct', baseline_kWh: 4200, hybrid_kWh: 2800, water_usage_L: 1500, cop: 4.1 },
    { month: 'Nov', baseline_kWh: 3800, hybrid_kWh: 2100, water_usage_L: 1200, cop: 4.5 },
    { month: 'Dec', baseline_kWh: 3100, hybrid_kWh: 1500, water_usage_L: 800, cop: 5.2 },
    { month: 'Jan', baseline_kWh: 3200, hybrid_kWh: 1600, water_usage_L: 850, cop: 5.0 },
    { month: 'Feb', baseline_kWh: 3500, hybrid_kWh: 1900, water_usage_L: 1000, cop: 4.8 },
    { month: 'Mar', baseline_kWh: 4500, hybrid_kWh: 2900, water_usage_L: 1600, cop: 4.2 },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header & Export Controls */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Key Performance Indicators</h1>
          <p className="text-sm text-gray-500">System efficiency, savings, and historical reporting</p>
        </div>
        <div className="flex gap-3 items-center">
          <select 
            className="bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-md text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={reportRange}
            onChange={(e) => setReportRange(e.target.value)}
          >
            <option>Last 30 Days</option>
            <option>Last 6 Months</option>
            <option>Year to Date</option>
          </select>
          
          <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-md font-medium text-sm hover:bg-gray-50 transition-colors">
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            CSV
          </button>
          <button className="flex items-center gap-2 bg-[#030213] text-white px-3 py-2 rounded-md font-medium text-sm hover:bg-gray-800 transition-colors">
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* High-Level Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatusCard 
          title="Avg System COP" 
          value="4.63" 
          valueColor="text-green-600" 
          icon="smile" 
        />
        <StatusCard 
          title="Energy Saved (vs Baseline)" 
          value="9,500 kWh" 
          valueColor="text-blue-600" 
          icon="plug" 
        />
        <StatusCard 
          title="Water Usage Effectiveness" 
          value="1.8 L/kWh" 
          valueColor="text-slate-700" 
          icon="thermometer" 
        />
        <StatusCard 
          title="Carbon Offset" 
          value="4.2 Tons" 
          valueColor="text-orange-500" 
          icon="solar" 
        />
      </div>

      {/* Main Chart Area */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col mb-6">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-medium text-gray-800">Energy Consumption Breakdown</h2>
            <p className="text-xs text-gray-500">Standard MVC Baseline vs. S2Cool Hybrid System</p>
          </div>
          <span className="bg-green-50 text-green-700 font-medium px-3 py-1 rounded text-sm border border-green-100">
            Average 38% Reduction
          </span>
        </div>
        
        <div className="min-h-[350px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} unit=" kWh" />
              <Tooltip 
                cursor={{ fill: '#F3F4F6' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="baseline_kWh" name="Baseline (Standard MVC)" fill="#9CA3AF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="hybrid_kWh" name="S2Cool Hybrid (NIEC + MVC)" fill="#5B7FD5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Data Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-800">Detailed Monthly Metrics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
              <tr>
                <th scope="col" className="px-6 py-3">Month</th>
                <th scope="col" className="px-6 py-3">Baseline Energy (kWh)</th>
                <th scope="col" className="px-6 py-3">Hybrid Energy (kWh)</th>
                <th scope="col" className="px-6 py-3">Savings (%)</th>
                <th scope="col" className="px-6 py-3">Water Consumed (L)</th>
                <th scope="col" className="px-6 py-3">Avg COP</th>
              </tr>
            </thead>
            <tbody>
              {monthlyData.map((row, index) => {
                const savingsPercent = (((row.baseline_kWh - row.hybrid_kWh) / row.baseline_kWh) * 100).toFixed(1);
                return (
                  <tr key={index} className="bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{row.month}</td>
                    <td className="px-6 py-4">{row.baseline_kWh.toLocaleString()}</td>
                    <td className="px-6 py-4 font-semibold text-[#5B7FD5]">{row.hybrid_kWh.toLocaleString()}</td>
                    <td className="px-6 py-4 font-semibold text-green-600">{savingsPercent}%</td>
                    <td className="px-6 py-4">{row.water_usage_L.toLocaleString()}</td>
                    <td className="px-6 py-4">{row.cop.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}