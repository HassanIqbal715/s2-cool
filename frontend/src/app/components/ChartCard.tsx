import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

// Generate mock data for the charts
const generateSolarData = () => {
  const data = [];
  for (let i = 0; i < 50; i++) {
    data.push({
      time: `12:${String(i).padStart(2, '0')}`,
      value: 90 + Math.sin(i / 5) * 15 + Math.random() * 10,
    });
  }
  return data;
};

const generateDemandData = () => {
  const data = [];
  for (let i = 0; i < 30; i++) {
    data.push({
      time: `12:${String(i).padStart(2, '0')}`,
      cooling1: 80 + Math.sin(i / 4) * 10 + Math.random() * 8,
      cooling2: 75 + Math.sin(i / 3) * 15 + Math.random() * 10,
    });
  }
  return data;
};

const generateGridData = () => {
  const data = [];
  for (let i = 0; i < 30; i++) {
    data.push({
      time: `12:${String(i).padStart(2, '0')}`,
      import1: 120 + Math.sin(i / 5) * 8 + Math.random() * 5,
      import2: 95 + Math.sin(i / 4) * 10 + Math.random() * 8,
    });
  }
  return data;
};

export default function ChartCard() {
  const solarData = generateSolarData();
  const demandData = generateDemandData();
  const gridData = generateGridData();

  return (
    <div className="space-y-4">
      {/* Solar Power Chart - Full Width */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h3 className="text-gray-700 text-sm mb-3">Solar Power (kW)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={solarData}>
            <defs>
              <linearGradient id="solarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#FDE68A" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
              interval={10}
            />
            <YAxis 
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#E5E7EB' }}
              domain={[60, 110]}
              ticks={[60, 90, 110]}
            />
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#F59E0B" 
              strokeWidth={2}
              fill="url(#solarGradient)" 
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex justify-between text-xs text-gray-500 mt-1 px-2">
          <span>12:00</span>
          <span>12:00</span>
          <span>12:15</span>
          <span>12:30</span>
        </div>
      </div>

      {/* Bottom Charts Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Cooling Demand */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-gray-700 text-sm mb-3">Cooling Demand (kW)</h3>
          
          {/* Chart 1 - Orange */}
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={demandData}>
              <defs>
                <linearGradient id="coolingGradient1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FDE68A" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                domain={[60, 100]}
                ticks={[60, 80, 100]}
              />
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <Area 
                type="monotone" 
                dataKey="cooling1" 
                stroke="#F59E0B" 
                strokeWidth={2}
                fill="url(#coolingGradient1)" 
              />
            </AreaChart>
          </ResponsiveContainer>

          {/* Chart 2 - Green */}
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={demandData}>
              <defs>
                <linearGradient id="coolingGradient2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#D1FAE5" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                interval={8}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                domain={[60, 100]}
                ticks={[60, 100]}
              />
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <Area 
                type="monotone" 
                dataKey="cooling2" 
                stroke="#10B981" 
                strokeWidth={2}
                fill="url(#coolingGradient2)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Grid Power Import */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-gray-700 text-sm mb-3">Grid Power Import (kW)</h3>
          
          {/* Chart 1 - Blue */}
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={gridData}>
              <defs>
                <linearGradient id="gridGradient1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B7FD5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#DBEAFE" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                domain={[120, 130]}
                ticks={[120, 130]}
              />
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <Area 
                type="monotone" 
                dataKey="import1" 
                stroke="#5B7FD5" 
                strokeWidth={2}
                fill="url(#gridGradient1)" 
              />
            </AreaChart>
          </ResponsiveContainer>

          {/* Chart 2 - Green */}
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={gridData}>
              <defs>
                <linearGradient id="gridGradient2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#D1FAE5" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 9 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                interval={8}
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                domain={[90, 130]}
                ticks={[90, 130]}
              />
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <Area 
                type="monotone" 
                dataKey="import2" 
                stroke="#10B981" 
                strokeWidth={2}
                fill="url(#gridGradient2)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
