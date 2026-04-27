import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, ComposedChart, Line, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine 
} from 'recharts';
import StatusCard from '../components/StatusCard';
import { Calendar, Clock as ClockIcon, Zap, Table as TableIcon, BarChart2 } from 'lucide-react';

export default function PVForecasting() {
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [dayData, setDayData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState('Lahore (3.6kW System)');
  
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [timeIndex, setTimeIndex] = useState(0);
  const [numPanels, setNumPanels] = useState(10);

  // Fetch dates
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/pv-available-dates/${encodeURIComponent(location)}`);
        const result = await response.json();
        if (result.dates?.length > 0) {
          setAvailableDates(result.dates);
          setSelectedDate(result.dates[0]);
        }
      } catch (error) {
        console.error("Error fetching dates:", error);
      }
    };
    fetchDates();
  }, [location]);

  // Fetch day data
  useEffect(() => {
    const fetchDayData = async () => {
      if (!selectedDate) return;
      setLoading(true);
      try {
        const response = await fetch(
          `http://localhost:8000/api/pv-forecast-day?location=${encodeURIComponent(location)}&date=${encodeURIComponent(selectedDate)}&num_panels=${numPanels}`
        );
        const result = await response.json();
        setDayData(result.forecast || []);
        setTimeIndex(Math.floor((result.forecast?.length || 0) / 2));
      } catch (error) {
        console.error("Error fetching day data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDayData();
  }, [location, selectedDate, numPanels]);

  // Calculations for current state and daily summaries
  const currentPoint = dayData[timeIndex] || null;
  const dailyYield = dayData.reduce((sum, item) => sum + (item?.power_output || 0), 0).toFixed(2);
  
  // New Summary Stats for below the graphs
  const maxPower = dayData.length > 0 ? dayData.reduce((max, item) => Math.max(max, item.power_output), 0).toFixed(2) : "0.00";
  const maxGhi = dayData.length > 0 ? dayData.reduce((max, item) => Math.max(max, item.ghi_pyr), 0).toFixed(1) : "0.0";
  const avgTemp = dayData.length > 0 ? (dayData.reduce((sum, item) => sum + item.air_temperature, 0) / dayData.length).toFixed(1) : "0.0";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">PV Forecasting & Environmental Analysis</h1>
          <p className="text-sm text-gray-500">
            Simulating output for {numPanels} x 640W Panels ({(numPanels * 0.64).toFixed(1)} kW System)
          </p>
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

      {/* Control Panel */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/4">
          <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Recorded Date</label>
          <select 
            className="w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-sm shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          >
            {availableDates.map(date => <option key={date} value={date}>{date}</option>)}
          </select>
        </div>
        <div className="w-full md:w-1/4 border-l border-gray-200 pl-6">
          <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
            <Zap className="w-3.5 h-3.5" /> Number of Panels
          </label>
          <div className="flex items-center gap-4 mt-3">
            <input 
              type="range" min="1" max="50" step="1" 
              value={numPanels} 
              onChange={(e) => setNumPanels(Number(e.target.value))}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-sm font-bold text-gray-700 w-8">{numPanels}</span>
          </div>
        </div>
        <div className="flex-1 border-l border-gray-200 pl-6">
          <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
            <ClockIcon className="w-3.5 h-3.5" /> 24-Hour Time Scrubber
          </label>
          <div className="flex items-center gap-4 mt-3">
            <input 
              type="range" min="0" max={dayData.length > 0 ? dayData.length - 1 : 0} step="1" 
              disabled={dayData.length === 0}
              value={timeIndex} 
              onChange={(e) => setTimeIndex(Number(e.target.value))}
              className="flex-1 h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#030213]"
            />
            <span className="text-sm font-bold text-[#5B7FD5] bg-blue-50 px-3 py-1.5 rounded-md border border-blue-100 min-w-[85px] text-center">
              {currentPoint?.time || '--:--'}
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Live KPI Grid (6 items) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatusCard title="Power Output" value={currentPoint ? `${currentPoint.power_output} kW` : "..."} valueColor="text-green-600" icon="plug" />
        <StatusCard title="GHI (Total Sun)" value={currentPoint ? `${currentPoint.ghi_pyr} W/m²` : "..."} valueColor="text-orange-500" icon="solar" />
        <StatusCard title="DNI (Direct Sun)" value={currentPoint ? `${currentPoint.dni} W/m²` : "..."} valueColor="text-yellow-600" icon="sun" />
        <StatusCard title="Temperature" value={currentPoint ? `${currentPoint.air_temperature}°C` : "..."} valueColor="text-red-500" icon="thermometer" />
        <StatusCard title="Humidity" value={currentPoint ? `${currentPoint.relative_humidity}%` : "..."} valueColor="text-blue-500" icon="droplets" />
        <StatusCard title="Wind Speed" value={currentPoint ? `${currentPoint.wind_speed} m/s` : "..."} valueColor="text-gray-600" icon="wind" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Solar Generation */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-widest mb-4">Solar Irradiance & Generation</h3>
          <div className="h-[250px] w-full">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-gray-400 h-full">Loading solar data...</div>
            ) : dayData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dayData}>
                  <defs>
                    <linearGradient id="colorGhi" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="time" interval={Math.floor(dayData.length / 6)} tick={{fontSize: 10}} axisLine={false} />
                  <YAxis yAxisId="left" axisLine={false} tick={{fontSize: 10}} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tick={{fontSize: 10}} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                  <Legend wrapperStyle={{fontSize: '11px', paddingTop: '10px'}} />
                  
                  <Area yAxisId="left" type="monotone" dataKey="ghi_pyr" name="GHI" stroke="#F59E0B" fill="url(#colorGhi)" strokeWidth={2} />
                  <Line yAxisId="left" type="monotone" dataKey="dhi" name="DHI" stroke="#FCD34D" dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="power_output" name="Output (kW)" stroke="#10B981" strokeWidth={3} dot={false} />
                  
                  {currentPoint && <ReferenceLine yAxisId="left" x={currentPoint.time} stroke="#030213" strokeDasharray="3 3" />}
                </AreaChart>
              </ResponsiveContainer>
            ) : null}
          </div>
          {/* Values UNDER Graph 1 */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm">
            <div className="text-center w-1/3">
              <p className="text-gray-400 text-xs font-bold uppercase">Peak GHI</p>
              <p className="text-orange-500 font-bold text-lg">{maxGhi}</p>
            </div>
            <div className="text-center w-1/3 border-x border-gray-100">
              <p className="text-gray-400 text-xs font-bold uppercase">Peak Power</p>
              <p className="text-green-600 font-bold text-lg">{maxPower} kW</p>
            </div>
            <div className="text-center w-1/3">
              <p className="text-gray-400 text-xs font-bold uppercase">Daily Yield</p>
              <p className="text-blue-600 font-bold text-lg">{dailyYield} kWh</p>
            </div>
          </div>
        </div>

        {/* Chart 2: Weather & Environmental Context */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-widest mb-4">Environmental Conditions</h3>
          <div className="h-[250px] w-full">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-gray-400 h-full">Loading weather data...</div>
            ) : dayData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dayData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="time" interval={Math.floor(dayData.length / 6)} tick={{fontSize: 10}} axisLine={false} />
                  <YAxis yAxisId="temp" axisLine={false} tick={{fontSize: 10}} domain={['dataMin - 5', 'dataMax + 5']} />
                  <YAxis yAxisId="wind" orientation="right" axisLine={false} tick={{fontSize: 10}} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                  <Legend wrapperStyle={{fontSize: '11px', paddingTop: '10px'}} />
                  
                  <Line yAxisId="temp" type="monotone" dataKey="air_temperature" name="Temp (°C)" stroke="#EF4444" strokeWidth={2} dot={false} />
                  <Line yAxisId="temp" type="monotone" dataKey="relative_humidity" name="Humidity (%)" stroke="#3B82F6" strokeWidth={2} dot={false} />
                  <Bar yAxisId="wind" dataKey="wind_speed" name="Wind (m/s)" fill="#9CA3AF" barSize={4} radius={[2, 2, 0, 0]} />
                  
                  {currentPoint && <ReferenceLine yAxisId="temp" x={currentPoint.time} stroke="#030213" strokeDasharray="3 3" />}
                </ComposedChart>
              </ResponsiveContainer>
            ) : null}
          </div>
          {/* Values UNDER Graph 2 */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm">
            <div className="text-center w-1/2 border-r border-gray-100">
              <p className="text-gray-400 text-xs font-bold uppercase">Average Temp</p>
              <p className="text-red-500 font-bold text-lg">{avgTemp}°C</p>
            </div>
            <div className="text-center w-1/2">
              <p className="text-gray-400 text-xs font-bold uppercase">Data Points</p>
              <p className="text-gray-600 font-bold text-lg">{dayData.length} Samples</p>
            </div>
          </div>
        </div>
      </div>

      {/* NEW: TABULAR DATA SECTION */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-[#5B7FD5]" /> Raw Tabular Data Log
          </h3>
          <span className="text-xs font-medium bg-white px-3 py-1 rounded-full border border-gray-200 text-gray-500">
            {selectedDate}
          </span>
        </div>
        
        <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-400 uppercase bg-white sticky top-0 border-b border-gray-200 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider">Time</th>
                <th className="px-6 py-4 font-bold tracking-wider text-green-600">Power (kW)</th>
                <th className="px-6 py-4 font-bold tracking-wider">GHI (W/m²)</th>
                <th className="px-6 py-4 font-bold tracking-wider">DNI (W/m²)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-red-500">Temp (°C)</th>
                <th className="px-6 py-4 font-bold tracking-wider text-blue-500">RH (%)</th>
                <th className="px-6 py-4 font-bold tracking-wider">Wind (m/s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dayData.map((row, idx) => (
                <tr 
                  key={idx} 
                  className={`hover:bg-blue-50 transition-colors ${idx === timeIndex ? 'bg-blue-50/50 border-l-4 border-[#030213]' : ''}`}
                  onClick={() => setTimeIndex(idx)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="px-6 py-3 font-medium text-gray-900">{row.time}</td>
                  <td className="px-6 py-3 font-bold text-green-600 bg-green-50/30">{row.power_output}</td>
                  <td className="px-6 py-3">{row.ghi_pyr}</td>
                  <td className="px-6 py-3">{row.dni}</td>
                  <td className="px-6 py-3 text-red-600">{row.air_temperature}</td>
                  <td className="px-6 py-3 text-blue-600">{row.relative_humidity}</td>
                  <td className="px-6 py-3 text-gray-500">{row.wind_speed}</td>
                </tr>
              ))}
              {dayData.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">No tabular data available for this date.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}