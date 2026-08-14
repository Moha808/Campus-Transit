import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, getDocs, doc, updateDoc, deleteDoc, setDoc, addDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { firebaseConfig } from '../firebase';
import Modal from '../components/Modal';


const Users = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const UserCog = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="7" r="4"/><path d="M10 15H6a4 4 0 0 0-4 4v2"/><path d="m21.7 16.4-.9-.3"/><path d="m15.2 13.9-.9-.3"/><path d="m16.6 18.7.3-.9"/><path d="m19.1 12.2.3-.9"/><path d="m19.6 18.7-.4-1"/><path d="m16.8 12.3-.4-1"/><path d="m14.3 16.6 1-.4"/><path d="m20.7 13.8 1-.4"/><circle cx="18" cy="15" r="3"/></svg>;
const Car = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>;
const ClipboardList = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>;
const Settings = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;
const CreditCard = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>;
const ShieldAlert = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>;
const BarChart3 = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><rect width="4" height="7" x="7" y="10" rx="1"/><rect width="4" height="12" x="15" y="5" rx="1"/></svg>;
const Banknote = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>;

const AdminDashboard = () => {
  const { userData } = useAuth();
  const pathParts = window.location.pathname.split('/');
  const activeTab = pathParts[2] || 'users';
  
  const setActiveTab = (tab) => {
    window.history.pushState({}, '', `/admin/${tab}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [dues, setDues] = useState([]);


  // Ownership Transfer State (Admin)
  const [adminOwnerTarget, setAdminOwnerTarget] = useState('');
  const [adminNewOwnerName, setAdminNewOwnerName] = useState('');
  const [adminNewOwnerPhone, setAdminNewOwnerPhone] = useState('');
  const [adminNewOwnerEmail, setAdminNewOwnerEmail] = useState('');

  // New Officer State
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [newOfficerPassword, setNewOfficerPassword] = useState('');
  const [isCreatingOfficer, setIsCreatingOfficer] = useState(false);

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  // Settings State
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [nightRides, setNightRides] = useState(true);
  const [surgePricing, setSurgePricing] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchVehicles();
    fetchBookings();
    fetchComplaints();

    // Real-time listener for dues so Admin sees payment status updates instantly
    const unsubDues = onSnapshot(query(collection(db, 'dues')), (snap) => {
      const data = [];
      snap.forEach(d => data.push({ id: d.id, ...d.data() }));
      setDues(data.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      }));
    });

    return () => unsubDues();
  }, []);

  const fetchUsers = async () => {
    const q = query(collection(db, 'users'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setUsers(data);
  };

  const fetchVehicles = async () => {
    const q = query(collection(db, 'vehicles'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setVehicles(data);
  };

  const fetchBookings = async () => {
    try {
      const q = query(collection(db, 'bookings'));
      const snap = await getDocs(q);
      const data = [];
      snap.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      // Sort safely by checking if toMillis exists
      setBookings(data.sort((a,b) => {
        const timeA = a.booking_date?.toMillis ? a.booking_date.toMillis() : 0;
        const timeB = b.booking_date?.toMillis ? b.booking_date.toMillis() : 0;
        return timeB - timeA;
      }));
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  const fetchComplaints = async () => {
    try {
      const q = query(collection(db, 'complaints'));
      const snap = await getDocs(q);
      const data = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      // Sort safely by checking if toMillis exists
      setComplaints(data.sort((a,b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      }));
    } catch (error) {
      console.error("Error fetching complaints:", error);
    }
  };

  const fetchDues = () => {}; // Replaced by onSnapshot in useEffect




  const handleResolveComplaint = async (id) => {
    await updateDoc(doc(db, 'complaints', id), { status: 'resolved' });
    fetchComplaints();
    setModalConfig({
      isOpen: true,
      title: 'Complaint Resolved',
      message: 'The complaint has been marked as resolved.',
      type: 'info',
      confirmText: 'OK',
      onClose: () => setModalConfig({ isOpen: false })
    });
  };

  const handleDeleteUser = (userId) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete User',
      message: 'Are you sure you want to permanently delete this user? This action cannot be undone and will remove all their associated data.',
      type: 'danger',
      confirmText: 'Delete forever',
      onClose: () => setModalConfig({ isOpen: false }),
      onConfirm: async () => {
        setModalConfig({ isOpen: false });
        await deleteDoc(doc(db, 'users', userId));
        fetchUsers();
      }
    });
  };

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    if (!newOfficerName || !newOfficerEmail || !newOfficerPassword) return;
    
    setIsCreatingOfficer(true);
    try {
      const secondaryApp = initializeApp(firebaseConfig, "SecondaryApp");
      const secondaryAuth = getAuth(secondaryApp);
      
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, newOfficerEmail, newOfficerPassword);
      const newUserId = userCredential.user.uid;
      
      await setDoc(doc(db, 'users', newUserId), {
        name: newOfficerName,
        email: newOfficerEmail,
        role: 'officer',
        createdAt: serverTimestamp()
      });
      
      await signOut(secondaryAuth);
      
      setNewOfficerName('');
      setNewOfficerEmail('');
      setNewOfficerPassword('');
      fetchUsers();
      
      setModalConfig({
        isOpen: true,
        title: 'Officer Created',
        message: 'Transport Officer account created successfully.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
      setModalConfig({
        isOpen: true,
        title: 'Error',
        message: 'Failed to create officer: ' + err.message,
        type: 'danger',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } finally {
      setIsCreatingOfficer(false);
    }
  };

  const handleRenewLicense = async (id, currentExp) => {
    try {
      let newExp = new Date();
      if (currentExp) {
        const currDate = currentExp.toDate ? currentExp.toDate() : new Date(currentExp);
        if (currDate > new Date()) {
          newExp = currDate;
        }
      }
      newExp.setFullYear(newExp.getFullYear() + 1);
      await updateDoc(doc(db, 'vehicles', id), { expirationDate: newExp });
      fetchVehicles();
      setModalConfig({
        isOpen: true,
        title: 'License Renewed',
        message: 'The vehicle license has been renewed for 1 year.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) { console.error(err); }
  };

  const handleAdminOwnershipTransfer = async (e) => {
    e.preventDefault();
    if (!adminOwnerTarget) return;
    try {
      const vehicleSnap = vehicles.find(v => v.id === adminOwnerTarget);
      await updateDoc(doc(db, 'vehicles', adminOwnerTarget), {
        driver_name: adminNewOwnerName,
        driver_phone: adminNewOwnerPhone,
        driver_email: adminNewOwnerEmail
      });
      // Log the transfer
      await addDoc(collection(db, 'ownership_transfers'), {
        vehicle_id: adminOwnerTarget,
        plate_number: vehicleSnap?.plate_number || 'N/A',
        previous_owner: vehicleSnap?.driver_name || 'Unknown',
        new_owner_name: adminNewOwnerName,
        new_owner_phone: adminNewOwnerPhone,
        new_owner_email: adminNewOwnerEmail,
        transferred_at: serverTimestamp()
      });
      fetchVehicles();
      setAdminOwnerTarget('');
      setAdminNewOwnerName('');
      setAdminNewOwnerPhone('');
      setAdminNewOwnerEmail('');
      setModalConfig({
        isOpen: true,
        title: 'Ownership Transferred',
        message: 'Vehicle ownership has been successfully transferred and the transfer has been logged.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-slate-900 transition-colors flex flex-col md:flex-row">
      
      {/* Sidebar Navigation - Hidden on Mobile */}
      <aside className="hidden md:block w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col transition-colors duration-300">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Admin Console</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Global System Control</p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('users')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'users' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="h-5 w-5 mr-3" /> 
            <span>Users</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('vehicles')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'vehicles' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <Car className="h-5 w-5 mr-3" /> 
            <span>Fleet</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('officers')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'officers' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <UserCog className="h-5 w-5 mr-3" /> 
            <span>Officers</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('tasks')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'tasks' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <ClipboardList className="h-5 w-5 mr-3" /> 
            <span>Tasks</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('payments')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'payments' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCard className="h-5 w-5 mr-3" /> 
            <span>Trip Payments</span>
          </button>

          <button 
            onClick={() => setActiveTab('taxes')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'taxes' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <Banknote className="h-5 w-5 mr-3" /> 
            <span>Taxes & Dues</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('complaints')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'complaints' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="h-5 w-5 mr-3" /> 
            <span>Complaints</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('reports')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'reports' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="h-5 w-5 mr-3" /> 
            <span>Analytics</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('settings')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'settings' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            <Settings className="h-5 w-5 mr-3" /> 
            <span>Settings</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto h-[calc(100vh-4rem)]">
        <div className="max-w-6xl mx-auto">
          
          <div className="mb-8">
            <p className="text-primary-600 dark:text-primary-400 font-semibold mb-1">
              Welcome, {userData?.name?.split(' ')[0] || 'Admin'}! 👋
            </p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Superadmin privileges granted. Treat data with care.
            </p>
          </div>

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900 dark:text-white">{u.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{u.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded-full tracking-wider ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' :
                            u.role === 'officer' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' :
                            u.role === 'driver' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                            'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          }`}>
                            {u.role || 'student'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {u.createdAt ? u.createdAt.toDate().toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 hover:underline px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-md transition-colors">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FLEET TAB */}
          {activeTab === 'vehicles' && (
            <div className="space-y-6">
              {/* Vehicle List */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900 dark:text-white">All Registered Vehicles</h3>
                  <span className="bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400 py-1 px-3 rounded-full text-xs font-bold">{vehicles.length} Total</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                    <thead className="bg-gray-50 dark:bg-slate-900">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">License Expiry</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No vehicles registered.</td></tr>
                      ) : vehicles.map(v => {
                        const isExpired = v.expirationDate && (v.expirationDate.toDate ? v.expirationDate.toDate() : new Date(v.expirationDate)) < new Date();
                        return (
                          <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-medium text-gray-900 dark:text-white">{v.vehicle_type || 'Unknown'}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-mono">{v.plate_number}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-gray-900 dark:text-white">{v.driver_name || 'Unassigned'}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">{v.licenseNo || 'No PIN'}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 text-xs font-bold rounded-full uppercase ${v.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : v.status === 'suspended' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                {v.status || 'pending'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`text-sm font-medium ${isExpired ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                {v.expirationDate ? (v.expirationDate.toDate ? v.expirationDate.toDate().toLocaleDateString() : new Date(v.expirationDate).toLocaleDateString()) : 'N/A'}
                                {isExpired && <span className="ml-1 text-xs font-bold text-red-500">(EXPIRED)</span>}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right flex justify-end gap-2 flex-wrap">
                              {v.status === 'approved' && (
                                <button onClick={() => handleRenewLicense(v.id, v.expirationDate)} className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-md text-sm transition-colors whitespace-nowrap">Renew License</button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Change of Ownership */}
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Change of Ownership</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Transfer a vehicle's registration to a new owner. This action is logged.</p>
                <form onSubmit={handleAdminOwnershipTransfer} className="max-w-xl space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Vehicle to Transfer</label>
                    <select required value={adminOwnerTarget} onChange={e => setAdminOwnerTarget(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="">Select vehicle...</option>
                      {vehicles.filter(v => v.status === 'approved').map(v => (
                        <option key={v.id} value={v.id}>{v.plate_number} ({v.vehicle_type}) — Current: {v.driver_name || 'Unassigned'}</option>
                      ))}
                    </select>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-200 dark:border-slate-700 space-y-3">
                    <h4 className="font-bold text-gray-800 dark:text-white text-sm">New Owner Details</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Full Name</label>
                        <input type="text" required value={adminNewOwnerName} onChange={e=>setAdminNewOwnerName(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone Number</label>
                        <input type="tel" required value={adminNewOwnerPhone} onChange={e=>setAdminNewOwnerPhone(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Email Address</label>
                      <input type="email" required value={adminNewOwnerEmail} onChange={e=>setAdminNewOwnerEmail(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors">
                    Confirm Ownership Transfer
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* OFFICERS TAB */}
          {activeTab === 'officers' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 transition-colors">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Create Transport Officer Account</h3>
                <form onSubmit={handleCreateOfficer} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                    <input 
                      type="text" required value={newOfficerName} onChange={e => setNewOfficerName(e.target.value)} 
                      className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2.5 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="John Doe" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                    <input 
                      type="email" required value={newOfficerEmail} onChange={e => setNewOfficerEmail(e.target.value)} 
                      className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2.5 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="officer@campus.edu" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Password</label>
                    <input 
                      type="password" required value={newOfficerPassword} onChange={e => setNewOfficerPassword(e.target.value)} 
                      className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2.5 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="••••••••" 
                    />
                  </div>
                  <button type="submit" disabled={isCreatingOfficer} className="w-full bg-primary-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50">
                    {isCreatingOfficer ? 'Creating...' : 'Create Officer'}
                  </button>
                </form>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900 dark:text-white">Active Transport Officers</h3>
                  <span className="bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400 py-1 px-3 rounded-full text-xs font-bold">
                    {users.filter(u => u.role === 'officer').length} Active
                  </span>
                </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Officer Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Appointed On</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {users.filter(u => u.role === 'officer').length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No Transport Officers appointed yet.</td>
                      </tr>
                    ) : users.filter(u => u.role === 'officer').map(u => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900 dark:text-white">{u.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{u.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 text-xs font-bold uppercase rounded-full tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                            Officer
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {u.createdAt ? u.createdAt.toDate().toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 hover:underline px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-md transition-colors font-bold">Revoke Access</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )}

          {/* PAYMENTS TAB */}
          {activeTab === 'payments' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Transaction Logs</h3>
                <div className="text-sm">
                  <span className="font-bold text-gray-500 dark:text-gray-400 mr-2">Total Revenue:</span>
                  <span className="font-extrabold text-primary-600 dark:text-primary-400 text-lg">₦{bookings.filter(b => b.payment_status === 'paid' || b.payment_status === 'paid_cash').reduce((acc, curr) => acc + curr.fare, 0)}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Method</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {bookings.filter(b => b.payment_status === 'paid' || b.payment_status === 'paid_cash').length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No payment records found.</td>
                      </tr>
                    ) : bookings.filter(b => b.payment_status === 'paid' || b.payment_status === 'paid_cash').map(p => (
                      <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {p.booking_date ? p.booking_date.toDate().toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                          {p.student_name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          {p.driver_name || 'Unassigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          {p.route_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${p.payment_method === 'cash' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                            {p.payment_method === 'cash' ? 'CASH' : 'MONNIFY'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-gray-900 dark:text-white">
                          ₦{p.fare}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAXES TAB */}
          {activeTab === 'taxes' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900">
                <h3 className="font-bold text-gray-900 dark:text-white text-lg">System Taxes & Dues Overview</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Monitor all assigned and paid driver dues across the campus.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver / Depositor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tax Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {dues.length === 0 ? (
                      <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No tax records found.</td></tr>
                    ) : dues.map(d => (
                      <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {d.createdAt ? d.createdAt.toDate().toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                          {d.depositor_name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                            {d.tax_type?.replace('_', ' ') || 'UNKNOWN'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                            d.status === 'paid' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {d.status || 'PAID'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-gray-900 dark:text-white">
                          ₦{d.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === 'reports' && (() => {
            const studentCount = users.filter(u => u.role === 'student' || !u.role).length;
            const driverCount = users.filter(u => u.role === 'driver').length;
            const staffCount = users.filter(u => u.role === 'officer' || u.role === 'admin').length;
            const totalUsers = studentCount + driverCount + staffCount || 1;
            const completedRides = bookings.filter(b => b.status === 'completed').length;
            const inProgressRides = bookings.filter(b => b.status === 'assigned' || b.status === 'accepted').length;
            const pendingRides = bookings.filter(b => b.status === 'pending').length;
            const maxRides = Math.max(completedRides, inProgressRides, pendingRides, 1);
            const paidBookings = bookings.filter(b => b.payment_status === 'paid' || b.payment_status === 'paid_cash');
            const totalRevenue = paidBookings.reduce((acc, curr) => acc + (curr.fare || 0), 0);
            const openComplaints = complaints.filter(c => c.status !== 'resolved').length;
            const resolvedComplaints = complaints.filter(c => c.status === 'resolved').length;

            // SVG Donut chart calculations
            const radius = 80;
            const circumference = 2 * Math.PI * radius;
            const studentArc = (studentCount / totalUsers) * circumference;
            const driverArc = (driverCount / totalUsers) * circumference;
            const staffArc = (staffCount / totalUsers) * circumference;

            return (
            <div className="space-y-6">
              {/* Top Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</h4>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{users.length}</p>
                  <p className="text-xs text-green-500 mt-1">↑ Platform Members</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Bookings</h4>
                  <p className="text-3xl font-bold text-primary-600 dark:text-primary-400 mt-2">{bookings.length}</p>
                  <p className="text-xs text-blue-500 mt-1">All time rides</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Open Complaints</h4>
                  <p className="text-3xl font-bold text-red-500 dark:text-red-400 mt-2">{openComplaints}</p>
                  <p className="text-xs text-gray-500 mt-1">{resolvedComplaints} resolved</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</h4>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">₦{totalRevenue.toLocaleString()}</p>
                  <p className="text-xs text-green-500 mt-1">↑ Paid rides</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* User Demographics Donut Chart (Pure SVG) */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-6">Platform Demographics</h3>
                  <div className="flex flex-col items-center">
                    <svg width="220" height="220" viewBox="0 0 220 220" className="mb-6">
                      <circle cx="110" cy="110" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="24" />
                      {/* Students Arc */}
                      <circle cx="110" cy="110" r={radius} fill="none" stroke="#3b82f6" strokeWidth="24"
                        strokeDasharray={`${studentArc} ${circumference - studentArc}`}
                        strokeDashoffset="0"
                        transform="rotate(-90 110 110)"
                        style={{ transition: 'stroke-dasharray 1s ease' }}
                      />
                      {/* Drivers Arc */}
                      <circle cx="110" cy="110" r={radius} fill="none" stroke="#10b981" strokeWidth="24"
                        strokeDasharray={`${driverArc} ${circumference - driverArc}`}
                        strokeDashoffset={`${-studentArc}`}
                        transform="rotate(-90 110 110)"
                        style={{ transition: 'stroke-dasharray 1s ease' }}
                      />
                      {/* Staff Arc */}
                      <circle cx="110" cy="110" r={radius} fill="none" stroke="#f59e0b" strokeWidth="24"
                        strokeDasharray={`${staffArc} ${circumference - staffArc}`}
                        strokeDashoffset={`${-(studentArc + driverArc)}`}
                        transform="rotate(-90 110 110)"
                        style={{ transition: 'stroke-dasharray 1s ease' }}
                      />
                      <text x="110" y="105" textAnchor="middle" className="text-3xl font-bold fill-gray-900 dark:fill-white" style={{fontSize: '28px', fontWeight: 700}}>{totalUsers}</text>
                      <text x="110" y="125" textAnchor="middle" className="fill-gray-500" style={{fontSize: '12px'}}>users</text>
                    </svg>
                    <div className="flex gap-6 flex-wrap justify-center">
                      <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span><span className="text-sm text-gray-600 dark:text-gray-300">Students ({studentCount})</span></div>
                      <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span><span className="text-sm text-gray-600 dark:text-gray-300">Drivers ({driverCount})</span></div>
                      <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-500"></span><span className="text-sm text-gray-600 dark:text-gray-300">Staff ({staffCount})</span></div>
                    </div>
                  </div>
                </div>

                {/* Booking Status Bar Chart (Pure CSS) */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-6">Ride Status Overview</h3>
                  <div className="space-y-6 mt-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Completed</span>
                        <span className="text-sm font-bold text-green-600">{completedRides}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(completedRides / maxRides) * 100}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">In Progress</span>
                        <span className="text-sm font-bold text-blue-600">{inProgressRides}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(inProgressRides / maxRides) * 100}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pending</span>
                        <span className="text-sm font-bold text-yellow-600">{pendingRides}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(pendingRides / maxRides) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method Breakdown */}
                  <div className="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Payment Breakdown</h4>
                    <div className="flex gap-4">
                      <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-center">
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{bookings.filter(b => b.payment_method === 'monnify_online').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Monnify</p>
                      </div>
                      <div className="flex-1 bg-green-50 dark:bg-green-900/20 p-4 rounded-xl text-center">
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{bookings.filter(b => b.payment_method === 'cash').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Cash</p>
                      </div>
                      <div className="flex-1 bg-gray-50 dark:bg-slate-700 p-4 rounded-xl text-center">
                        <p className="text-2xl font-bold text-gray-600 dark:text-gray-300">{bookings.filter(b => b.payment_status === 'unpaid').length}</p>
                        <p className="text-xs text-gray-500 mt-1">Unpaid</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
            );
          })()}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Student Complaints</h3>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-slate-700">
                {complaints.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">No complaints reported yet.</div>
                ) : (
                  complaints.map(c => (
                    <div key={c.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-bold text-gray-900 dark:text-white">{c.student_name}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                            ({c.createdAt ? c.createdAt.toDate().toLocaleDateString() : 'N/A'})
                          </span>
                        </div>
                        <span className={`px-2 py-1 text-xs font-bold rounded-full uppercase
                          ${c.status === 'resolved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                          {c.status || 'pending'}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-900 p-4 rounded-lg border border-gray-100 dark:border-slate-700">
                        <span className="font-semibold block mb-1">Complaint Details:</span>
                        {c.complaint || "No message provided."}
                      </div>
                      {c.status !== 'resolved' && (
                        <div className="mt-4 flex justify-end">
                          <button 
                            onClick={() => handleResolveComplaint(c.id)}
                            className="text-xs bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-bold shadow-md"
                          >
                            Mark as Resolved
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* VEHICLES TAB */}
          {activeTab === 'vehicles' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Registered Fleet</h3>
                <span className="bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400 py-1 px-3 rounded-full text-xs font-bold">{vehicles.length} Vehicles</span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle Make</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Plate Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Capacity</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {vehicles.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No vehicles registered yet.</td>
                      </tr>
                    ) : vehicles.map(v => (
                      <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {v.driver_id.substring(0,8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          {v.vehicle_type || 'Unknown'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-700 dark:text-gray-300 uppercase">
                          {v.plate_number || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          {v.capacity || 4} Seats
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${v.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                            {v.status || 'pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Dispatch Board</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Live view of all bookings across the network.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {bookings.length === 0 ? (
                  <div className="bg-white dark:bg-slate-800 p-8 text-center rounded-2xl border border-gray-200 dark:border-slate-700">
                    <p className="text-gray-500">No active bookings found.</p>
                  </div>
                ) : bookings.map(b => (
                  <div key={b.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 flex flex-col md:flex-row justify-between md:items-center gap-4 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase
                          ${b.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                            b.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : 
                            'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'}`}
                        >
                          {b.status}
                        </span>
                        <span className="text-xs text-gray-500">
                          {b.booking_date?.toDate().toLocaleString() || 'Just now'}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{b.route_name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {b.pickup} → {b.destination}
                      </p>
                    </div>
                    <div className="text-left md:text-right text-sm">
                      <p className="text-gray-900 dark:text-white font-medium">Student: {b.student_name || 'N/A'}</p>
                      <p className="text-gray-500 dark:text-gray-400">Driver: {b.driver_name || 'Unassigned'}</p>
                      <p className="text-primary-600 dark:text-primary-400 font-bold mt-1">₦{b.fare}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900">
                <h3 className="font-bold text-gray-900 dark:text-white">System Configurations</h3>
                <p className="text-sm text-gray-500 mt-1">Manage global system parameters.</p>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Maintenance Mode</h4>
                    <p className="text-xs text-gray-500 mt-1">Temporarily disable student bookings.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={maintenanceMode} onChange={(e) => setMaintenanceMode(e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Allow Night Rides</h4>
                    <p className="text-xs text-gray-500 mt-1">Enable bookings between 10PM and 5AM.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={nightRides} onChange={(e) => setNightRides(e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">Surge Pricing</h4>
                    <p className="text-xs text-gray-500 mt-1">Automatically apply 1.5x multiplier during peak hours.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={surgePricing} onChange={(e) => setSurgePricing(e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
                
                <div className="pt-6 border-t border-gray-200 dark:border-slate-700">
                  <button 
                    onClick={() => {
                      setModalConfig({
                        isOpen: true,
                        title: "Settings Saved",
                        message: "System configurations have been successfully updated.",
                        onClose: () => setModalConfig({ isOpen: false })
                      });
                    }}
                    className="bg-primary-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <Modal {...modalConfig} />
    </div>
  );
};

export default AdminDashboard;
