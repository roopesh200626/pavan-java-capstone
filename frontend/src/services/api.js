const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = {
  // Auth
  login: async (credentials) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Login failed');
    }
    return res.json();
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Registration failed');
    }
    return res.json();
  },

  // Common & Impact
  getPublicImpact: async () => {
    const res = await fetch(`${API_BASE}/common/public/impact`);
    return res.json();
  },

  getNotifications: async (token) => {
    const res = await fetch(`${API_BASE}/common/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getCertificates: async (token) => {
    const res = await fetch(`${API_BASE}/common/certificates`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  // Food Donations
  createDonation: async (token, donationData) => {
    const res = await fetch(`${API_BASE}/donations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(donationData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err.message || (err.validationErrors ? Object.values(err.validationErrors).join(', ') : 'Failed to create donation');
      throw new Error(msg);
    }
    return res.json();
  },

  updateDonation: async (token, id, donationData) => {
    const res = await fetch(`${API_BASE}/donations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(donationData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err.message || (err.validationErrors ? Object.values(err.validationErrors).join(', ') : 'Failed to update donation');
      throw new Error(msg);
    }
    return res.json();
  },

  getMyDonations: async (token) => {
    const res = await fetch(`${API_BASE}/donations/my-donations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getAvailableDonations: async (token) => {
    const res = await fetch(`${API_BASE}/donations/available`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  cancelDonation: async (token, id) => {
    const res = await fetch(`${API_BASE}/donations/${id}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  // Food Requirements (NGO)
  createRequest: async (token, reqData) => {
    const res = await fetch(`${API_BASE}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(reqData)
    });
    if (!res.ok) throw new Error('Failed to create requirement');
    return res.json();
  },

  getMyRequests: async (token) => {
    const res = await fetch(`${API_BASE}/requests/my-requests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  // Intelligent Allocations
  previewMatches: async (token, donationId) => {
    const res = await fetch(`${API_BASE}/allocations/preview-matches/${donationId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  executeAllocation: async (token, donationId) => {
    const res = await fetch(`${API_BASE}/allocations/execute/${donationId}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Allocation execution failed');
    }
    return res.json();
  },

  getMyAllocations: async (token) => {
    const res = await fetch(`${API_BASE}/allocations/my-allocations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  respondToAllocation: async (token, allocId, accept, reason) => {
    const res = await fetch(`${API_BASE}/allocations/${allocId}/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ accept, reason })
    });
    return res.json();
  },

  // Deliveries & Volunteers
  assignVolunteer: async (token, allocationId, volunteerId) => {
    const url = volunteerId 
      ? `${API_BASE}/deliveries/assign?allocationId=${allocationId}&volunteerId=${volunteerId}`
      : `${API_BASE}/deliveries/assign?allocationId=${allocationId}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getMyDeliveryAssignments: async (token) => {
    const res = await fetch(`${API_BASE}/deliveries/my-assignments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getDeliveryByAllocation: async (token, allocationId) => {
    const res = await fetch(`${API_BASE}/deliveries/by-allocation/${allocationId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Delivery not found for this allocation');
    return res.json();
  },

  updateDeliveryStatus: async (token, deliveryId, status, otp, notes) => {
    const res = await fetch(`${API_BASE}/deliveries/${deliveryId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status, otp, notes })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Status update failed');
    }
    return res.json();
  },

  submitNgoDeliveryFeedback: async (token, deliveryId, rating, comments) => {
    const res = await fetch(`${API_BASE}/deliveries/${deliveryId}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ rating, comments })
    });
    return res.json();
  },

  // Administrator APIs
  getAdminAnalytics: async (token) => {
    const res = await fetch(`${API_BASE}/admin/analytics`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getAdminUsers: async (token) => {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  updateUserStatus: async (token, userId, active, verified) => {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/status?active=${active}&verified=${verified}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getActivityLogs: async (token) => {
    const res = await fetch(`${API_BASE}/admin/activity-logs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  getComplaints: async (token) => {
    const res = await fetch(`${API_BASE}/admin/complaints`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  }
};
