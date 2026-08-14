import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, getDocs, doc, getDoc, updateDoc, setDoc, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import Modal from '../components/Modal';
import MonnifyMock from '../components/MonnifyMock';

const LayoutDashboard = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>;
const Car = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>;
const MapPin = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const CalendarClock = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>;
const CheckSquare = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>;
const FileText = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>;
const UserCircle = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/></svg>;
const Bell = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const Banknote = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>;

const DriverDashboard = () => {
  const { userData, currentUser } = useAuth();
  const pathParts = window.location.pathname.split('/');
  const activeTab = pathParts[2] || 'trips';
  
  const setActiveTab = (tab) => {
    window.history.pushState({}, '', `/driver/${tab}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  // Data
  const [vehicle, setVehicle] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [trips, setTrips] = useState([]); // Bookings assigned to this driver
  const [routes, setRoutes] = useState([]); // System routes
  const [dues, setDues] = useState([]); // Assigned dues

  // Payment State
  const [isMonnifyOpen, setIsMonnifyOpen] = useState(false);
  const [paymentData, setPaymentData] = useState(null);

  // Vehicle Form State
  const [vehicleMake, setVehicleMake] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isRegisteringVehicle, setIsRegisteringVehicle] = useState(false);

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  useEffect(() => {
    if (!currentUser) return;
    
    fetchVehicle();
    fetchTasks();
    fetchRoutes();
    
    // Real-time listeners for assigned trips AND pending open pool trips
    const qAssigned = query(collection(db, 'bookings'), where('driver_id', '==', currentUser.uid));
    const qPending = query(collection(db, 'bookings'), where('status', '==', 'pending'));

    let assignedData = [];
    let pendingData = [];

    const updateTrips = () => {
      const combined = [...assignedData, ...pendingData];
      setTrips(combined.sort((a,b) => b.booking_date - a.booking_date));
    };

    const unsubAssigned = onSnapshot(qAssigned, (snap) => {
      assignedData = [];
      snap.forEach(doc => assignedData.push({ id: doc.id, ...doc.data() }));
      updateTrips();
    });

    const unsubPending = onSnapshot(qPending, (snap) => {
      pendingData = [];
      snap.forEach(doc => pendingData.push({ id: doc.id, ...doc.data() }));
      updateTrips();
    });

    const qDues = query(collection(db, 'dues'), where('driver_id', '==', currentUser.uid));
    const unsubDues = onSnapshot(qDues, (snap) => {
      const data = [];
      snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      setDues(data.sort((a,b) => (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0) - (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0)));
    });

    return () => {
      unsubAssigned();
      unsubPending();
      unsubDues();
    };
  }, [currentUser]);

  const fetchVehicle = async () => {
    try {
      const docRef = doc(db, 'vehicles', currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setVehicle({ id: docSnap.id, ...docSnap.data() });
      } else {
        const q = query(collection(db, 'vehicles'), where('driver_id', '==', currentUser.uid));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setVehicle({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTasks = async () => {
    const q = query(collection(db, 'tasks'), where('driver_id', '==', currentUser.uid));
    const snap = await getDocs(q);
    const data = [];
    snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
    setTasks(data);
  };

  const fetchRoutes = async () => {
    const q = query(collection(db, 'routes'));
    const snap = await getDocs(q);
    const data = [];
    const seenNames = new Set();
    
    snap.forEach(doc => {
      const routeData = doc.data();
      const nameKey = routeData.name?.toLowerCase().trim();
      if (!seenNames.has(nameKey)) {
        seenNames.add(nameKey);
        data.push({ id: doc.id, ...routeData });
      }
    });
    setRoutes(data);
  };

  const handleTaskAction = async (id, status, title) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { status });
      fetchTasks();
      setModalConfig({
        isOpen: true,
        title: 'Task Updated',
        message: `Task "${title}" marked as ${status}.`,
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentClick = (due) => {
    setPaymentData({ id: due.id, fare: due.amount });
    setIsMonnifyOpen(true);
  };

  const handleMonnifySuccess = async (reference) => {
    if (!paymentData) return;
    try {
      const updatePayload = {
        status: 'paid',
        payment_method: 'monnify',
        paidAt: serverTimestamp(),
      };
      if (reference) updatePayload.reference = reference;

      await updateDoc(doc(db, 'dues', paymentData.id), updatePayload);
      setModalConfig({
        isOpen: true,
        title: 'Payment Successful',
        message: 'Your tax/due payment was successful and has been recorded.',
        type: 'info',
        confirmText: 'Done',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleTripAction = async (id, newStatus, currentStatus) => {
    try {
      const updateData = { status: newStatus };
      if (currentStatus === 'pending' && newStatus === 'accepted') {
         updateData.driver_id = currentUser.uid;
         updateData.driver_name = userData?.name || 'Driver';
      }
      await updateDoc(doc(db, 'bookings', id), updateData);
      
      setModalConfig({
        isOpen: true,
        title: newStatus === 'accepted' ? 'Ride Accepted' : newStatus === 'rejected' ? 'Ride Rejected' : 'Trip Completed',
        message: newStatus === 'accepted' 
          ? 'You have accepted the passenger booking. Please proceed to pickup.' 
          : newStatus === 'rejected' 
          ? 'You rejected the booking.' 
          : 'The trip has been successfully marked as completed.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterVehicle = async (e) => {
    e.preventDefault();
    setIsRegisteringVehicle(true);
    try {
      const generatedLicenseNo = `NAU-${Math.floor(100000 + Math.random() * 900000)}`;
      const expireDate = new Date();
      expireDate.setFullYear(expireDate.getFullYear() + 1);

      await setDoc(doc(db, 'vehicles', currentUser.uid), {
        driver_id: currentUser.uid,
        driver_name: userData?.name || 'Unknown Driver',
        vehicle_type: vehicleMake,
        plate_number: plateNumber,
        capacity: parseInt(capacity),
        status: 'pending',
        licenseNo: generatedLicenseNo,
        expirationDate: expireDate,
        createdAt: serverTimestamp()
      });
      fetchVehicle();
      setModalConfig({
        isOpen: true,
        title: 'Vehicle Registered',
        message: 'Your vehicle has been registered successfully. It is currently pending approval by the Transport Officer.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegisteringVehicle(false);
    }
  };

  const pendingTripsCount = trips.filter(t => t.status === 'assigned' || t.status === 'pending').length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-slate-900 transition-colors flex flex-col md:flex-row">
      
      {/* Sidebar Navigation - Hidden on Mobile */}
      <aside className="hidden md:block w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col transition-colors duration-300">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Driver Portal</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Status: <span className={`capitalize ${vehicle?.status === 'approved' ? 'text-green-600 dark:text-green-400 font-bold' : 'text-yellow-600 dark:text-yellow-400'}`}>{vehicle?.status || 'Pending'}</span></p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          
          <button 
            onClick={() => setActiveTab('trips')} 
            className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors relative ${
              activeTab === 'trips' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <div className="flex items-center">
              <MapPin className="h-5 w-5 mr-3" />
              <span>Trip Bookings</span>
            </div>
            {pendingTripsCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold ml-2 animate-pulse">
                {pendingTripsCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('tasks')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'tasks' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <CheckSquare className="h-5 w-5 mr-3" />
            <span>Tasks & Dispatches</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('vehicles')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'vehicles' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Car className="h-5 w-5 mr-3" />
            <span>My Vehicle</span>
          </button>

          <button 
            onClick={() => setActiveTab('routes')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'routes' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <LayoutDashboard className="h-5 w-5 mr-3" />
            <span>Routes & Schedule</span>
          </button>

          <button 
            onClick={() => setActiveTab('dues')} 
            className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors relative ${
              activeTab === 'dues' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <div className="flex items-center">
              <Banknote className="h-5 w-5 mr-3" />
              <span>Taxes & Dues</span>
            </div>
            {dues.filter(d => d.status !== 'paid').length > 0 && (
              <span className="bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full font-bold ml-2">
                {dues.filter(d => d.status !== 'paid').length}
              </span>
            )}
          </button>


          <button 
            onClick={() => setActiveTab('profile')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'profile' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <UserCircle className="h-5 w-5 mr-3" />
            <span>Profile & Docs</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto h-[calc(100vh-4rem)]">
        <div className="max-w-5xl mx-auto">
          
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-primary-600 dark:text-primary-400 font-semibold mb-1">
                Welcome, {userData?.name?.split(' ')[0] || 'Driver'}! 👋
              </p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                {activeTab === 'vehicles' ? 'Vehicle Management' : activeTab.replace('-', ' ')}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {activeTab === 'tasks' && "Manage administrative tasks assigned to you."}
                {activeTab === 'trips' && "View passenger bookings assigned to you."}
                {activeTab === 'vehicles' && "Update vehicle details and registration papers."}
                {activeTab === 'routes' && "View available routes and your current assignment."}
                {activeTab === 'profile' && "Manage your personal information."}
              </p>
            </div>
            
            {/* Global Notification Bell */}
            <div 
              className="relative cursor-pointer p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              onClick={() => setActiveTab('trips')}
            >
              <Bell className="h-6 w-6 text-gray-700 dark:text-gray-300" />
              {pendingTripsCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] text-white font-bold animate-bounce">
                  {pendingTripsCount}
                </span>
              )}
            </div>
          </div>

          {/* TRIPS TAB */}
          {activeTab === 'trips' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Passenger Bookings</h3>
                {pendingTripsCount > 0 && (
                  <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 px-2 py-1 rounded-full font-bold">
                    {pendingTripsCount} New Requests
                  </span>
                )}
              </div>
              <div className="divide-y divide-gray-200 dark:divide-slate-700">
                {trips.length === 0 ? (
                  <div className="p-6 text-center text-gray-500 dark:text-gray-400">No bookings assigned to you right now.</div>
                ) : (
                  trips.map(trip => (
                    <div key={trip.id} className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                            ${trip.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                              trip.status === 'accepted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                              'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}
                          >
                            {trip.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white">{trip.route_name}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          <span className="font-semibold text-gray-700 dark:text-gray-300">From:</span> {trip.pickup} <br/> 
                          <span className="font-semibold text-gray-700 dark:text-gray-300">To:</span> {trip.destination}
                        </p>
                        <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mt-2">Passenger: {trip.student_name}</p>
                      </div>
                      <div className="flex flex-col sm:items-end gap-3 text-left sm:text-right">
                        <div className="text-xl font-bold text-gray-900 dark:text-white">₦{trip.fare}</div>
                        
                        <div className="flex flex-wrap gap-2">
                          {(trip.status === 'assigned' || trip.status === 'pending') && (
                            <>
                              <button onClick={() => handleTripAction(trip.id, 'accepted', trip.status)} className="text-xs bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-bold shadow-md">Accept Ride</button>
                              {trip.status === 'assigned' && (
                                <button onClick={() => handleTripAction(trip.id, 'rejected', trip.status)} className="text-xs bg-gray-200 text-gray-800 dark:bg-slate-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors font-bold">Reject</button>
                              )}
                            </>
                          )}
                          {trip.status === 'accepted' && (
                            <button onClick={() => handleTripAction(trip.id, 'completed', trip.status)} className="text-xs bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-bold shadow-md">Mark Completed</button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              {tasks.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400">No admin tasks assigned to you right now.</div>
              ) : (
                tasks.sort((a,b)=> b.createdAt - a.createdAt).map(task => (
                  <div key={task.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">{task.task_type}</span>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-1">{task.title}</h4>
                      </div>
                      <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase self-start sm:self-auto
                        ${task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                          task.status === 'accepted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {task.status}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">{task.description}</p>
                    <div className="flex flex-wrap gap-3 border-t border-gray-100 dark:border-slate-700 pt-4">
                      {task.status === 'assigned' && (
                        <>
                          <button onClick={() => handleTaskAction(task.id, 'accepted', task.title)} className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors text-sm w-full sm:w-auto">Accept Task</button>
                          <button onClick={() => handleTaskAction(task.id, 'rejected', task.title)} className="bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors text-sm w-full sm:w-auto">Reject</button>
                        </>
                      )}
                      {task.status === 'accepted' && (
                        <button onClick={() => handleTaskAction(task.id, 'completed', task.title)} className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors text-sm w-full sm:w-auto">Mark as Completed</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* VEHICLES TAB */}
          {activeTab === 'vehicles' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Registered Vehicle Details</h3>
              {vehicle ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Make & Model</label>
                    <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">{vehicle.vehicle_type}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">License Plate</label>
                    <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white uppercase">{vehicle.plate_number}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Passenger Capacity</label>
                    <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">{vehicle.capacity} Seats</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Approval Status</label>
                    <span className={`mt-2 px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full uppercase
                      ${vehicle.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                        vehicle.status === 'suspended' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                      {vehicle.status}
                    </span>
                  </div>
                  {vehicle.licenseNo && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Vehicle Identification Number (PIN)</label>
                        <p className="mt-1 text-lg font-bold text-primary-600 dark:text-primary-400">{vehicle.licenseNo}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Expiration Date</label>
                        <p className={`mt-1 text-lg font-medium ${vehicle.expirationDate?.toDate() < new Date() ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                          {vehicle.expirationDate?.toDate().toLocaleDateString() || 'N/A'}
                          {vehicle.expirationDate?.toDate() < new Date() && ' (Expired)'}
                        </p>
                      </div>
                    </>
                  )}
                  {vehicle.status === 'approved' && vehicle.licenseNo && (
                    <div className="md:col-span-2 mt-4 pt-6 border-t border-gray-100 dark:border-slate-700">
                      <button 
                        onClick={() => window.print()}
                        className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center print:hidden"
                      >
                        <FileText className="mr-2 h-5 w-5" />
                        Print Vehicle Chart / License
                      </button>
                      
                      {/* Printable License Chart (Hidden on screen, visible on print) */}
                      <div className="hidden print:block fixed inset-0 bg-white z-50 p-10">
                        <div className="border-4 border-double border-gray-900 p-8 rounded-xl max-w-2xl mx-auto mt-20">
                          <div className="text-center mb-8 border-b-2 border-gray-900 pb-4">
                            <h1 className="text-4xl font-black uppercase tracking-widest text-gray-900">Campus Transit</h1>
                            <h2 className="text-2xl font-bold uppercase mt-2 text-gray-700">Commercial Vehicle License Chart</h2>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-y-6 text-lg text-black">
                            <div className="font-bold text-gray-600 uppercase text-sm">Driver Name</div>
                            <div className="font-bold border-b border-gray-400">{vehicle.driver_name || 'N/A'}</div>
                            
                            <div className="font-bold text-gray-600 uppercase text-sm">Unique Identification No (PIN)</div>
                            <div className="font-bold border-b border-gray-400 text-2xl">{vehicle.licenseNo}</div>
                            
                            <div className="font-bold text-gray-600 uppercase text-sm">Vehicle Make & Model</div>
                            <div className="font-bold border-b border-gray-400">{vehicle.vehicle_type}</div>
                            
                            <div className="font-bold text-gray-600 uppercase text-sm">License Plate Number</div>
                            <div className="font-bold border-b border-gray-400">{vehicle.plate_number}</div>
                            
                            <div className="font-bold text-gray-600 uppercase text-sm">Capacity</div>
                            <div className="font-bold border-b border-gray-400">{vehicle.capacity} Passengers</div>
                            
                            <div className="font-bold text-gray-600 uppercase text-sm">Valid Until</div>
                            <div className="font-bold border-b border-gray-400">{vehicle.expirationDate?.toDate().toLocaleDateString() || 'N/A'}</div>
                          </div>
                          
                          <div className="mt-12 text-center text-sm font-bold text-gray-500 uppercase">
                            Authorized by the Directorate of Transport
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-w-md mt-4">
                  <p className="text-gray-500 dark:text-gray-400 mb-6">No vehicle registered yet. Please register your vehicle details below.</p>
                  <form onSubmit={handleRegisterVehicle} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Make & Model</label>
                      <input type="text" required value={vehicleMake} onChange={e => setVehicleMake(e.target.value)} placeholder="e.g. Toyota Hiace" className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">License Plate</label>
                      <input type="text" required value={plateNumber} onChange={e => setPlateNumber(e.target.value)} placeholder="e.g. ABC-123-XY" className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-white uppercase focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Passenger Capacity</label>
                      <input type="number" required min="1" value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="e.g. 4" className="w-full border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors" />
                    </div>
                    <button type="submit" disabled={isRegisteringVehicle} className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors mt-2 disabled:opacity-50">
                      {isRegisteringVehicle ? 'Registering...' : 'Register Vehicle'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ROUTES TAB */}
          {activeTab === 'routes' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Active System Routes</h3>
              </div>
              <div className="p-6">
                <p className="text-gray-500 dark:text-gray-400 mb-6">These are the currently approved routes and standard fares for the campus shuttle system.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {routes.length === 0 ? (
                    <div className="col-span-full p-8 text-center bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400">No active routes available.</div>
                  ) : (
                    routes.map(route => (
                      <div key={route.id} className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg text-primary-600 dark:text-primary-400">
                            <MapPin className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 dark:text-white">{route.name}</h4>
                            <p className="text-primary-600 dark:text-primary-400 font-bold mt-2">₦{route.fare}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* DUES TAB */}
          {activeTab === 'dues' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white">Taxes & Dues</h3>
              </div>
              <div className="p-6">
                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">View and settle your outstanding transport dues assigned by the Transport Officer.</p>
                
                <div className="space-y-4">
                  {dues.length === 0 ? (
                    <div className="p-8 text-center bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400">
                      You have no assigned taxes or dues.
                    </div>
                  ) : (
                    dues.map(due => (
                      <div key={due.id} className="bg-gray-50 dark:bg-slate-900 p-5 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-primary-500 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${due.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                              {due.status || 'UNPAID'}
                            </span>
                            <span className="text-xs text-gray-500">{due.createdAt ? due.createdAt.toDate().toLocaleDateString() : 'N/A'}</span>
                          </div>
                          <h4 className="font-bold text-gray-900 dark:text-white capitalize text-lg">{due.tax_type?.replace('_', ' ')}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Assigned by: {due.recorded_by}</p>
                        </div>
                        <div className="flex flex-col items-end w-full md:w-auto">
                          <p className="text-xl font-bold text-gray-900 dark:text-white mb-3">₦{due.amount}</p>
                          {due.status !== 'paid' && (
                            <button 
                              onClick={() => handlePaymentClick(due)}
                              className="w-full md:w-auto bg-[#0C1226] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-black transition-colors"
                            >
                              Pay with Monnify
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
              <div className="flex items-center gap-6 mb-8">
                <div className="h-24 w-24 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                  <UserCircle className="h-12 w-12 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{userData?.name}</h2>
                  <p className="text-gray-500 dark:text-gray-400">Commercial Vehicle Operator</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200 dark:border-slate-700 pt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Email Address</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">{userData?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Account Status</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white capitalize">{vehicle?.status || 'Pending'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Total Trips Completed</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">
                    {trips.filter(t => t.status === 'completed').length}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Registration Date</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">
                    {userData?.createdAt ? userData.createdAt.toDate().toLocaleDateString() : 'Recently'}
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <Modal {...modalConfig} />
      <MonnifyMock 
        isOpen={isMonnifyOpen}
        onClose={() => setIsMonnifyOpen(false)}
        onSuccess={handleMonnifySuccess}
        amount={paymentData?.fare || 0}
        email={userData?.email || 'driver@campus.edu'}
      />
    </div>
  );
};

export default DriverDashboard;
