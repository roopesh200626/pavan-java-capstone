import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Building2, 
  PlusCircle, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  MapPin, 
  Clock, 
  Key, 
  Star,
  Sparkles,
  AlertCircle,
  X
} from 'lucide-react';

export default function NgoDashboard() {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [availableDonations, setAvailableDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReqModal, setShowReqModal] = useState(false);
  const [verifyDeliveryId, setVerifyDeliveryId] = useState(null);
  const [verifyOtp, setVerifyOtp] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('Food arrived hot, fresh and in excellent condition!');

  // Requirement form
  const [reqForm, setReqForm] = useState({
    title: '',
    description: '',
    preferredCategory: 'COOKED_MEALS',
    requiredQuantityKg: 30,
    requiredMealCount: 75,
    requiresVegetarianOnly: false,
    urgency: 'HIGH',
    deliveryAddress: user?.address || 'T. Nagar, Chennai, Tamil Nadu',
    deliveryLatitude: user?.latitude || 13.0418,
    deliveryLongitude: user?.longitude || 80.2341,
    maxStorageCapacityKg: 100
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reqRes, allocRes, availRes] = await Promise.all([
        api.getMyRequests(token),
        api.getMyAllocations(token),
        api.getAvailableDonations(token)
      ]);
      setRequests(reqRes || []);
      setAllocations(allocRes || []);
      setAvailableDonations(availRes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      await api.createRequest(token, reqForm);
      setShowReqModal(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Error creating requirement');
    }
  };

  const handleRespondAllocation = async (allocId, accept) => {
    const reason = accept ? 'Accepted by shelter' : prompt('Enter rejection reason:') || 'Capacity full';
    try {
      await api.respondToAllocation(token, allocId, accept, reason);
      alert(accept ? 'Allocation accepted! Dispatching nearest volunteer...' : 'Allocation declined.');
      fetchData();
    } catch (err) {
      alert(err.message || 'Error updating allocation');
    }
  };

  const handleVerifyDelivery = async (e) => {
    e.preventDefault();
    try {
      await api.updateDeliveryStatus(token, verifyDeliveryId, 'VERIFIED', verifyOtp, 'Verified via NGO OTP');
      if (feedbackRating) {
        await api.submitNgoDeliveryFeedback(token, verifyDeliveryId, feedbackRating, feedbackComments);
      }
      alert('Delivery successfully verified! Digital certificate awarded to donor and volunteer.');
      setVerifyDeliveryId(null);
      fetchData();
    } catch (err) {
      alert(err.message || 'OTP verification failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-xs uppercase font-bold text-teal-600 dark:text-teal-400">
            NGO & Shelter Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {user?.organizationName || user?.fullName}
          </h1>
          <p className="text-sm text-slate-500">
            Post food demands, accept algorithmic matches, and verify incoming humanitarian dispatches.
          </p>
        </div>
        <button
          onClick={() => setShowReqModal(true)}
          className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-md shadow-teal-500/20 flex items-center space-x-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post Meal Requirement</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Open Demands</div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {requests.filter(r => r.status === 'OPEN').length}
          </div>
          <div className="text-xs text-teal-600 mt-1">Awaiting donor match</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Matched Allocations</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {allocations.filter(a => a.status === 'PENDING_ACCEPTANCE').length}
          </div>
          <div className="text-xs text-amber-500 mt-1">Action required (Accept/Reject)</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Active Deliveries</div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {allocations.filter(a => a.status === 'VOLUNTEER_ASSIGNED' || a.status === 'IN_TRANSIT').length}
          </div>
          <div className="text-xs text-slate-400 mt-1">En route to shelter</div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs uppercase font-semibold text-slate-500">Total Food Received</div>
          <div className="text-2xl sm:text-3xl font-black text-teal-600 dark:text-teal-400 mt-1">
            {allocations.filter(a => a.status === 'COMPLETED').reduce((acc, a) => acc + (a.allocatedQuantityKg || 0), 0)} kg
          </div>
          <div className="text-xs text-emerald-600 mt-1">Zero waste achieved</div>
        </div>
      </div>

      {/* Incoming / Matched Allocations */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Intelligent Food Matches For Your Shelter
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {allocations.length} total allocations
          </span>
        </div>

        {allocations.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm">
            No active allocations currently assigned. Create a food requirement above to trigger automated matching!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allocations.map((a) => (
              <div 
                key={a.id} 
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-600">
                      Match Score: {a.matchScore} / 100
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      {a.donation?.title}
                    </h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    a.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                    a.status === 'PENDING_ACCEPTANCE' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                    'bg-slate-200 text-slate-800'
                  }`}>
                    {a.status}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div><strong>Donor:</strong> {a.donation?.donor?.organizationName || a.donation?.donor?.fullName} ({a.donation?.donor?.phoneNumber || 'Contact available'})</div>
                  <div><strong>Allocated Share:</strong> {a.allocatedQuantityKg}kg (~{a.allocatedMealCount} meals)</div>
                  <div><strong>Pickup Origin:</strong> {a.donation?.pickupAddress}</div>
                  <div className="text-[11px] text-emerald-600">{a.matchExplanation}</div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-1">
                  {a.status === 'PENDING_ACCEPTANCE' && (
                    <>
                      <button
                        onClick={() => handleRespondAllocation(a.id, false)}
                        className="px-3 py-1.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleRespondAllocation(a.id, true)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
                      >
                        Accept Allocation
                      </button>
                    </>
                  )}
                  {a.status === 'ACCEPTED' && (
                    <button
                      onClick={async () => {
                        try {
                          await api.assignVolunteer(token, a.id, null);
                          alert('Nearest volunteer assigned successfully!');
                          fetchData();
                        } catch (err) {
                          alert(err.message || 'Unable to assign volunteer');
                        }
                      }}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Assign Nearest Volunteer</span>
                    </button>
                  )}
                  {a.status === 'VOLUNTEER_ASSIGNED' && (
                    <span className="text-[11px] font-medium text-indigo-500">
                      Volunteer dispatched — awaiting pickup & transit
                    </span>
                  )}
                  {a.status === 'IN_TRANSIT' && (
                    <button
                      onClick={async () => {
                        try {
                          const delivery = await api.getDeliveryByAllocation(token, a.id);
                          setVerifyDeliveryId(delivery.id);
                        } catch (err) {
                          alert(err.message || 'Unable to load delivery info');
                        }
                      }}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Verify Receipt via OTP</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Nearby Donations (Live Donor Feed) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Available Nearby Food Donations (Live Donor Updates)
            </h2>
            <p className="text-xs text-slate-500">
              Automatically reflects every donation created or updated by donors in real time.
            </p>
          </div>
          <span className="text-xs text-emerald-600 font-semibold">
            {availableDonations.length} available
          </span>
        </div>

        {availableDonations.length === 0 ? (
          <p className="text-xs text-slate-500">No unallocated donations available right now.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1">
            {[...availableDonations]
              .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
              .map((d) => (
              <div key={d.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{d.title}</h4>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                    {d.remainingQuantityKg}kg
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-400 space-y-0.5">
                  <div><strong>Donor:</strong> {d.donor?.organizationName || d.donor?.fullName}</div>
                  <div><strong>Phone:</strong> {d.donor?.phoneNumber || 'N/A'}</div>
                  <div><strong>Pickup:</strong> {d.pickupAddress}</div>
                  <div><strong>Details:</strong> {d.storageRequirement} &bull; ~{d.remainingMealCount} meals</div>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await api.executeAllocation(token, d.id);
                      alert('AI Allocation executed for matching open NGO requirements!');
                      fetchData();
                    } catch (err) {
                      alert(err.message || 'Could not allocate (post an open requirement first)');
                    }
                  }}
                  className="w-full mt-2 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
                >
                  Trigger AI Match & Allocate
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Food Requirements History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Active Shelter Food Requirements
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Required / Fulfilled</th>
                <th className="p-3">Urgency</th>
                <th className="p-3">Address</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">{r.title}</td>
                  <td className="p-3">{r.requiredQuantityKg}kg / {r.fulfilledQuantityKg}kg</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.urgency === 'CRITICAL' ? 'bg-rose-100 text-rose-800' :
                      r.urgency === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {r.urgency}
                    </span>
                  </td>
                  <td className="p-3 truncate max-w-xs">{r.deliveryAddress}</td>
                  <td className="p-3 font-bold">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Post Requirement */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Post Shelter Food Requirement</h3>
              <button onClick={() => setShowReqModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Requirement Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Daily Dinner Service for 80 Residents"
                  value={reqForm.title}
                  onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Required Quantity (Kg)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={reqForm.requiredQuantityKg}
                    onChange={(e) => setReqForm({ ...reqForm, requiredQuantityKg: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Estimated Meals Needed</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={reqForm.requiredMealCount}
                    onChange={(e) => setReqForm({ ...reqForm, requiredMealCount: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Urgency Level</label>
                  <select
                    value={reqForm.urgency}
                    onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="CRITICAL">Critical (Immediate Need)</option>
                    <option value="HIGH">High (Within 6 Hours)</option>
                    <option value="MEDIUM">Medium (Within 12 Hours)</option>
                    <option value="LOW">Low (Next Day)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Dietary Requirement</label>
                  <select
                    value={reqForm.requiresVegetarianOnly ? 'true' : 'false'}
                    onChange={(e) => setReqForm({ ...reqForm, requiresVegetarianOnly: e.target.value === 'true' })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="false">Any Safe Food (Veg or Non-Veg)</option>
                    <option value="true">Strictly Vegetarian Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Shelter Delivery Address</label>
                <input
                  type="text"
                  required
                  value={reqForm.deliveryAddress}
                  onChange={(e) => setReqForm({ ...reqForm, deliveryAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-md"
              >
                Submit Demand to Rescue Network
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirm Receipt via OTP & Feedback */}
      {verifyDeliveryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Verify Food Receipt</h3>
              <button onClick={() => setVerifyDeliveryId(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyDelivery} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Enter 6-Digit Delivery OTP</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 920183"
                  value={verifyOtp}
                  onChange={(e) => setVerifyOtp(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-center tracking-widest text-lg font-bold"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  The delivery volunteer will show you this OTP or QR code upon handover.
                </span>
              </div>

              <div>
                <label className="font-semibold block mb-1">Feedback Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setFeedbackRating(star)}
                      className={`p-2 rounded-xl border text-sm ${
                        feedbackRating >= star ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Comments / Notes</label>
                <textarea
                  rows="2"
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md"
              >
                Confirm Receipt & Mint Certificate
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
