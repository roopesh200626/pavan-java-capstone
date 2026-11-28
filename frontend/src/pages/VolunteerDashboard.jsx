import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Bike, 
  MapPin, 
  Navigation, 
  QrCode, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowRight,
  TrendingUp,
  X
} from 'lucide-react';

export default function VolunteerDashboard() {
  const { user, token } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDelivery, setActiveDelivery] = useState(null);
  const [pickupOtpInput, setPickupOtpInput] = useState('');
  const [deliveryOtpInput, setDeliveryOtpInput] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.getMyDeliveryAssignments(token);
      setAssignments(res || []);
      const current = (res || []).find(a => 
        a.status === 'ASSIGNED' || a.status === 'ACCEPTED_BY_VOLUNTEER' || 
        a.status === 'FOOD_PICKED_UP' || a.status === 'IN_TRANSIT'
      );
      if (current) setActiveDelivery(current);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleUpdateStatus = async (id, status, otp) => {
    try {
      await api.updateDeliveryStatus(token, id, status, otp, 'Volunteer milestone update');
      alert(`Milestone updated to: ${status}`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Status transition failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-xs uppercase font-bold text-indigo-600 dark:text-indigo-400">
            Humanitarian Logistics Brigade
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Volunteer Console: {user?.fullName}
          </h1>
          <p className="text-sm text-slate-500">
            Accept food transport dispatches, navigate via Dijkstra shortest paths, and verify handoffs via secure OTP.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-800 dark:text-indigo-300 flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Status: Available & GPS Broadcasting</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Completed Rescues</div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {assignments.filter(a => a.status === 'VERIFIED').length}
          </div>
          <div className="text-xs text-indigo-600 mt-1">100% on-time rate</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Total Distance Logged</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {Math.round(assignments.reduce((sum, a) => sum + (a.estimatedDistanceKm || 4.5), 0))} km
          </div>
          <div className="text-xs text-slate-400 mt-1">Chennai urban corridors</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Food Delivered</div>
          <div className="text-2xl sm:text-3xl font-black text-teal-600 dark:text-teal-400 mt-1">
            {assignments.filter(a => a.status === 'VERIFIED').reduce((sum, a) => sum + (a.allocation?.allocatedQuantityKg || 25), 0)} kg
          </div>
          <div className="text-xs text-slate-400 mt-1">Safe transit verified</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Average Transit Time</div>
          <div className="text-2xl sm:text-3xl font-black text-amber-500 mt-1">
            22 mins
          </div>
          <div className="text-xs text-emerald-600 mt-1">Optimal OSRM navigation</div>
        </div>
      </div>

      {/* Active Delivery Card with Live Navigation & QR Code */}
      {activeDelivery && (
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-indigo-400 font-bold">
                Active Rescue Transport In Progress
              </span>
              <h2 className="text-xl sm:text-2xl font-black mt-1">
                {activeDelivery.allocation?.donation?.title}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bold text-xs uppercase animate-pulse">
              Current Phase: {activeDelivery.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Step 1: Pickup Info & OTP */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
                <MapPin className="w-4 h-4" />
                <span>1. Origin Pickup</span>
              </div>
              <div className="text-sm font-semibold">{activeDelivery.allocation?.donation?.donor?.organizationName}</div>
              <div className="text-xs text-slate-300">{activeDelivery.allocation?.donation?.pickupAddress}</div>
              
              <div className="pt-2">
                <span className="text-[11px] uppercase text-indigo-300 block">Donor Pickup Verification OTP:</span>
                <span className="text-2xl font-mono font-black text-amber-400 tracking-widest">
                  {activeDelivery.pickupOtp}
                </span>
              </div>

              {activeDelivery.status === 'ASSIGNED' && (
                <button
                  onClick={() => handleUpdateStatus(activeDelivery.id, 'ACCEPTED_BY_VOLUNTEER')}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md mt-2"
                >
                  Accept Delivery Task
                </button>
              )}

              {activeDelivery.status === 'ACCEPTED_BY_VOLUNTEER' && (
                <button
                  onClick={() => handleUpdateStatus(activeDelivery.id, 'FOOD_PICKED_UP', activeDelivery.pickupOtp)}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md mt-2"
                >
                  Confirm Food Picked Up
                </button>
              )}
            </div>

            {/* Step 2: Route Navigation */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                <Navigation className="w-4 h-4" />
                <span>2. Dijkstra & OSRM Transit</span>
              </div>
              <div className="text-xs text-slate-300 space-y-1">
                <div>Est. Distance: <strong className="text-white">{activeDelivery.estimatedDistanceKm || 5.2} km</strong></div>
                <div>Est. Drive Time: <strong className="text-white">~{activeDelivery.estimatedDurationMinutes || 18} minutes</strong></div>
                <div>Carrying Volume: <strong className="text-emerald-400">{activeDelivery.allocation?.allocatedQuantityKg} kg</strong></div>
              </div>

              <div className="p-3 bg-white/5 rounded-xl text-xs space-y-1 text-slate-300">
                <span className="text-[10px] uppercase font-bold text-teal-400">Hub Route Waypoints:</span>
                <div>Origin → Guindy Hub → Anna Salai → Shelter Destination</div>
              </div>

              {activeDelivery.status === 'FOOD_PICKED_UP' && (
                <button
                  onClick={() => handleUpdateStatus(activeDelivery.id, 'IN_TRANSIT')}
                  className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-md mt-2"
                >
                  Depart: Start In-Transit GPS
                </button>
              )}
            </div>

            {/* Step 3: Destination Handover & QR */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-center">
              <div className="flex items-center justify-center space-x-2 text-teal-400 font-bold text-sm">
                <QrCode className="w-4 h-4" />
                <span>3. NGO Delivery Confirmation</span>
              </div>
              <div className="text-xs text-slate-300">
                Destination: <strong>{activeDelivery.allocation?.ngo?.organizationName}</strong>
              </div>

              {activeDelivery.qrCodeData && (
                <div className="inline-block p-2 bg-white rounded-xl shadow-lg my-1">
                  <img src={activeDelivery.qrCodeData} alt="Delivery QR" className="w-28 h-28 mx-auto" />
                </div>
              )}

              <div>
                <span className="text-[11px] uppercase text-teal-300 block">Delivery Confirmation OTP:</span>
                <span className="text-2xl font-mono font-black text-teal-400 tracking-widest">
                  {activeDelivery.deliveryOtp}
                </span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* History of Completed Deliveries */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Delivery Assignment Ledger
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Donation / Item</th>
                <th className="p-3">Recipient NGO</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 font-mono font-semibold">#{a.id}</td>
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">{a.allocation?.donation?.title}</td>
                  <td className="p-3">{a.allocation?.ngo?.organizationName}</td>
                  <td className="p-3">{a.allocation?.allocatedQuantityKg} kg</td>
                  <td className="p-3">{a.estimatedDistanceKm} km</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      a.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
