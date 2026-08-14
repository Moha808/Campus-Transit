import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, getDocs, doc, updateDoc, addDoc, deleteDoc, serverTimestamp, where, onSnapshot } from 'firebase/firestore';
import Modal from '../components/Modal';

const ShieldCheck = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>;
const ClipboardList = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>;
const FileBarChart = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-4"/><path d="M8 18v-2"/><path d="M16 18v-6"/></svg>;
const Search = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const Map = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>;
const CheckCircle = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const RefreshCw = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>;
const Banknote = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>;

const OfficerDashboard = () => {
  const { userData } = useAuth();
  const pathParts = window.location.pathname.split('/');
  const activeTab = pathParts[2] || 'approvals';
  
  const setActiveTab = (tab) => {
    window.history.pushState({}, '', `/officer/${tab}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  
  // Data
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [dues, setDues] = useState([]);

  // Form States
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskType, setTaskType] = useState('inspection'); 
  const [selectedDriver, setSelectedDriver] = useState('');
  
  const [routeName, setRouteName] = useState('');
  const [routeFare, setRouteFare] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  // Taxes State
  const [taxDriverId, setTaxDriverId] = useState('');
  const [taxAmount, setTaxAmount] = useState('');
  const [taxType, setTaxType] = useState('daily_welfare');

  // Re-validation Module
  const [revalSearch, setRevalSearch] = useState('');
  const [revalResult, setRevalResult] = useState(null);
  
  // Ownership Transfer
  const [ownerTransferTarget, setOwnerTransferTarget] = useState('');
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newOwnerPhone, setNewOwnerPhone] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  useEffect(() => {
    fetchVehicles();
    fetchDrivers();
    fetchTasks();
    fetchComplaints();
    fetchRoutes();

    const unsubDues = onSnapshot(query(collection(db, 'dues')), (snap) => {
      const data = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      setDues(data.sort((a,b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      }));
    });

    return () => unsubDues();
  }, []);

  const fetchVehicles = async () => {
    const q = query(collection(db, 'vehicles'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setVehicles(data);
  };

  const fetchDrivers = async () => {
    const q = query(collection(db, 'users'), where('role', '==', 'driver'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setDrivers(data);
  };

  const fetchDues = () => {}; // Replaced by onSnapshot in useEffect

  const handleAssignTax = async (e) => {
    e.preventDefault();
    if (!taxDriverId || !taxAmount) return;

    try {
      const driver = drivers.find(u => u.id === taxDriverId);
      const depositorName = driver?.name || 'Unknown Driver';
      const recordedBy = userData?.name || userData?.email || 'Unknown Officer';
      
      await addDoc(collection(db, 'dues'), {
        driver_id: taxDriverId,
        depositor_name: depositorName,
        recorded_by: recordedBy,
        amount: Number(taxAmount),
        tax_type: taxType,
        status: 'assigned',
        createdAt: serverTimestamp()
      });
      
      setTaxDriverId('');
      setTaxAmount('');
      fetchDues();
      setModalConfig({
        isOpen: true,
        title: 'Tax Assigned',
        message: `₦${taxAmount} tax has been assigned to ${depositorName}.`,
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTasks = async () => {
    const q = query(collection(db, 'tasks'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setTasks(data);
  };

  const fetchComplaints = async () => {
    const q = query(collection(db, 'complaints'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setComplaints(data);
  };

  const fetchRoutes = async () => {
    const q = query(collection(db, 'routes'));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    
    // Auto-seed if empty
    if (data.length === 0) {
      const defaultRoutes = [
        { name: 'Main Gate to Chaha Campus', fare: 500 },
        { name: 'Goni Boys Hostel to chaha campus', fare: 600 },
        { name: 'AV to Chaha', fare: 600 },
        { name: 'Main Gate to kvom bus stop', fare: 500 },
        { name: 'Soil to Main gate', fare: 400 },
        { name: 'computer science dept to chaha', fare: 700 },
      ];
      for (const route of defaultRoutes) {
        await addDoc(collection(db, 'routes'), route);
      }
      // Re-fetch after seeding
      const resnap = await getDocs(q);
      const newdata = [];
      resnap.forEach(doc => newdata.push({ id: doc.id, ...doc.data() }));
      setRoutes(newdata);
    } else {
      setRoutes(data);
    }
  };

  const handleVehicleAction = async (id, status) => {
    try {
      await updateDoc(doc(db, 'vehicles', id), { status });
      fetchVehicles();
    } catch (err) {
      console.error(err);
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

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!selectedDriver) return;

    try {
      const driverObj = drivers.find(d => d.id === selectedDriver);
      const finalDriverName = driverObj ? (driverObj.name || driverObj.email?.split('@')[0] || 'Unknown Driver') : 'Unknown Driver';

      await addDoc(collection(db, 'tasks'), {
        title: taskTitle,
        description: taskDescription,
        task_type: taskType,
        driver_id: selectedDriver,
        driver_name: finalDriverName,
        status: 'assigned',
        assigned_by: userData.name || 'Officer',
        createdAt: serverTimestamp()
      });
      setTaskTitle('');
      setTaskDescription('');
      setSelectedDriver('');
      fetchTasks();
      setModalConfig({
        isOpen: true,
        title: 'Success',
        message: 'Task has been successfully assigned and dispatched to the driver.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleOwnershipTransfer = async (e) => {
    e.preventDefault();
    if (!ownerTransferTarget) return;
    try {
      const vehicleSnap = vehicles.find(v => v.id === ownerTransferTarget);
      await updateDoc(doc(db, 'vehicles', ownerTransferTarget), {
        driver_name: newOwnerName,
        driver_phone: newOwnerPhone,
        driver_email: newOwnerEmail
      });
      await addDoc(collection(db, 'ownership_transfers'), {
        vehicle_id: ownerTransferTarget,
        plate_number: vehicleSnap?.plate_number || 'N/A',
        previous_owner: vehicleSnap?.driver_name || 'Unknown',
        new_owner_name: newOwnerName,
        new_owner_phone: newOwnerPhone,
        new_owner_email: newOwnerEmail,
        transferred_at: serverTimestamp(),
        recorded_by: userData?.name || 'Officer'
      });
      fetchVehicles();
      setOwnerTransferTarget('');
      setNewOwnerName('');
      setNewOwnerPhone('');
      setNewOwnerEmail('');
      setModalConfig({
        isOpen: true,
        title: 'Ownership Transferred',
        message: 'Vehicle ownership has been successfully transferred and logged.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) { console.error(err); }
  };

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'routes'), {
        name: routeName,
        fare: Number(routeFare)
      });
      setRouteName('');
      setRouteFare('');
      fetchRoutes();
      setModalConfig({
        isOpen: true,
        title: 'Route Added',
        message: 'The new route has been successfully added to the system.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRoute = async (id) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        await deleteDoc(doc(db, 'routes', id));
        fetchRoutes();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredVehicles = vehicles.filter(v => 
    v.plate_number?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.vehicle_type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearchRevalidation = async (e) => {
    e.preventDefault();
    setRevalResult(null);
    if (!revalSearch) return;

    try {
      const q = query(collection(db, 'vehicles'), where('licenseNo', '==', revalSearch));
      const q2 = query(collection(db, 'vehicles'), where('plate_number', '==', revalSearch));
      
      const [snap1, snap2] = await Promise.all([getDocs(q), getDocs(q2)]);
      
      if (!snap1.empty) {
        setRevalResult(snap1.docs[0].data());
      } else if (!snap2.empty) {
        setRevalResult(snap2.docs[0].data());
      } else {
        setModalConfig({
          isOpen: true,
          title: 'Not Found',
          message: 'No vehicle found matching the provided License Number or Plate Number.',
          type: 'error',
          confirmText: 'OK',
          onClose: () => setModalConfig({ isOpen: false })
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-slate-900 transition-colors flex flex-col md:flex-row">
      
      {/* Sidebar Navigation - Hidden on Mobile */}
      <aside className="hidden md:block w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col transition-colors duration-300">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Transport Office</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Operational Control</p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('approvals')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'approvals' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <ShieldCheck className="h-5 w-5 mr-3" />
            <span>Approvals</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('revalidation')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'revalidation' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle className="h-5 w-5 mr-3" />
            <span>Re-validation</span>
          </button>

          <button 
            onClick={() => setActiveTab('ownership')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'ownership' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <RefreshCw className="h-5 w-5 mr-3" />
            <span>Change Ownership</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('routes')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'routes' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Map className="h-5 w-5 mr-3" />
            <span>Routes</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('taxes')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'taxes' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Banknote className="h-5 w-5 mr-3" />
            <span>Taxes & Dues</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('tasks')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'tasks' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <ClipboardList className="h-5 w-5 mr-3" />
            <span>Tasks</span>
          </button>

          <button 
            onClick={() => setActiveTab('reports')} 
            className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'reports' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <FileBarChart className="h-5 w-5 mr-3" />
            <span>Reports</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto h-[calc(100vh-4rem)]">
        <div className="max-w-6xl mx-auto">
          
          <div className="mb-8">
            <p className="text-primary-600 dark:text-primary-400 font-semibold mb-1">
              Welcome, {userData?.name?.split(' ')[0] || 'Officer'}! 👋
            </p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {activeTab === 'approvals' && "Manage vehicle registrations and statuses."}
              {activeTab === 'revalidation' && "Search and verify vehicle licenses by License No or Plate Number."}
              {activeTab === 'ownership' && "Transfer vehicle registration rights to a new driver."}
              {activeTab === 'routes' && "Configure routes and pricing for the entire campus system."}
              {activeTab === 'taxes' && "Log manual dues or taxes collected from drivers."}
              {activeTab === 'tasks' && "Dispatch drivers for inspections, maintenance, or events."}
              {activeTab === 'reports' && "Overview of system activity and complaints."}
            </p>
          </div>

          {/* ROUTES TAB */}
          {activeTab === 'routes' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors h-fit sticky top-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Add New Route</h3>
                <form onSubmit={handleCreateRoute} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Route Name (A to B)</label>
                    <input type="text" required value={routeName} onChange={e=>setRouteName(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="E.g. Main Gate to Library" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fare (₦)</label>
                    <input type="number" required value={routeFare} onChange={e=>setRouteFare(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="E.g. 500" />
                  </div>
                  <button type="submit" className="w-full bg-primary-600 text-white py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors">
                    Save Route
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900 dark:text-white">Active System Routes</h3>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                  {routes.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">No routes defined.</div>
                  ) : (
                    routes.map(route => (
                      <div key={route.id} className="p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700/50">
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white">{route.name}</h4>
                          <p className="text-sm font-medium text-primary-600 dark:text-primary-400 mt-1">Fare: ₦{route.fare}</p>
                        </div>
                        <button onClick={() => handleDeleteRoute(route.id)} className="text-red-500 hover:text-red-700 text-sm font-medium px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-md">
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* APPROVALS TAB */}
          {activeTab === 'approvals' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-6 border-b border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h3 className="font-bold text-gray-900 dark:text-white">Registered Fleet</h3>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by plate or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                  <thead className="bg-gray-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                    {filteredVehicles.map((vehicle) => (
                      <tr key={vehicle.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{vehicle.vehicle_type || 'Unknown'}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 uppercase">{vehicle.plate_number || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900 dark:text-white">{vehicle.driver_name || 'Unknown Driver'}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">ID: {vehicle.driver_id ? `${vehicle.driver_id.substring(0,8)}...` : 'Unassigned'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full uppercase tracking-wide
                            ${vehicle.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                              vehicle.status === 'suspended' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 
                              'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                            {vehicle.status || 'pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2 flex-wrap">
                          {vehicle.status !== 'approved' && (
                            <button onClick={() => handleVehicleAction(vehicle.id, 'approved')} className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 px-3 py-1 bg-green-50 dark:bg-green-900/20 rounded-md transition-colors">Approve</button>
                          )}
                          {vehicle.status !== 'suspended' && (
                            <button onClick={() => handleVehicleAction(vehicle.id, 'suspended')} className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-md transition-colors">Suspend</button>
                          )}
                          {vehicle.status === 'approved' && (
                            <button onClick={() => handleRenewLicense(vehicle.id, vehicle.expirationDate)} className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-md transition-colors whitespace-nowrap">Renew License</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVALIDATION TAB */}
          {activeTab === 'revalidation' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Vehicle Re-validation</h3>
              <form onSubmit={handleSearchRevalidation} className="max-w-2xl flex gap-4 mb-8">
                <input 
                  type="text" 
                  value={revalSearch} 
                  onChange={e => setRevalSearch(e.target.value)} 
                  placeholder="Enter License No (PIN) or Plate Number" 
                  className="flex-1 border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 uppercase"
                />
                <button type="submit" className="bg-primary-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-primary-700 transition-colors">
                  Search
                </button>
              </form>

              {revalResult && (
                <div className="border border-gray-200 dark:border-slate-700 rounded-xl p-6 bg-gray-50 dark:bg-slate-900 max-w-2xl animate-fade-in">
                  <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-200 dark:border-slate-700">
                    <div>
                      <h4 className="text-2xl font-black text-gray-900 dark:text-white uppercase">{revalResult.plate_number}</h4>
                      <p className="text-primary-600 dark:text-primary-400 font-bold mt-1 tracking-wider">{revalResult.licenseNo || 'NO PIN'}</p>
                    </div>
                    <span className={`px-4 py-2 inline-flex text-sm font-bold rounded-full uppercase
                      ${revalResult.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                        revalResult.status === 'suspended' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                      {revalResult.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-4 text-sm">
                    <div className="text-gray-500 dark:text-gray-400">Driver Name</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.driver_name || 'N/A'}</div>

                    <div className="text-gray-500 dark:text-gray-400">Driver Phone</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.driver_phone || 'N/A'}</div>
                    
                    <div className="text-gray-500 dark:text-gray-400">Vehicle Type</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.vehicle_type || 'N/A'}</div>

                    <div className="text-gray-500 dark:text-gray-400">Vehicle Make</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.vehicleMake || 'N/A'}</div>
                    
                    <div className="text-gray-500 dark:text-gray-400">Engine Number</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right uppercase">{revalResult.engineNo || 'N/A'}</div>

                    <div className="text-gray-500 dark:text-gray-400">Chassis Number</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right uppercase">{revalResult.chassisNo || 'N/A'}</div>

                    <div className="text-gray-500 dark:text-gray-400">Capacity</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.capacity} Passengers</div>

                    <div className="col-span-2 border-t border-gray-200 dark:border-slate-700 pt-4 mt-2">
                      <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">Owner Information</p>
                    </div>

                    <div className="text-gray-500 dark:text-gray-400">Owner Name</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.owner_name || 'N/A'}</div>

                    <div className="text-gray-500 dark:text-gray-400">Owner Phone</div>
                    <div className="font-bold text-gray-900 dark:text-white text-right">{revalResult.owner_phone || 'N/A'}</div>
                    
                    <div className="text-gray-500 dark:text-gray-400">Expiration Date</div>
                    <div className={`font-bold text-right ${revalResult.expirationDate?.toDate() < new Date() ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                      {revalResult.expirationDate?.toDate().toLocaleDateString() || 'N/A'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* OWNERSHIP TAB */}
          {activeTab === 'ownership' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Change of Ownership</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Transfer the registration rights of a vehicle to a new driver.</p>
              
              <form onSubmit={handleOwnershipTransfer} className="max-w-xl space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Registered Vehicle</label>
                  <select 
                    required 
                    value={ownerTransferTarget} 
                    onChange={e => setOwnerTransferTarget(e.target.value)} 
                    className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select a vehicle...</option>
                    {vehicles.filter(v => v.status === 'approved').map(v => (
                      <option key={v.id} value={v.id}>{v.plate_number} ({v.vehicle_type}) - Current: {v.driver_name}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-gray-50 dark:bg-slate-900 p-5 rounded-xl border border-gray-200 dark:border-slate-700 space-y-4">
                  <h4 className="font-bold text-gray-900 dark:text-white">New Owner Details</h4>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Full Name</label>
                    <input type="text" required value={newOwnerName} onChange={e=>setNewOwnerName(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone Number</label>
                    <input type="tel" required value={newOwnerPhone} onChange={e=>setNewOwnerPhone(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Email Address</label>
                    <input type="email" required value={newOwnerEmail} onChange={e=>setNewOwnerEmail(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white" />
                  </div>
                </div>

                <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors">
                  Transfer Ownership
                </button>
              </form>
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors h-fit sticky top-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Create Task</h3>
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Task Type</label>
                    <select 
                      value={taskType}
                      onChange={(e) => setTaskType(e.target.value)}
                      className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
                    >
                      <option value="inspection">Vehicle Inspection</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="emergency">Emergency Transport</option>
                      <option value="event">Event Transportation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                    <input type="text" required value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="E.g. Weekly Inspection" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Assign To Driver</label>
                    <select required value={selectedDriver} onChange={e=>setSelectedDriver(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white">
                      <option value="">Select a driver...</option>
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.name || d.email?.split('@')[0] || 'Unknown Driver'} ({d.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description / Location</label>
                    <textarea required value={taskDescription} onChange={e=>setTaskDescription(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white h-24 resize-none" placeholder="Details..."></textarea>
                  </div>
                  <button type="submit" className="w-full bg-primary-600 text-white py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors">
                    Dispatch Task
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Dispatches</h3>
                {tasks.length === 0 ? (
                  <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400">No tasks created.</div>
                ) : (
                  tasks.sort((a,b)=> b.createdAt - a.createdAt).map(task => (
                    <div key={task.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">{task.task_type}</span>
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white mt-1">{task.title}</h4>
                        </div>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase
                          ${task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {task.status}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{task.description}</p>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex justify-between items-center pt-3 border-t border-gray-100 dark:border-slate-700">
                        <span>Assigned to: <strong className="text-gray-700 dark:text-gray-200">{task.driver_name}</strong></span>
                        <span>{task.createdAt?.toDate().toLocaleDateString() || 'Just now'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Vehicles</h4>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{vehicles.length}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Open Complaints</h4>
                  <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mt-2">{complaints.filter(c => c.status === 'open').length}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Pending Approvals</h4>
                  <p className="text-3xl font-bold text-primary-600 dark:text-primary-400 mt-2">{vehicles.filter(v => v.status === 'pending').length}</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                  <h3 className="font-bold text-gray-900 dark:text-white">Recent Complaints</h3>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                  {complaints.length === 0 ? (
                    <div className="p-6 text-center text-gray-500 dark:text-gray-400">No complaints filed.</div>
                  ) : (
                    complaints.sort((a,b)=> b.createdAt - a.createdAt).map(c => (
                      <div key={c.id} className="p-4">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium text-gray-900 dark:text-white">{c.student_name || 'Anonymous Student'}</span>
                          <span className={`text-xs px-2 py-1 rounded-md font-medium uppercase ${c.status === 'open' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'}`}>
                            {c.status}
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm mt-2">{c.complaint}</p>
                        <div className="mt-3 text-xs text-gray-400 flex justify-between items-center">
                          <span>{c.createdAt?.toDate().toLocaleDateString()}</span>
                          {c.status === 'open' && (
                            <button onClick={async () => {
                              await updateDoc(doc(db, 'complaints', c.id), { status: 'resolved' });
                              fetchComplaints();
                            }} className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Mark Resolved</button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAXES TAB */}
          {activeTab === 'taxes' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors h-fit sticky top-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Assign Tax/Due</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Assign dues to drivers. They will pay via their dashboard.</p>
                <form onSubmit={handleAssignTax} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tax Type</label>
                    <select 
                      value={taxType}
                      onChange={(e) => setTaxType(e.target.value)}
                      className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
                    >
                      <option value="daily_welfare">Daily Welfare Dues</option>
                      <option value="chairman_dues">Chairman Dues</option>
                      <option value="dot_tax">DOT Transport Tax</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Driver</label>
                    <select required value={taxDriverId} onChange={e=>setTaxDriverId(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white">
                      <option value="">Select driver...</option>
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.name || d.email?.split('@')[0]} ({d.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount (₦)</label>
                    <input type="number" required min="1" value={taxAmount} onChange={e=>setTaxAmount(e.target.value)} className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-900 text-gray-900 dark:text-white" placeholder="E.g. 500" />
                  </div>
                  <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors">
                    Assign to Driver
                  </button>
                </form>
              </div>
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900 dark:text-white">Recent Payments</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                    <thead className="bg-gray-50 dark:bg-slate-900">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Driver</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                      {dues.length === 0 ? (
                        <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No recent tax records.</td></tr>
                      ) : dues.map(d => (
                        <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.createdAt ? d.createdAt.toDate().toLocaleDateString() : 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">{d.depositor_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300 capitalize">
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
                          <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-gray-900 dark:text-white">₦{d.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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

export default OfficerDashboard;
