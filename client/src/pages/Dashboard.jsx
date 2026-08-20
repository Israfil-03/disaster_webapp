import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderView = () => {
    switch(activeTab) {
      case 'dashboard': return <DashboardView setActiveTab={setActiveTab} />;
      case 'alerts': return <AlertsView />;
      case 'report': return <ReportView />;
      case 'map': return <MapView />;
      case 'resources': return <ResourcesView />;
      case 'volunteers': return <VolunteersView />;
      case 'education': return <EducationView />;
      case 'donate': return <DonateView />;
      case 'admin': return <AdminView />;
      default: return <DashboardView setActiveTab={setActiveTab} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'alerts', label: 'Alerts', icon: '⚠️' },
    { id: 'map', label: 'Live Map', icon: '🗺️' },
    { id: 'report', label: 'Report Incident', icon: '📝' },
    { id: 'resources', label: 'Resources', icon: '🏥' },
    { id: 'volunteers', label: 'Volunteers', icon: '🤝' },
    { id: 'education', label: 'Education', icon: '📚' },
    { id: 'donate', label: 'Donate', icon: '❤️' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin', icon: '🛡️' });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-premium-bg flex flex-col md:flex-row font-sans transition-colors duration-300">
      {/* Mobile Header */}
      <div className="md:hidden glass sticky top-0 z-40 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold shadow-md shadow-brand/20">A</div>
           <h1 className="font-display font-bold text-lg">AadhyaPath</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
             {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-2xl">
            ☰
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 glass-card md:glass transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out md:relative md:w-72 flex flex-col m-0 md:m-4 md:mr-0 rounded-none md:rounded-2xl`}>
        <div className="p-6 flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-premium-accent flex items-center justify-center text-white font-display font-bold text-xl shadow-lg shadow-brand/30">A</div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight text-slate-900 dark:text-white">AadhyaPath</h1>
              <span className="text-xs text-brand font-medium tracking-wider uppercase">{user?.role || 'Citizen'}</span>
            </div>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-2xl p-2">&times;</button>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                activeTab === item.id 
                  ? 'bg-brand/10 dark:bg-brand/20 text-brand dark:text-brand border border-brand/20' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-premium-border mt-auto">
           <div className="hidden md:flex items-center justify-between mb-4 px-2">
             <span className="text-sm font-medium text-slate-500">Theme</span>
             <button onClick={toggleTheme} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
             </button>
           </div>
           <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-premium-danger bg-premium-danger/10 hover:bg-premium-danger/20 rounded-xl transition-colors">
             Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 overflow-y-auto">
         {/* Top bar for desktop (optional, keeping minimal as sidebar has info) */}
         <div className="hidden md:flex justify-between items-center mb-8">
           <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white capitalize">
             {activeTab.replace('-', ' ')}
           </h2>
           <div className="flex items-center gap-4">
              <div className="px-4 py-2 glass rounded-full text-sm font-medium text-slate-700 dark:text-slate-300">
                Welcome, {user?.fullName || 'User'}
              </div>
           </div>
         </div>
         
         <div className="animate-fade-in-up">
           {renderView()}
         </div>
      </main>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

// Placeholder imports for views
import DashboardView from '../components/views/DashboardView';
import AlertsView from '../components/views/AlertsView';
import ReportView from '../components/views/ReportView';
import MapView from '../components/views/MapView';
import ResourcesView from '../components/views/ResourcesView';
import VolunteersView from '../components/views/VolunteersView';
import EducationView from '../components/views/EducationView';
import DonateView from '../components/views/DonateView';
import AdminView from '../components/views/AdminView';

export default Dashboard;
