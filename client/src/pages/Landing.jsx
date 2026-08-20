import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Landing = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden font-sans selection:bg-brand selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand/20 dark:bg-brand/10 blur-[100px] animate-pulse-glow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-premium-accent/20 dark:bg-premium-accent/10 blur-[120px] animate-pulse-glow" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Navbar */}
      <header className="fixed w-full glass z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
                <div className="absolute inset-0 bg-brand blur-lg opacity-30 group-hover:opacity-60 transition-opacity"></div>
                <img src="/assets/icons/app-mark.svg" alt="AadhyaPath" className="w-10 h-10 relative z-10 dark:invert-0 invert" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-slate-900 dark:text-white">AadhyaPath</span>
          </div>
          <div className="flex gap-4 sm:gap-6 items-center">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle Theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-brand dark:hover:text-white font-medium transition hidden sm:block">Login</Link>
            <Link to="/signup" className="px-5 py-2 sm:px-6 sm:py-2.5 bg-brand text-white rounded-full hover:bg-sky-500 transition font-medium shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 transform hover:-translate-y-0.5">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 relative z-10 pt-32 pb-20 lg:pt-48 lg:pb-32">
        <section className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand/20 text-sm font-medium text-brand mb-8 animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-premium-danger animate-pulse"></span>
            Live Disaster Response System
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <span className="text-slate-900 dark:text-white">Response in</span> <br />
            <span className="text-gradient">Real-Time.</span>
          </h1>
          
          <p className="text-lg md:text-2xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed mb-12 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            A unified platform connecting citizens, NGOs, and the NDRF. 
            Get verified alerts, track resources on live maps, and coordinate rescue operations instantly.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/signup" className="px-10 py-4 bg-brand text-white text-lg rounded-full font-bold hover:bg-sky-500 transition shadow-xl shadow-sky-500/20 hover:shadow-sky-500/40 transform hover:scale-105">
              Join the Network
            </Link>
            <Link to="/login" className="px-10 py-4 glass text-slate-800 dark:text-white text-lg rounded-full font-bold hover:bg-white dark:hover:bg-slate-800 transition transform hover:scale-105">
              View Live Map
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="mt-24 py-24 relative">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 text-slate-900 dark:text-white">Advanced Disaster Management</h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Equipped with tools for every stage of disaster response, from early warning to recovery.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <FeatureCard 
                icon="/assets/icons/hazard-multi.svg"
                title="Real-Time Alerts"
                desc="Instant notifications for earthquakes, floods, and cyclones sourced from global monitoring agencies."
                delay="0.5s"
              />
              <FeatureCard 
                icon="/assets/icons/map.svg"
                title="Live Resource Mapping"
                desc="Interactive maps showing verified shelters, hospitals, and food supply centers near you."
                delay="0.6s"
              />
              <FeatureCard 
                icon="/assets/icons/profile.svg"
                title="Volunteer Coordination"
                desc="Seamlessly connect volunteers with local authorities to deploy help where it's needed most."
                delay="0.7s"
              />
               <FeatureCard 
                icon="/assets/icons/hazard-health.svg"
                title="Medical Assistance"
                desc="Priority routing for medical emergencies and ambulance tracking during crises."
                delay="0.8s"
              />
              <FeatureCard 
                icon="/assets/icons/video.svg"
                title="Education & Training"
                desc="Access library of training videos and guides for disaster preparedness and safety."
                delay="0.9s"
              />
              <FeatureCard 
                icon="/assets/icons/bell.svg"
                title="SOS Reporting"
                desc="One-tap SOS signal broadcasting your location to nearby rescue teams and authorities."
                delay="1.0s"
              />
            </div>
          </div>
        </section>
      </main>
      
      <footer className="py-12 glass relative z-10 border-t-0 border-b-0 border-x-0 border-t-slate-200 dark:border-t-premium-border border-solid border-t">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <img src="/assets/icons/app-mark.svg" alt="Logo" className="w-8 h-8 opacity-70 dark:invert-0 invert" />
            <span className="font-semibold text-slate-600 dark:text-slate-400 font-display">AadhyaPath</span>
          </div>
          <div className="text-slate-500 text-sm">
            © {new Date().getFullYear()} AadhyaPath. Built for humanity.
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, delay }) => (
  <div className="glass-card p-8 group animate-fade-in-up" style={{ animationDelay: delay }}>
    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-6 group-hover:-translate-y-2 group-hover:bg-brand/10 transition-all duration-300">
      <img src={icon} alt="" className="w-6 h-6 group-hover:brightness-110 transition dark:invert-0 invert group-hover:invert-0" />
    </div>
    <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-3 group-hover:text-brand transition">{title}</h3>
    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{desc}</p>
  </div>
);

export default Landing;
