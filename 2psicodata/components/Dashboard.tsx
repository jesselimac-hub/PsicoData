import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import * as XLSX from 'xlsx';
import { getAggregatedData, isCritical, clearAllData } from '../services/storageService';
import { AggregatedData, Sector } from '../types';
import { AlertTriangle, Download, Users, Activity, ChevronDown, Filter, Trash2, Building2, Calendar } from 'lucide-react';
import { QUESTIONS } from '../constants';

interface DashboardProps {
  companyName: string;
  hrEmail: string;
  onLogout: () => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

// Custom Tooltip Component for Bar Chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl min-w-[200px]">
        <p className="font-bold text-white mb-3 text-base border-b border-white/10 pb-2">{label}</p>
        <div className="space-y-2">
          <div className="flex justify-between items-center gap-4 text-sm">
            <span className="text-slate-400">Risco Médio:</span>
            <span className={`font-bold ${data.avgRisk >= 4 ? 'text-red-400' : 'text-brand-400'}`}>
              {data.avgRisk} <span className="text-[10px] text-slate-600 font-normal">/ 5.0</span>
            </span>
          </div>
          <div className="flex justify-between items-center gap-4 text-sm">
            <span className="text-slate-400">Total Respostas:</span>
            <span className="text-white font-mono bg-white/5 px-2 py-0.5 rounded">{data.responseCount}</span>
          </div>
          <div className="flex justify-between items-center gap-4 text-sm">
            <span className="text-slate-400">Alertas Críticos:</span>
            <span className={`font-mono px-2 py-0.5 rounded ${data.highRiskCount > 0 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {data.highRiskCount}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Custom Tick Component for XAxis
const CustomXAxisTick = ({ x, y, payload, data }: any) => {
  const sectorData = data.find((d: any) => d.sector === payload.value);
  const critical = sectorData ? isCritical(sectorData) : false;

  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#94a3b8" fontSize={12}>
        {payload.value}
      </text>
      {critical && (
        <circle cx={0} cy={28} r={3} fill="#ef4444" />
      )}
    </g>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ companyName, hrEmail, onLogout }) => {
  const [data, setData] = useState<AggregatedData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  
  // Initialize state from localStorage if available
  const [filterSector, setFilterSector] = useState<string>(() => 
    localStorage.getItem('psicodata_filter_sector') || 'Todos'
  );
  const [filterCategory, setFilterCategory] = useState<string>(() => 
    localStorage.getItem('psicodata_filter_category') || 'Todas'
  );
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Extract unique categories from questions
  const categories = ['Todas', ...Array.from(new Set(QUESTIONS.map(q => q.category)))];

  // Persist filters to localStorage
  useEffect(() => {
    localStorage.setItem('psicodata_filter_sector', filterSector);
  }, [filterSector]);

  useEffect(() => {
    localStorage.setItem('psicodata_filter_category', filterCategory);
  }, [filterCategory]);

  const loadData = async () => {
    setLoading(true);
    // Simulate fetch - shorter delay for filter updates
    await new Promise(r => setTimeout(r, 400));
    const result = getAggregatedData(hrEmail, filterCategory, startDate, endDate);
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [filterCategory, hrEmail, startDate, endDate]);

  // Sector Filter logic (Client side)
  const filteredData = filterSector === 'Todos' 
    ? data 
    : data.filter(d => d.sector === filterSector);

  const criticalSectors = filteredData.filter(isCritical);
  const totalResponses = filteredData.reduce((acc, curr) => acc + curr.responseCount, 0);
  
  // Calculate average risk for displayed data
  const overallRisk = filteredData.length > 0 
    ? (filteredData.reduce((acc, curr) => acc + curr.avgRisk, 0) / filteredData.length).toFixed(1) 
    : 0;

  // Company-wide stats (ignoring sector filter)
  const companyTotalResponses = data.reduce((acc, curr) => acc + curr.responseCount, 0);
  const companyAvgRisk = data.length > 0
    ? (data.reduce((acc, curr) => acc + curr.avgRisk, 0) / data.length).toFixed(1)
    : 0;

  const confirmExport = () => {
    // Prepare data for Excel
    const exportData = filteredData.map(d => ({
      'Setor': d.sector,
      'Categoria': filterCategory,
      'Risco Médio': d.avgRisk,
      'Total Respostas': d.responseCount,
      'Alto Risco': d.highRiskCount
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Relatório PsicoData");

    // Generate Excel file
    XLSX.writeFile(wb, `relatorio_psicodata_${hrEmail}_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`);
    
    setShowExportModal(false);
  };

  const handleResetData = () => {
    clearAllData(hrEmail);
    setShowResetModal(false);
    loadData();
  };

  const renderLegendText = (value: string, entry: any) => {
    const sectorData = filteredData.find(d => d.sector === value);
    const critical = sectorData ? isCritical(sectorData) : false;
    
    return (
      <span className="text-slate-300 text-xs font-medium flex items-center gap-2">
        {value}
        {critical && (
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Setor Crítico"></span>
        )}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-400 animate-pulse">Atualizando inteligência...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 relative">
      
      {/* Header & Filter */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 mb-4">
        <div>
           {/* Company Tag */}
           <div className="flex flex-col gap-1 mb-2">
             <div className="flex items-center gap-2 text-brand-400 font-medium text-sm px-3 py-1 bg-brand-500/10 rounded-full w-fit border border-brand-500/20">
                <Building2 className="w-4 h-4" />
                <span>{companyName}</span>
             </div>
             <div className="text-xs text-slate-500 font-mono ml-1">
               Conta: {hrEmail}
             </div>
           </div>
           <h2 className="text-3xl font-bold text-white tracking-tight">Dashboard Estratégico</h2>
           <p className="text-slate-400 text-sm mt-1">Visão em tempo real da saúde organizacional</p>
        </div>
        
        <div className="flex flex-col gap-4 w-full xl:w-auto">
          {/* Date Filters */}
          <div className="flex flex-col sm:flex-row gap-2 w-full">
             <div className="relative group w-full sm:w-auto flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-brand-500" />
                </div>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-600 text-white py-2 pl-10 pr-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm placeholder-slate-400"
                  placeholder="Data Início"
                />
                <div className="absolute -top-2 left-2 px-1 bg-[#0f172a] text-[10px] text-brand-500 font-medium">De</div>
             </div>
             <div className="relative group w-full sm:w-auto flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-brand-500" />
                </div>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-600 text-white py-2 pl-10 pr-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm placeholder-slate-400"
                  placeholder="Data Fim"
                />
                <div className="absolute -top-2 left-2 px-1 bg-[#0f172a] text-[10px] text-brand-500 font-medium">Até</div>
             </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full">
            {/* Category Filter */}
            <div className="relative group w-full sm:w-[220px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-brand-500" />
              </div>
               <select 
                   value={filterCategory} 
                   onChange={(e) => setFilterCategory(e.target.value)}
                   className="w-full appearance-none bg-slate-800/80 border border-slate-600 text-white py-2 pl-10 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer hover:bg-slate-700 transition-colors shadow-lg text-sm"
               >
                   {categories.map(c => (
                       <option key={c} value={c}>{c}</option>
                   ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                   <ChevronDown className="h-4 w-4" />
               </div>
               <div className="absolute -top-2 left-2 px-1 bg-[#0f172a] text-[10px] text-brand-500 font-medium">Categoria</div>
            </div>

            {/* Sector Filter */}
            <div className="relative group w-full sm:w-[220px]">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Users className="h-4 w-4 text-brand-500" />
               </div>
               <select 
                   value={filterSector} 
                   onChange={(e) => setFilterSector(e.target.value)}
                   className="w-full appearance-none bg-slate-800/80 border border-slate-600 text-white py-2 pl-10 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer hover:bg-slate-700 transition-colors shadow-lg text-sm"
               >
                   <option value="Todos">Todos os Setores</option>
                   {Object.values(Sector).map(s => (
                       <option key={s} value={s}>{s}</option>
                   ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                   <ChevronDown className="h-4 w-4" />
               </div>
               <div className="absolute -top-2 left-2 px-1 bg-[#0f172a] text-[10px] text-brand-500 font-medium">Setor</div>
            </div>
          </div>
        </div>
      </div>

      {/* Company Overview Banner */}
      <div className="bg-gradient-to-r from-slate-800/80 to-slate-900/80 border border-white/10 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="flex items-center gap-4 relative z-10 w-full sm:w-auto">
           <div className="p-3 bg-brand-500/20 rounded-xl border border-brand-500/20">
             <Building2 className="w-8 h-8 text-brand-400" />
           </div>
           <div>
             <h3 className="text-xl font-bold text-white">Visão Geral da Empresa</h3>
             <p className="text-sm text-slate-400">Consolidado de todos os setores</p>
           </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-8 sm:gap-12 w-full sm:w-auto relative z-10 border-t sm:border-t-0 border-white/10 pt-4 sm:pt-0">
           <div className="text-center sm:text-right flex-1 sm:flex-none">
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Risco Global</p>
              <div className="flex items-center gap-2 justify-center sm:justify-end">
                 <Activity className={`w-5 h-5 ${Number(companyAvgRisk) >= 4 ? 'text-red-400' : 'text-emerald-400'}`} />
                 <span className={`text-3xl font-bold ${Number(companyAvgRisk) >= 4 ? 'text-red-400' : 'text-white'}`}>
                   {companyAvgRisk}
                 </span>
                 <span className="text-sm text-slate-600 font-medium mt-2">/ 5.0</span>
              </div>
           </div>
           
           <div className="w-px h-12 bg-white/10 hidden sm:block"></div>

           <div className="text-center sm:text-right flex-1 sm:flex-none">
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Total Respondentes</p>
              <div className="flex items-center gap-2 justify-center sm:justify-end">
                 <Users className="w-5 h-5 text-blue-400" />
                 <span className="text-3xl font-bold text-white">
                   {companyTotalResponses}
                 </span>
              </div>
           </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl border-l-4 border-brand-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-500/20 rounded-lg">
              <Users className="text-brand-500 w-6 h-6" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Respondentes ({filterCategory})</p>
              <h3 className="text-2xl font-bold text-white">{totalResponses}</h3>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl border-l-4 border-emerald-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <Activity className="text-emerald-500 w-6 h-6" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Risco Médio ({filterCategory})</p>
              <h3 className="text-2xl font-bold text-white">{overallRisk} <span className="text-sm font-normal text-slate-500">/ 5.0</span></h3>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl border-l-4 border-purple-500 flex flex-col justify-center">
             <p className="text-slate-400 text-sm mb-2">Ações Administrativas</p>
             <div className="flex flex-wrap gap-2">
               <button 
                onClick={() => setShowExportModal(true)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-lg transition-colors border border-white/10 text-xs sm:text-sm"
               >
                 <Download className="w-3.5 h-3.5" /> Exportar
               </button>
               <button 
                onClick={() => setShowResetModal(true)}
                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg transition-colors border border-red-500/20 text-xs sm:text-sm"
               >
                 <Trash2 className="w-3.5 h-3.5" /> Limpar Base
               </button>
             </div>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalSectors.length > 0 && (
        <div className="w-full">
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 animate-pulse">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-lg">Atenção Crítica: {filterCategory}</h3>
            </div>
            <p className="text-red-200/80 mt-1 ml-9 text-sm">
               {filterSector === 'Todos' 
                 ? 'Os seguintes setores apresentam níveis elevados de risco nesta categoria: ' 
                 : 'O setor selecionado apresenta níveis elevados de risco nesta categoria: '}
              <span className="font-bold text-white"> {criticalSectors.map(s => s.sector).join(", ")}</span>.
              Recomendamos intervenção imediata.
            </p>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart */}
        <div className="glass-panel p-6 rounded-xl min-h-[400px]">
          <h3 className="text-lg font-semibold text-white mb-6">Risco Médio por Setor: <span className="text-brand-400">{filterCategory}</span></h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis 
                dataKey="sector" 
                stroke="#94a3b8" 
                fontSize={12} 
                tick={<CustomXAxisTick data={filteredData} />} 
                interval={0}
              />
              <YAxis stroke="#94a3b8" domain={[0, 5]} />
              <Tooltip 
                content={<CustomTooltip />}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              />
              <Bar dataKey="avgRisk" fill="#6366f1" radius={[4, 4, 0, 0]}>
                {filteredData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.avgRisk > 4 ? '#ef4444' : '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-panel p-6 rounded-xl min-h-[400px]">
          <h3 className="text-lg font-semibold text-white mb-6">Participação por Setor</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={filteredData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="responseCount"
                nameKey="sector"
              >
                {filteredData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff' }} />
              <Legend formatter={renderLegendText} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Export Confirmation Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
           <div className="glass-panel p-6 rounded-xl max-w-sm w-full border border-white/10 shadow-2xl transform transition-all scale-100">
              <h3 className="text-xl font-bold text-white mb-2">Confirmar Exportação</h3>
              <p className="text-slate-400 mb-6">
                {totalResponses > 0 
                  ? "Você tem certeza que deseja exportar este relatório?" 
                  : "Não há dados disponíveis para exportação neste período."}
              </p>
              <div className="flex justify-end gap-3">
                 <button 
                   onClick={() => setShowExportModal(false)}
                   className="px-4 py-2 text-slate-300 hover:text-white transition-colors text-sm font-medium"
                 >
                   Cancelar
                 </button>
                 <button 
                   onClick={confirmExport}
                   disabled={totalResponses === 0}
                   className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-lg ${
                     totalResponses > 0 
                       ? "bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/20" 
                       : "bg-slate-700 text-slate-400 cursor-not-allowed"
                   }`}
                 >
                   Exportar
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
           <div className="glass-panel p-6 rounded-xl max-w-sm w-full border border-red-500/20 shadow-2xl transform transition-all scale-100">
              <div className="flex items-center gap-3 mb-2 text-red-500">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-xl font-bold text-white">Limpar Base de Dados?</h3>
              </div>
              <p className="text-slate-400 mb-6">
                Essa ação é irreversível. Todos os dados coletados até o momento serão apagados permanentemente.
              </p>
              <div className="flex justify-end gap-3">
                 <button 
                   onClick={() => setShowResetModal(false)}
                   className="px-4 py-2 text-slate-300 hover:text-white transition-colors text-sm font-medium"
                 >
                   Cancelar
                 </button>
                 <button 
                   onClick={handleResetData}
                   className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors text-sm shadow-lg shadow-red-500/20"
                 >
                   Sim, limpar tudo
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;