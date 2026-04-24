import React, { useState, useEffect, useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import StatusCard from '../components/StatusCard';
import { Calendar, Clock as ClockIcon } from 'lucide-react';

export default function PVForecasting() {
  const [allData, setAllData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState('Lahore (3.6kW System)');
  
  // New State for specific Date and Time selection
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [timeIndex, setTimeIndex] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:8000/api/pv-forecast/${encodeURIComponent(location)}`);
        const result = await response.json();
        const safeData = Array.isArray(result.forecast) ? result.forecast : [];
        setAllData(safeData);
        
        if (safeData.length > 0) {
          // Default to the middle date in the set
          const middleDate = safeData[Math.floor(safeData.length / 2)].date;
          setSelectedDate(middleDate);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setAllData([]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [location]);

  // Extract unique dates from the dataset for the dropdown
  const uniqueDates = useMemo(() => {
    const dates = allData.map(item => item.date);
    return Array.from(new Set(dates));
  }, [allData]);

  // Filter data to only show the selected date on the chart
  const dayData = useMemo(() => {
    return allData.filter(item => item.date === selectedDate);
  }, [allData, selectedDate]);

  // Ensure our time index doesn't go out of bounds if the number of samples per day varies
  const safeTimeIndex = Math.min(timeIndex, Math.max(0, dayData.length - 1));
  const currentPoint = dayData[safeTimeIndex] || null;

  // Calculate daily yield for the SELECTED date
  const dailyYield = dayData.reduce((sum, item) => sum + (item?.power_output || 0), 0).toFixed(2);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">PV Forecasting & Analysis</h1>
          <p className="text-sm text-gray-500">Analyze solar generation across the full 2025-2026 dataset</p>
        </div>
        <select 
          className="bg-white border border-gray-200 text-gray-700 py-2 px-3 rounded-md text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option>Lahore (3.6kW System)</option>
          <option>Karachi (9.9kW System)</option>
          <option>Faisalabad (23.1kW System)</option>
          <option>Bhorewala (7.77kW System)</option>
        </select>
      </div>

      {/* Dynamic KPIs linked to Date + Time selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatusCard 
          title={`Irradiance at ${currentPoint?.time || '--:--'}`} 
          value={currentPoint ? `${currentPoint.ghi_pyr} W/m²` : "..."} 
          valueColor="text-orange-500" 
          icon="solar" 
        />
        <StatusCard 
          title={`Power Output (${selectedDate})`} 
          value={currentPoint ? `${currentPoint.power_output} kW` : "..."} 
          valueColor="text-green-600" 
          icon="plug" 
        />
        <StatusCard 
          title={`Total Yield for ${selectedDate}`} 
          value={loading ? "..." : `${dailyYield} kWh`} 
          valueColor="text-blue-600" 
          icon="thermometer" 
        />
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
        
        {/* DUAL CONTROL BAR */}
        {!loading && allData.length > 0 && (
          <div className="mb-8 flex flex-col md:flex-row gap-6 bg-gray-50 p-5 rounded-xl border border-gray-100">
            
            {/* 1. Date Selection Dropdown */}
            <div className="w-full md:w-1/3">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                <Calendar className="w-3.5 h-3.5" /> Select Date
              </label>
              <select 
                className="w-full bg-white border border-gray-200 text-gray-800 py-2.5 px-3 rounded-lg text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setTimeIndex(Math.floor(dayData.length / 2)); // Reset to mid-day on date change
                }}
              >
                {uniqueDates.map(date => (
                  <option key={date} value={date}>{date}</option>
                ))}
              </select>
            </div>

            {/* 2. 24-Hour Time Scrubber */}
            <div className="flex-1">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                <ClockIcon className="w-3.5 h-3.5" /> 24-Hour Time Scrubber
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" min="0" max={dayData.length - 1} step="1" 
                  value={safeTimeIndex} 
                  onChange={(e) => setTimeIndex(Number(e.target.value))}
                  className="flex-1 h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#030213]"
                />
                <span className="text-sm font-bold text-[#5B7FD5] bg-blue-50 px-3 py-1.5 rounded-md border border-blue-100 min-w-[85px] text-center">
                  {currentPoint?.time || '--:--'}
                </span>
              </div>
            </div>

          </div>
        )}

        {/* The 24-Hour Focused Chart */}
        <div className="h-[400px] w-full mt-2">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">Loading forecast data from API...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dayData}>
                <defs>
                  <linearGradient id="colorGhi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="time" 
                  interval={Math.floor(dayData.length / 8)} 
                  tick={{fontSize: 10}} 
                  axisLine={false}
                />
                <YAxis axisLine={false} tick={{fontSize: 10}} />
                <Tooltip contentStyle={{borderRadius: '10px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                
                <Area 
                  type="monotone" dataKey="ghi_pyr" name="GHI (W/m²)" 
                  stroke="#F59E0B" fill="url(#colorGhi)" strokeWidth={2} 
                />
                <Area 
                  type="monotone" dataKey="power_output" name="Generation (kW)" 
                  stroke="#10B981" fill="url(#colorPower)" strokeWidth={2} 
                />
                
                {/* Vertical Tracker */}
                {currentPoint && (
                  <ReferenceLine 
                    x={currentPoint.time} 
                    stroke="#030213" 
                    strokeDasharray="3 3" 
                    label={{ position: 'top', value: 'SELECTED', fill: '#030213', fontSize: 10, fontWeight: 'bold' }} 
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}