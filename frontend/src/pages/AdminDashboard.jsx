import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  ShieldCheck, 
  Users, 
  Leaf, 
  TrendingUp, 
  FileText, 
  AlertOctagon, 
  BarChart2, 
  Sparkles,
  Download,
  CheckCircle2,
  XCircle,
  MapPin
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line 
} from 'recharts';

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [anRes, uRes, logRes, compRes] = await Promise.all([
        api.getAdminAnalytics(token),
        api.getAdminUsers(token),
        api.getActivityLogs(token),
        api.getComplaints(token)
      ]);
      setAnalytics(anRes);
      setUsersList(uRes || []);
      setActivityLogs(logRes || []);
      setComplaints(compRes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleToggleUser = async (uId, active, verified) => {
    try {
      await api.updateUserStatus(token, uId, active, verified);
      fetchData();
    } catch (e) {
      alert('Error updating user');
    }
  };

  const handleExportCSV = () => {
    if (!analytics) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Rescued Food (kg)', analytics.totalRescuedKg],
      ['Total Donated Food (kg)', analytics.totalDonatedKg],
      ['Total Meals Distributed', analytics.totalMealsDistributed],
      ['Rescue Rate (%)', analytics.foodRescueRatePercent],
      ['Wastage (%)', analytics.foodWastagePercent],
      ['CO2 Avoided (kg)', analytics.carbonEmissionsAvoidedKg],
      ['Water Saved (Liters)', analytics.waterSavedLiters]
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `food_rescue_audit_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400">
            System Architecture & Executive Oversight
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Global Administration Console
          </h1>
          <p className="text-sm text-slate-500">
            Real-time algorithmic decision inspection, ESG analytics, and user compliance verification.
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export CSV Audit</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md flex items-center space-x-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {['overview', 'users', 'hotspots', 'benchmark', 'activity'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors ${
              activeTab === tab 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-8">
          
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs uppercase font-semibold text-slate-500">Rescued / Donated</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {analytics.totalRescuedKg} / {analytics.totalDonatedKg} kg
              </div>
              <div className="text-xs text-emerald-600 mt-1 font-semibold">
                {analytics.foodRescueRatePercent}% Rescue Success
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs uppercase font-semibold text-slate-500">Total Beneficiary Meals</span>
              <div className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">
                {Number(analytics.totalMealsDistributed).toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 mt-1">Distributed to 16 NGOs</div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs uppercase font-semibold text-slate-500">Carbon Abatement</span>
              <div className="text-2xl font-black text-emerald-500 mt-1">
                {Number(analytics.carbonEmissionsAvoidedKg).toLocaleString()} kg CO₂
              </div>
              <div className="text-xs text-emerald-600 mt-1">Validated FAO 2.5x metric</div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs uppercase font-semibold text-slate-500">Water Conserved</span>
              <div className="text-2xl font-black text-indigo-500 mt-1">
                {Number(analytics.waterSavedLiters).toLocaleString()} L
              </div>
              <div className="text-xs text-slate-400 mt-1">Virtual footprint saved</div>
            </div>
          </div>

          {/* Monthly Trends Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Monthly Food Rescue vs Demand Trajectory
                </h3>
                <p className="text-xs text-slate-500">Aggregate kilograms redistributed across Chennai zones</p>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
                  <Legend />
                  <Bar dataKey="donatedKg" fill="#3b82f6" name="Donated (Kg)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="requestedKg" fill="#f59e0b" name="Requested (Kg)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rescuedKg" fill="#10b981" name="Rescued (Kg)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: USER MANAGEMENT & VERIFICATION */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Platform Organizations & Users Directory
            </h3>
            <span className="text-xs text-slate-500">{usersList.length} registered accounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3">User / Org</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Verified</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3">
                      <div className="font-bold text-slate-900 dark:text-white">{u.organizationName || u.fullName}</div>
                      <div className="text-[11px] text-slate-400">{u.address}</div>
                    </td>
                    <td className="p-3 font-mono">{u.email}</td>
                    <td className="p-3 font-semibold">{u.role}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {u.verified ? 'VERIFIED' : 'PENDING'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {u.active ? 'ACTIVE' : 'DEACTIVATED'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleToggleUser(u.id, !u.active, u.verified)}
                        className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[11px] font-semibold"
                      >
                        {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleToggleUser(u.id, u.active, !u.verified)}
                        className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 text-[11px] font-semibold"
                      >
                        Verify Org
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DEMAND FORECASTING & GEOGRAPHICAL HOTSPOTS */}
      {activeTab === 'hotspots' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Chennai Zones Heatmap Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                High-Demand Food Shortage Hotspots (Chennai)
              </h3>
              <div className="space-y-3">
                {(analytics.hotspots || []).map((h, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">📍 {h.area}</div>
                      <div className="text-xs text-slate-400">Lat: {h.lat}, Lng: {h.lng}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-rose-600 dark:text-rose-400 text-sm">{h.demandKg} kg required</div>
                      <div className="text-[11px] text-slate-500">Intensity: {(h.intensity * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Demand Forecaster Algorithm Result */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Statistical Moving Average Demand Forecast
              </h3>
              <p className="text-xs text-slate-500">
                Calculated via Java <code>DemandForecaster</code> weighted moving averages.
              </p>

              <div className="space-y-3">
                {(analytics.demandForecasts || []).slice(0, 5).map((df, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{df.areaName}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        df.trend === 'INCREASING' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {df.trend}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Predicted Demand: <strong>{df.predictedDemandKg} kg (~{df.predictedMealCount} meals)</strong>
                    </div>
                    <div className="text-[11px] text-slate-400">{df.message}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: BENCHMARK COMPARISON */}
      {activeTab === 'benchmark' && analytics && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs uppercase font-bold text-emerald-600">Empirical Benchmark Evaluation</span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Manual Phone Allocation vs. Antigravity Intelligent Engine
            </h3>
            <p className="text-xs text-slate-500">
              Measurable comparative metrics demonstrating computational optimization and efficiency gains.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Intelligent Engine */}
            <div className="p-6 rounded-3xl bg-emerald-500/10 border-2 border-emerald-500 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-lg text-emerald-800 dark:text-emerald-300">
                  {analytics.intelligentBenchmark?.method}
                </h4>
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs uppercase">
                  Proposed System
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex justify-between py-1 border-b border-emerald-500/20">
                  <span>Rescue Efficiency Rate:</span>
                  <strong className="text-emerald-600 font-extrabold">{analytics.intelligentBenchmark?.rescueRatePercent}%</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-500/20">
                  <span>Avg Delivery Distance:</span>
                  <strong>{analytics.intelligentBenchmark?.avgDeliveryDistanceKm} km</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-500/20">
                  <span>Urgency Fulfillment Match:</span>
                  <strong className="text-emerald-600">{analytics.intelligentBenchmark?.avgUrgencyFulfilled}%</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-emerald-500/20">
                  <span>CO₂ Avoided:</span>
                  <strong>{analytics.intelligentBenchmark?.carbonEmissionsAvoidedKg} kg</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span>Algorithm Runtime:</span>
                  <strong className="font-mono text-emerald-600">{analytics.intelligentBenchmark?.computationalTimeMs} ms</strong>
                </div>
              </div>
            </div>

            {/* Manual Distribution */}
            <div className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-lg text-slate-700 dark:text-slate-300">
                  {analytics.manualBenchmark?.method}
                </h4>
                <span className="px-3 py-1 rounded-full bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase">
                  Traditional Baseline
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span>Rescue Efficiency Rate:</span>
                  <strong className="text-rose-600">{analytics.manualBenchmark?.rescueRatePercent}%</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span>Avg Delivery Distance:</span>
                  <strong>{analytics.manualBenchmark?.avgDeliveryDistanceKm} km</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span>Urgency Fulfillment Match:</span>
                  <strong className="text-rose-500">{analytics.manualBenchmark?.avgUrgencyFulfilled}%</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span>CO₂ Avoided:</span>
                  <strong>{analytics.manualBenchmark?.carbonEmissionsAvoidedKg} kg</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span>Coordination Latency:</span>
                  <strong className="font-mono text-slate-500">~30 mins manual calls</strong>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {activeTab === 'activity' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Administrative & System Activity Logs
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Actor Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                {activityLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3 text-slate-400">{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Recent'}</td>
                    <td className="p-3 text-slate-800 dark:text-slate-200 font-sans">{log.actorEmail}</td>
                    <td className="p-3">{log.actorRole}</td>
                    <td className="p-3 font-bold text-emerald-600">{log.action}</td>
                    <td className="p-3 font-sans text-slate-600 dark:text-slate-400">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
