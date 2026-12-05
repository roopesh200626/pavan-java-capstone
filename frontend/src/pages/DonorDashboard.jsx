import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  PlusCircle, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Leaf, 
  MapPin, 
  Award, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Download,
  X,
  PieChart as PieIcon,
  BarChart3,
  Pencil
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function DonorDashboard() {
  const { user, token } = useAuth();
  const [donations, setDonations] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDonationId, setEditingDonationId] = useState(null);
  const [matchModalDonation, setMatchModalDonation] = useState(null);
  const [matches, setMatches] = useState([]);
  const [matchLoading, setMatchLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'COOKED_MEALS',
    totalQuantityKg: 25,
    estimatedMealCount: 60,
    isVegetarian: true,
    allergenInfo: 'None',
    safetyChecklistCompleted: true,
    storageRequirement: 'HOT',
    pickupAddress: user?.address || 'Guindy, Chennai, Tamil Nadu',
    pickupLatitude: user?.latitude || 13.0105,
    pickupLongitude: user?.longitude || 80.2207,
    safeConsumptionDeadline: new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 16)
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [donRes, certRes] = await Promise.all([
        api.getMyDonations(token),
        api.getCertificates(token)
      ]);
      setDonations(donRes || []);
      setCertificates(certRes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const openCreateModal = () => {
    setEditingDonationId(null);
    setFormData({
      title: '',
      description: '',
      category: 'COOKED_MEALS',
      totalQuantityKg: 25,
      estimatedMealCount: 60,
      isVegetarian: true,
      allergenInfo: 'None',
      safetyChecklistCompleted: true,
      storageRequirement: 'HOT',
      pickupAddress: user?.address || 'Guindy, Chennai, Tamil Nadu',
      pickupLatitude: user?.latitude || 13.0105,
      pickupLongitude: user?.longitude || 80.2207,
      safeConsumptionDeadline: new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 16)
    });
    setShowModal(true);
  };

  const openEditModal = (d) => {
    setEditingDonationId(d.id);
    setFormData({
      title: d.title || '',
      description: d.description || '',
      category: d.category || 'COOKED_MEALS',
      totalQuantityKg: d.totalQuantityKg || 25,
      estimatedMealCount: d.estimatedMealCount || 60,
      isVegetarian: d.isVegetarian !== undefined ? d.isVegetarian : true,
      allergenInfo: d.allergenInfo || 'None',
      safetyChecklistCompleted: true,
      storageRequirement: d.storageRequirement || 'HOT',
      pickupAddress: d.pickupAddress || user?.address || 'Chennai',
      pickupLatitude: d.pickupLatitude || user?.latitude || 13.0105,
      pickupLongitude: d.pickupLongitude || user?.longitude || 80.2207,
      safeConsumptionDeadline: (d.safeConsumptionDeadline || new Date(Date.now() + 5 * 3600 * 1000).toISOString()).slice(0, 16)
    });
    setShowModal(true);
  };

  const handleCreateDonation = async (e) => {
    e.preventDefault();
    try {
      if (editingDonationId) {
        await api.updateDonation(token, editingDonationId, formData);
      } else {
        await api.createDonation(token, formData);
      }
      setShowModal(false);
      setEditingDonationId(null);
      fetchData();
    } catch (err) {
      alert(err.message || 'Error saving donation');
    }
  };

  const handlePreviewMatches = async (donation) => {
    setMatchModalDonation(donation);
    setMatchLoading(true);
    try {
      const res = await api.previewMatches(token, donation.id);
      setMatches(res || []);
    } catch (e) {
      alert('Error previewing matches');
    } finally {
      setMatchLoading(false);
    }
  };

  const handleExecuteAllocation = async (donationId) => {
    try {
      await api.executeAllocation(token, donationId);
      alert('Greedy Multi-NGO Allocation successfully executed!');
      setMatchModalDonation(null);
      fetchData();
    } catch (err) {
      alert(err.message || 'Error running allocation');
    }
  };

  // Compute live countdown
  const getRemainingTimeStr = (deadlineStr) => {
    const diff = new Date(deadlineStr) - new Date();
    if (diff <= 0) return 'EXPIRED';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  };

  // Visualization Data
  const categoryData = React.useMemo(() => {
    const counts = {};
    donations.forEach(d => {
      const cat = d.category ? d.category.replace(/_/g, ' ') : 'Other';
      counts[cat] = (counts[cat] || 0) + (d.totalQuantityKg || 0);
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [donations]);

  const statusData = React.useMemo(() => {
    const counts = { AVAILABLE: 0, ALLOCATED: 0, DELIVERED: 0, EXPIRED: 0 };
    donations.forEach(d => {
      if (counts[d.status] !== undefined) counts[d.status] += 1;
      else counts[d.status] = 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [donations]);

  const COLORS = ['#10b981', '#06b6d4', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400">
            Donor Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {user?.organizationName || user?.fullName}
          </h1>
          <p className="text-sm text-slate-500">
            Log surplus food, view live algorithmic matches, and track verified NGO deliveries.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-500/20 flex items-center space-x-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Food Donation</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Total Donated</div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {donations.reduce((sum, d) => sum + (d.totalQuantityKg || 0), 0)} kg
          </div>
          <div className="text-xs text-emerald-600 mt-1 flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>High rescue efficiency</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Active Listings</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {donations.filter(d => d.status === 'AVAILABLE' || d.status === 'MATCHED').length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Ready for allocation</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Estimated Meals</div>
          <div className="text-2xl sm:text-3xl font-black text-teal-600 dark:text-teal-400 mt-1">
            {donations.reduce((sum, d) => sum + (d.estimatedMealCount || 0), 0)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Beneficiaries supported</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">CO₂ Avoided</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-500 mt-1">
            {Math.round(donations.reduce((sum, d) => sum + (d.totalQuantityKg || 0), 0) * 2.5)} kg
          </div>
          <div className="text-xs text-emerald-600 mt-1">Sustainability score</div>
        </div>
      </div>

      {/* Visual Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-base">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <h3>Donation Quantity by Food Category (Kg)</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData.length ? categoryData : [{ name: 'Cooked Meals', value: 25 }]}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
                <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} name="Kg Donated" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-base">
            <PieIcon className="w-5 h-5 text-teal-600" />
            <h3>Donation Distribution by Lifecycle Status</h3>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData.filter(s => s.count > 0).length ? statusData.filter(s => s.count > 0) : [{ name: 'AVAILABLE', count: 1 }]}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={5}
                  dataKey="count"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  fontSize={11}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Donations List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Your Food Donations & Live Lifecycles
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            {donations.length} total entries
          </span>
        </div>

        {donations.length === 0 ? (
          <div className="text-center py-12 text-slate-500 space-y-2">
            <p>No food donations logged yet.</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-emerald-600 dark:text-emerald-400 text-sm font-semibold hover:underline"
            >
              Create your first donation now →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {donations.map((d) => {
              const countdown = getRemainingTimeStr(d.safeConsumptionDeadline);
              const isUrgent = countdown.includes('0h') || countdown.includes('1h');

              return (
                <div 
                  key={d.id} 
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 mb-1">
                        {d.category.replace('_', ' ')}
                      </span>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">
                        {d.title}
                      </h3>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      d.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                      d.status === 'EXPIRED' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {d.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400 py-2 border-y border-slate-200 dark:border-slate-800">
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Total / Rem</span>
                      <strong className="text-slate-800 dark:text-slate-200">{d.totalQuantityKg}kg / {d.remainingQuantityKg}kg</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Meals</span>
                      <strong className="text-slate-800 dark:text-slate-200">~{d.estimatedMealCount} servings</strong>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400">Countdown</span>
                      <strong className={isUrgent ? 'text-rose-600 dark:text-rose-400 font-bold animate-pulse' : 'text-slate-800 dark:text-slate-200'}>
                        {countdown}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 truncate max-w-[200px]">
                      📍 {d.pickupAddress}
                    </span>
                    {d.status === 'AVAILABLE' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEditModal(d)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold flex items-center space-x-1 transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handlePreviewMatches(d)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center space-x-1.5 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Run AI Match</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Downloadable Donation Certificates */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-lg">
          <Award className="w-5 h-5 text-amber-500" />
          <h2>Your Verified Rescue Impact Certificates</h2>
        </div>
        
        {certificates.length === 0 ? (
          <p className="text-xs text-slate-500">
            Certificates will be automatically minted here once an NGO receipt is completed and verified via OTP.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-600">{c.certificateNumber}</span>
                  <span className="text-[11px] text-slate-400">{c.issueDate}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{c.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">{c.description}</p>
                <div className="pt-2">
                  <button 
                    onClick={() => window.print()}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Print / Save PDF Certificate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Create Food Donation */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editingDonationId ? 'Update Food Donation' : 'Create Food Donation'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDonation} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 50 Servings Vegetable Biryani"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="COOKED_MEALS">Cooked Meals</option>
                    <option value="PACKAGED_FOOD">Packaged Food</option>
                    <option value="FRUITS_AND_VEGETABLES">Fruits & Vegetables</option>
                    <option value="BAKERY_PRODUCTS">Bakery Products</option>
                    <option value="DAIRY_PRODUCTS">Dairy Products</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Storage Condition</label>
                  <select
                    value={formData.storageRequirement}
                    onChange={(e) => setFormData({ ...formData, storageRequirement: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="HOT">Hot (&gt;65°C)</option>
                    <option value="AMBIENT">Ambient Room Temp</option>
                    <option value="REFRIGERATED">Refrigerated (&lt;5°C)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Quantity (Kilograms)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.totalQuantityKg}
                    onChange={(e) => setFormData({ ...formData, totalQuantityKg: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Estimated Meals</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.estimatedMealCount}
                    onChange={(e) => setFormData({ ...formData, estimatedMealCount: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Safe Consumption Deadline</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.safeConsumptionDeadline}
                  onChange={(e) => setFormData({ ...formData, safeConsumptionDeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Pickup Address (Chennai)</label>
                <input
                  type="text"
                  required
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-1">
                <div className="flex items-center space-x-2 font-semibold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Food Safety Checklist Verified</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  You certify that food was stored at safe temperature and complies with FSSAI hygiene guidelines.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-500/20"
              >
                {editingDonationId ? 'Save Updated Food Details' : 'Publish Donation to Network'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Preview Matches & Run Greedy Allocation */}
      {matchModalDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase">Intelligent Multi-Factor Engine</span>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  Ranked Matches for: {matchModalDonation.title}
                </h3>
              </div>
              <button onClick={() => setMatchModalDonation(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {matchLoading ? (
              <div className="py-12 text-center text-xs text-slate-500 animate-pulse">
                Evaluating candidate NGOs via weighted algorithm formula...
              </div>
            ) : matches.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No matching NGO requirements found within the 35km radius or safety window.
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
                  Formula: <code>(0.40 × Urgency) + (0.30 × Proximity) + (0.20 × Quantity) + (0.10 × Waiting)</code>
                </p>

                <div className="space-y-3">
                  {matches.map((m, idx) => (
                    <div key={idx} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          #{idx + 1} {m.ngoName}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-xs">
                          {m.totalScore} / 100
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{m.explanation}</p>
                      <div className="flex items-center space-x-4 text-[11px] text-slate-500">
                        <span>Distance: {m.distanceKm} km</span>
                        <span>Est. Transit: ~{m.estimatedDeliveryMinutes} mins</span>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleExecuteAllocation(matchModalDonation.id)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Execute Greedy Multi-NGO Allocation Now</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
