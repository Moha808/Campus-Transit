import { useState } from 'react';
import { Link } from './Link';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNotifications } from '../hooks/useNotifications';

const BusFront = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6 2 7"/><path d="M10 6h4"/><path d="m22 7-2-1"/><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M8 15h.01"/><path d="M16 15h.01"/><path d="M6 19v2"/><path d="M18 19v2"/>
  </svg>
);
const Menu = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
);
const X = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
const Moon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
);
const Sun = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
);
const LogOut = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
);
const Bell = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
);

const Navbar = ({ currentPath = window.location.pathname }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { currentUser, userData } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const notifications = useNotifications(currentUser, userData);

  const handleSignOut = async () => {
    await signOut(auth);
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const getDashboardLink = () => {
    if (!userData) return '/';
    switch(userData.role) {
      case 'admin': return '/admin/users';
      case 'officer': return '/officer/approvals';
      case 'driver': return '/driver/trips';
      case 'student': return '/student/book';
      default: return '/';
    }
  };

  const renderDashboardMenu = () => {
    if (userData?.role === 'student') {
      return (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Menu</div>
          <Link to="/student/book" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/student/book') ? 'active' : ''}`}>Book Ride</Link>
          <Link to="/student/trips" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/student/trips') ? 'active' : ''}`}>My Trips</Link>
          <Link to="/student/complaints" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/student/complaints') ? 'active' : ''}`}>Complaints</Link>
          <Link to="/student/profile" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/student/profile') ? 'active' : ''}`}>Profile</Link>
          <div className="border-t border-gray-200 dark:border-slate-800 my-2"></div>
        </>
      );
    }
    if (userData?.role === 'driver') {
      return (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Driver Menu</div>
          <Link to="/driver/trips" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/trips') ? 'active' : ''}`}>Trip Bookings</Link>
          <Link to="/driver/tasks" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/tasks') ? 'active' : ''}`}>Tasks & Dispatches</Link>
          <Link to="/driver/vehicles" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/vehicles') ? 'active' : ''}`}>My Vehicle</Link>
          <Link to="/driver/routes" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/routes') ? 'active' : ''}`}>Routes & Schedule</Link>
          <Link to="/driver/dues" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/dues') ? 'active' : ''}`}>Taxes & Dues</Link>
          <Link to="/driver/profile" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/driver/profile') ? 'active' : ''}`}>Profile</Link>
          <div className="border-t border-gray-200 dark:border-slate-800 my-2"></div>
        </>
      );
    }
    if (userData?.role === 'officer') {
      return (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Officer Menu</div>
          <Link to="/officer/approvals" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/officer/approvals') ? 'active' : ''}`}>Vehicle Approvals</Link>
          <Link to="/officer/routes" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/officer/routes') ? 'active' : ''}`}>Route Management</Link>
          <Link to="/officer/tasks" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/officer/tasks') ? 'active' : ''}`}>Task Assignment</Link>
          <Link to="/officer/reports" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/officer/reports') ? 'active' : ''}`}>Reports & Issues</Link>
          <Link to="/officer/taxes" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/officer/taxes') ? 'active' : ''}`}>Taxes & Dues</Link>
          <div className="border-t border-gray-200 dark:border-slate-800 my-2"></div>
        </>
      );
    }
    if (userData?.role === 'admin') {
      return (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin Menu</div>
          <Link to="/admin/users" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/users') ? 'active' : ''}`}>User Management</Link>
          <Link to="/admin/vehicles" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/vehicles') ? 'active' : ''}`}>Fleet Overview</Link>
          <Link to="/admin/tasks" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/tasks') ? 'active' : ''}`}>Tasks & Operations</Link>
          <Link to="/admin/payments" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/payments') ? 'active' : ''}`}>Payments Log</Link>
          <Link to="/admin/taxes" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/taxes') ? 'active' : ''}`}>Taxes & Dues</Link>
          <Link to="/admin/complaints" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/complaints') ? 'active' : ''}`}>Complaints</Link>
          <Link to="/admin/reports" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/reports') ? 'active' : ''}`}>Analytics & Reports</Link>
          <Link to="/admin/settings" onClick={() => setIsOpen(false)} className={`nav-item ${currentPath.includes('/admin/settings') ? 'active' : ''}`}>System Settings</Link>
          <div className="border-t border-gray-200 dark:border-slate-800 my-2"></div>
        </>
      );
    }
    return null;
  };

  const NavbarContent = () => (
    <div className="px-4 py-4 space-y-1">
      {!currentUser ? (
        <>
          <Link to="/" onClick={() => setIsOpen(false)} className="nav-item">Home</Link>
          <a href="#features" onClick={() => setIsOpen(false)} className="nav-item">Features</a>
          <div className="border-t border-gray-200 dark:border-slate-800 my-2"></div>
          <Link to="/login" onClick={() => setIsOpen(false)} className="nav-item">Sign In</Link>
          <Link to="/register" onClick={() => setIsOpen(false)} className="w-full flex justify-center py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-semibold transition-colors mt-2">
            Register
          </Link>
        </>
      ) : (
        <>
          {renderDashboardMenu()}
          <button onClick={() => { handleSignOut(); setIsOpen(false); }} className="nav-item text-red-600 dark:text-red-400 hover:text-red-700">
            Sign out
          </button>
        </>
      )}
    </div>
  );

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <BusFront className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-base text-gray-900 dark:text-white tracking-tight">CampusTransit</span>
            </Link>
          </div>
          
          <div className="hidden sm:flex sm:items-center sm:gap-1">
            {!currentUser ? (
              <>
                <Link to="/" className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-3 py-2 text-sm font-medium transition-colors">Home</Link>
                <a href="#features" className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-3 py-2 text-sm font-medium transition-colors">Features</a>
                <button onClick={toggleTheme} className="p-2 ml-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors">
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <div className="border-l border-gray-200 dark:border-slate-700 h-5 mx-2"></div>
                <Link to="/login" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white px-3 py-2 text-sm font-medium transition-colors">Sign in</Link>
                <Link to="/register" className="bg-blue-600 text-white hover:bg-blue-700 px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to={getDashboardLink()} className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white px-3 py-2 text-sm font-medium transition-colors">
                  Dashboard
                </Link>
                <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors">
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>

                <div className="relative">
                  <button 
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="p-2 relative text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                  >
                    <Bell className="h-4 w-4" />
                    {notifications.length > 0 && (
                      <span className="absolute top-1 right-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                        {notifications.length > 9 ? '9+' : notifications.length}
                      </span>
                    )}
                  </button>

                  {isNotificationsOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)}></div>
                      <div className="absolute right-0 top-10 mt-1 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 z-50 overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex justify-between items-center">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
                          {notifications.length > 0 && (
                            <span className="badge badge-blue">{notifications.length} New</span>
                          )}
                        </div>
                        <div className="max-h-72 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center text-sm text-gray-500">
                              You're all caught up!
                            </div>
                          ) : (
                            notifications.map(notif => (
                              <Link 
                                key={notif.id}
                                to={notif.link}
                                onClick={() => setIsNotificationsOpen(false)}
                                className="flex flex-col gap-1 p-4 border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">{notif.title}</span>
                                  <span className="text-[10px] text-gray-400 flex-shrink-0">{new Date(notif.timestamp).toLocaleDateString()}</span>
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{notif.message}</span>
                              </Link>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="border-l border-gray-200 dark:border-slate-700 h-5 mx-2"></div>
                
                <button 
                  onClick={handleSignOut} 
                  className="flex items-center gap-1.5 text-gray-500 hover:text-red-600 px-3 py-2 text-sm font-medium transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden gap-1">
            <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors">
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            
            {currentUser && (
              <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="p-2 relative text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                >
                  <Bell className="h-4 w-4" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                      {notifications.length > 9 ? '9+' : notifications.length}
                    </span>
                  )}
                </button>
                {isNotificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)}></div>
                    <div className="absolute right-0 top-10 mt-1 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-5 text-center text-sm text-gray-500">No new notifications.</div>
                        ) : notifications.map(notif => (
                          <Link key={notif.id} to={notif.link} onClick={() => { setIsNotificationsOpen(false); setIsOpen(false); }}
                            className="flex flex-col gap-1 p-4 border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">{notif.title}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{notif.message}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            >
              <span className="sr-only">Open menu</span>
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="sm:hidden border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <NavbarContent />
        </div>
      )}
    </nav>
  );
};

export default Navbar;
