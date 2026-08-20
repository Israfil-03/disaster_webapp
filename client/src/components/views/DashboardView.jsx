const DashboardView = ({ setActiveTab }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Overview</h2>
        <span className="bg-premium-success/10 text-premium-success px-4 py-1.5 rounded-full text-sm font-medium border border-premium-success/20 shadow-sm">
          System Operational
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Active Alerts</h3>
            <span className="text-2xl p-2 bg-brand/10 rounded-xl">⚠️</span>
          </div>
          <div className="text-4xl font-display font-bold text-slate-900 dark:text-white">3</div>
          <div className="text-sm text-premium-danger mt-2 font-medium flex items-center gap-1">
             <span className="w-2 h-2 rounded-full bg-premium-danger animate-pulse"></span>
             1 High Priority
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Reports Queue</h3>
            <span className="text-2xl p-2 bg-brand/10 rounded-xl">📝</span>
          </div>
          <div className="text-4xl font-display font-bold text-slate-900 dark:text-white">12</div>
          <div className="text-sm text-amber-500 dark:text-amber-400 mt-2 font-medium">5 Pending Verification</div>
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-slate-500 dark:text-slate-400 font-medium">Resources</h3>
            <span className="text-2xl p-2 bg-brand/10 rounded-xl">🏥</span>
          </div>
          <div className="text-4xl font-display font-bold text-slate-900 dark:text-white">8</div>
          <div className="text-sm text-premium-success mt-2 font-medium">Shelters Open</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="glass-card p-6">
          <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mb-6">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setActiveTab('report')} className="bg-premium-danger hover:bg-rose-600 text-white px-5 py-3 rounded-xl transition font-medium shadow-lg shadow-premium-danger/20 transform hover:-translate-y-0.5">
              Report Incident
            </button>
            <button onClick={() => setActiveTab('alerts')} className="bg-brand hover:bg-sky-600 text-white px-5 py-3 rounded-xl transition font-medium shadow-lg shadow-brand/20 transform hover:-translate-y-0.5">
              View Alerts
            </button>
            <button onClick={() => setActiveTab('volunteers')} className="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600 px-5 py-3 rounded-xl transition font-medium transform hover:-translate-y-0.5">
              Join Volunteers
            </button>
          </div>
        </div>
        
        <div className="glass-card p-6">
          <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mb-6">Recent Activity</h3>
          <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-3">
               <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded text-xs font-mono mt-0.5">10:05</span>
               <span>Heavy Rain alert issued for Kerala</span>
            </li>
            <li className="flex items-start gap-3">
               <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded text-xs font-mono mt-0.5">09:45</span>
               <span>New flood report in Bihar verified</span>
            </li>
            <li className="flex items-start gap-3">
               <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded text-xs font-mono mt-0.5">09:30</span>
               <span>2 volunteers joined in Mumbai</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
