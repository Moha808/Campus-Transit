import { Link } from '../components/Link';

const ArrowRight = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>;
const ShieldCheck = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>;
const Clock = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>;
const MapPin = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;

const LandingPage = () => {
  return (
    <div className="bg-white dark:bg-slate-900 transition-colors duration-300">
      
      {/* Restructured Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 lg:pt-32 lg:pb-32">
        {/* Modern Background Effects */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-50 via-white to-white dark:from-slate-800 dark:via-slate-900 dark:to-slate-900"></div>
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 blur-3xl opacity-50 dark:opacity-20 pointer-events-none">
          <div className="aspect-square w-[600px] rounded-full bg-gradient-to-tr from-primary-300 to-secondary-300"></div>
        </div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 blur-3xl opacity-50 dark:opacity-20 pointer-events-none">
          <div className="aspect-square w-[500px] rounded-full bg-gradient-to-tr from-secondary-300 to-primary-300"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-12">
          
          <div className="lg:w-1/2 text-center lg:text-left">
            <div className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-semibold text-primary-700 dark:text-primary-300 bg-primary-100/50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800 backdrop-blur-sm mb-8 animate-fade-in-up">
              <span className="flex h-2 w-2 rounded-full bg-primary-500 mr-2 animate-pulse"></span>
              Campus Transit 2.0 is Live
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-6">
              The Future of <br className="hidden md:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500 dark:from-primary-400 dark:to-secondary-400">
                Campus Mobility
              </span>
            </h1>
            
            <p className="mt-4 text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto lg:mx-0 mb-10">
              A unified ecosystem connecting students, commercial drivers, and campus administration. Experience seamless bookings, transparent operations, and intelligent task assignments.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center">
              <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-xl text-white bg-primary-600 hover:bg-primary-500 shadow-lg shadow-primary-500/40 dark:shadow-primary-500/20 transition-all hover:-translate-y-1">
                Join the Network
                <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
              </Link>
              <Link to="/login" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-xl text-gray-800 dark:text-white bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-500 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                Access Portal
              </Link>
            </div>
          </div>

          <div className="lg:w-1/2 mt-16 lg:mt-0 relative">
            <div className="rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl border border-gray-200 dark:border-slate-700 p-2 shadow-2xl relative z-10 hover:rotate-1 transition-transform duration-500">
              <img
                className="w-full h-auto rounded-xl object-cover border border-gray-100 dark:border-slate-600 shadow-sm"
                src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
                alt="Modern campus shuttle bus"
              />
            </div>
            
            {/* Decorative elements over the image */}
            <div className="absolute -left-8 top-1/4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 hidden md:flex items-center gap-4 animate-bounce z-20" style={{ animationDuration: '3s' }}>
               <div className="h-10 w-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                 <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
               </div>
               <div>
                 <p className="text-sm font-bold text-gray-900 dark:text-white">Driver Verified</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Ready for tasks</p>
               </div>
            </div>
            <div className="absolute -right-8 bottom-1/4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 hidden md:flex items-center gap-4 animate-bounce z-20" style={{ animationDuration: '4s', animationDelay: '1s' }}>
               <div className="h-10 w-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                 <MapPin className="h-5 w-5 text-primary-600 dark:text-primary-400" />
               </div>
               <div>
                 <p className="text-sm font-bold text-gray-900 dark:text-white">Ride Requested</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Main Gate → Library</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-base font-bold text-primary-600 dark:text-primary-400 tracking-wide uppercase">Core Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Engineered for Campus Ecosystems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl dark:hover:border-primary-500/50 transition-all group">
              <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                <ShieldCheck className="h-7 w-7 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">4-Tier Architecture</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Dedicated dashboards for Students, Drivers, Transport Officers, and Administrators. Everyone gets exactly the tools they need.</p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl dark:hover:border-primary-500/50 transition-all group">
              <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                <MapPin className="h-7 w-7 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Smart Tasking</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Transport officers can instantly dispatch vehicles for emergency runs, maintenance, or VIP campus events.</p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl dark:hover:border-primary-500/50 transition-all group">
              <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform">
                <Clock className="h-7 w-7 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Real-time Bookings</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Students can request rides across campus locations seamlessly, tracking their journey history and payments.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-900 dark:bg-slate-950 border-t border-primary-800 dark:border-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:py-20 lg:px-8 lg:flex lg:items-center lg:justify-between text-center lg:text-left">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            <span className="block mb-2">Ready to modernize your campus?</span>
            <span className="block text-primary-300">Join the platform today.</span>
          </h2>
          <div className="mt-8 flex justify-center lg:mt-0 lg:flex-shrink-0">
            <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-xl text-primary-900 bg-white hover:bg-gray-50 hover:scale-105 transition-all shadow-xl shadow-black/20">
              Create an Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
