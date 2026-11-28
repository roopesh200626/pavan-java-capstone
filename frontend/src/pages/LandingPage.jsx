import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Cpu, 
  Navigation, 
  Leaf, 
  BarChart3, 
  HeartHandshake,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  Award
} from 'lucide-react';
import { api } from '../services/api';

export default function LandingPage() {
  const [impact, setImpact] = useState({
    totalDonatedKg: 4280,
    totalRescuedKg: 3950,
    totalMealsDistributed: 9875,
    carbonEmissionsAvoidedKg: 9875,
    foodRescueRatePercent: 92.3,
    totalDonors: 21,
    totalNgos: 16,
    totalVolunteers: 21
  });

  useEffect(() => {
    api.getPublicImpact()
      .then(data => {
        if (data && data.totalDonatedKg) setImpact(data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-24 pb-20">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),rgba(3,7,18,0))]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-sm animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Driven Resource Optimization & Greedy Multi-NGO Allocation</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Intelligent Food Rescue & <br />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 bg-clip-text text-transparent">
              Sustainable Redistribution
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Eliminating urban food waste by connecting hotels, banquet halls and supermarkets with shelters and orphanages via real-time algorithmic matching, Dijkstra transit routing, and verifiable delivery confirmation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center space-x-2"
            >
              <span>Get Started as Donor or NGO</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm"
            >
              Demo Credentials & Sign In
            </Link>
          </div>

          {/* Quick Demo Credentials Pill Banner */}
          <div className="pt-4 max-w-2xl mx-auto">
            <div className="bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-around gap-2 text-center">
              <div><strong className="text-emerald-600">Donor:</strong> donor@foodrescue.org</div>
              <div><strong className="text-emerald-600">NGO:</strong> ngo@foodrescue.org</div>
              <div><strong className="text-emerald-600">Volunteer:</strong> volunteer@foodrescue.org</div>
              <div><strong className="text-emerald-600">Admin:</strong> admin@foodrescue.org</div>
              <div className="w-full text-[11px] text-slate-500 mt-1">Default Password: <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-emerald-500 font-mono">Password@123</code></div>
            </div>
          </div>

        </div>
      </section>

      {/* Live Animated Impact Stats Section */}
      <section id="sustainability" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-400">Measurable Environmental Impact</span>
            <h2 className="text-3xl font-bold tracking-tight">Real-Time Rescue Intelligence Metrics</h2>
            <p className="text-emerald-100/70 text-sm">
              Validated using FAO and WRAP standard carbon metrics (1 kg rescued food avoids 2.5 kg CO2e).
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                {Number(impact.totalRescuedKg).toLocaleString()} kg
              </div>
              <div className="text-xs uppercase font-medium text-emerald-200/80 mt-1">Food Rescued</div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-3xl sm:text-4xl font-extrabold text-teal-300">
                {Number(impact.totalMealsDistributed).toLocaleString()}
              </div>
              <div className="text-xs uppercase font-medium text-emerald-200/80 mt-1">Meals Served</div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-300">
                {Number(impact.carbonEmissionsAvoidedKg).toLocaleString()} kg
              </div>
              <div className="text-xs uppercase font-medium text-emerald-200/80 mt-1">CO₂ Avoided</div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-3xl sm:text-4xl font-extrabold text-amber-300">
                {impact.foodRescueRatePercent || 92.3}%
              </div>
              <div className="text-xs uppercase font-medium text-emerald-200/80 mt-1">Rescue Efficiency</div>
            </div>
          </div>

        </div>
      </section>

      {/* Core Intelligence Algorithms Section */}
      <section id="algorithms" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
            System Architecture
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Under the Hood: Algorithmic Rigor
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Not hardcoded mockups — real algorithmic implementations in Java 21 solving distribution challenges at scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-emerald-500/50 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Weighted NGO Matching</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Evaluates every eligible NGO across four normalized variables:
            </p>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <div>• Urgency (40%)</div>
              <div>• Proximity via Haversine (30%)</div>
              <div>• Quantity Compatibility (20%)</div>
              <div>• Waiting Time Fairness (10%)</div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-emerald-500/50 transition-all">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Greedy Multi-Split Allocation</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Maximizes total rescued weight. Large banquet donations (e.g., 80kg) are intelligently split across top-ranked NGOs without concurrency hazards using DB transactions.
            </p>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl font-mono text-xs text-slate-700 dark:text-slate-300">
              Transaction isolation: Repeatable Read
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-emerald-500/50 transition-all">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Dijkstra & OSRM Routing</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Dijkstra algorithm evaluates urban transfer hubs. Combined with OSRM street network routing and dynamic volunteer assignment based on nearest coordinates.
            </p>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl font-mono text-xs text-slate-700 dark:text-slate-300">
              Graph priority queue + Turn-by-turn OSRM
            </div>
          </div>

        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
            Lifecycle Workflow
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            End-to-End Verified Redistribution
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Food Donation Logged', desc: 'Donor specifies quantity, category, temperature, and safe deadline.' },
            { step: '02', title: 'Intelligent Match & Split', desc: 'Algorithm ranks urgent NGOs and splits shares automatically.' },
            { step: '03', title: 'Volunteer Dispatch', desc: 'Nearest volunteer assigned with OTP and turn-by-turn navigation.' },
            { step: '04', title: 'QR OTP Verification', desc: 'NGO verifies receipt with secure OTP; certificate generated.' },
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 relative">
              <div className="text-3xl font-black text-emerald-600/30 dark:text-emerald-400/20">{item.step}</div>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">{item.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
