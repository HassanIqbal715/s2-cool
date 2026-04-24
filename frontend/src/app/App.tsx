import React, { useState } from 'react';
import {
  Home,
  Clock,
  Settings,
  Wifi,
  ChevronDown,
  BarChart3,
  Sun,
  Snowflake,
  Cpu,
  BatteryCharging,
  Sliders,
  FileText,
  BookOpen,
} from 'lucide-react';

// Assuming these exist from your previous setup
import StatusCard from '@/app/components/StatusCard';
import ChartCard from '@/app/components/ChartCard';
import RecommendationsPanel from '@/app/components/RecommendationsPanel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';

// Page Imports (Make sure you create these files in src/pages/)
import DataAnalysis from './pages/DataAnalysis';
import PVForecasting from './pages/PVForecasting';
import CoolingDemand from './pages/CoolingDemand';
import NIECOptimisation from './pages/NIECOptimisation';
import EnergyManagement from './pages/EnergyManagement';
import ControlOutput from './pages/ControlOutput';
import KPIReports from './pages/KPIReports';
import UserGuide from './pages/UserGuide';

// ---------------------------------------------------------
// Dashboard Home Component (Extracted from your original App)
// ---------------------------------------------------------
const DashboardHome = () => (
  <div className="p-6 max-w-7xl mx-auto space-y-6">
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">S2Cool System Overview</h1>
        <p className="text-sm text-gray-500">Hybrid NIEC + MVC Control Dashboard</p>
      </div>
      {/* Top Right Status Controls */}
      <div className="flex items-center gap-4 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
         <span className="text-green-600 font-medium text-sm">RUNNING</span>
         <div className="ml-3 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white text-[10px]">✓</span>
            <span>All Systems Normal</span>
          </div>
      </div>
    </div>

    {/* KPI Overview */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <StatusCard title="Outdoor Temp" value="34.0°C" valueColor="text-red-500" icon="thermometer" />
      <StatusCard title="Solar Irradiance" value="884 W/m²" valueColor="text-orange-500" icon="solar" />
      <StatusCard title="Total Power" value="2.06 kW" valueColor="text-slate-700" icon="plug" />
      <StatusCard title="System COP" value="4.6" valueColor="text-green-600" icon="smile" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
      <div className="lg:col-span-2">
        <ChartCard />
      </div>
      <div>
        <RecommendationsPanel />
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------
// Main App Component with State-Based Routing
// ---------------------------------------------------------
export default function App() {
  const [currentPage, setCurrentPage] = useState('Dashboard');

  const navItems = [
    { label: 'Dashboard', icon: Home },
    { label: 'Data Analysis', icon: BarChart3 },
    { label: 'PV Forecasting', icon: Sun },
    { label: 'Cooling Demand', icon: Snowflake },
    { label: 'NIEC Optimisation', icon: Cpu },
    { label: 'Energy Management', icon: BatteryCharging },
    { label: 'Control Output', icon: Sliders },
    { label: 'KPI Reports', icon: FileText },
    { label: 'User Guide', icon: BookOpen },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'Dashboard': return <DashboardHome />;
      case 'Data Analysis': return <DataAnalysis />;
      case 'PV Forecasting': return <PVForecasting />;
      case 'Cooling Demand': return <CoolingDemand />;
      case 'NIEC Optimisation': return <NIECOptimisation />;
      case 'Energy Management': return <EnergyManagement />;
      case 'Control Output': return <ControlOutput />;
      case 'KPI Reports': return <KPIReports />;
      case 'User Guide': return <UserGuide />;
      default: return (
        <div className="p-10 text-center text-gray-500">
          <h2 className="text-xl font-bold mb-2">{currentPage}</h2>
          <p>This page is currently under construction.</p>
        </div>
      );
    }
  };

  return (
    <div className="flex h-screen bg-[#f3f3f5] font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-[#030213] flex items-center gap-2">
             <Snowflake className="text-[#5B7FD5]" /> S2Cool
          </h2>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.label;
            return (
              <button
                key={item.label}
                onClick={() => setCurrentPage(item.label)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isActive 
                    ? 'bg-[#030213] text-white shadow-md' 
                    : 'text-[#717182] hover:bg-[#e9ebef] hover:text-[#030213]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#717182]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200 text-xs text-gray-400 text-center">
          v1.0.0 Hybrid Control
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-0">
          <div className="font-medium text-lg text-gray-800">{currentPage}</div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto">
          {renderPage()}
        </div>
      </main>

    </div>
  );
}