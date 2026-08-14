import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, getDocs, doc, updateDoc, addDoc, serverTimestamp, where, orderBy, onSnapshot } from 'firebase/firestore';
import Modal from '../components/Modal';
import MonnifyMock from '../components/MonnifyMock';

const MapPin = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const Map = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>;
const Clock = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const ShieldAlert = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>;
const UserCircle = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/></svg>;
const Bell = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;

const StudentDashboard = () => {
  const { userData, currentUser } = useAuth();
  const pathParts = window.location.pathname.split('/');
  const activeTab = pathParts[2] || 'book';
  
  const setActiveTab = (tab) => {
    window.history.pushState({}, '', `/student/${tab}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  
  // Data States
  const [routes, setRoutes] = useState([]);
  const [trips, setTrips] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [drivers, setDrivers] = useState([]);

  // Booking Form State
  const [selectedRoute, setSelectedRoute] = useState('');
  const [pickupPoint, setPickupPoint] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [bookingStatus, setBookingStatus] = useState('');

  // Complaint Form State
  const [complaintText, setComplaintText] = useState('');
  const [complaintDriver, setComplaintDriver] = useState('');

  // Modal State
  const [modalConfig, setModalConfig] = useState({ isOpen: false });
  const [isMonnifyOpen, setIsMonnifyOpen] = useState(false);
  const [paymentData, setPaymentData] = useState(null);

  useEffect(() => {
    if (currentUser) {
      fetchTrips();
      fetchComplaints();
      fetchDrivers();
      fetchRoutes();

      const q = query(collection(db, 'bookings'), where('student_id', '==', currentUser.uid));
      const unsub = onSnapshot(q, (snap) => {
        const fetched = [];
        snap.forEach(doc => fetched.push({ id: doc.id, ...doc.data() }));
        setTrips(fetched.sort((a,b) => b.booking_date - a.booking_date));
      });

      return () => unsub();
    }
  }, [currentUser]);

  const activeTripsCount = trips.filter(t => t.status === 'assigned' || t.status === 'accepted').length;

  const fetchRoutes = async () => {
    try {
      const q = query(collection(db, 'routes'));
      const snap = await getDocs(q);
      const fetched = [];
      const seenNames = new Set();
      
      snap.forEach(doc => {
        const data = doc.data();
        const nameKey = data.name?.toLowerCase().trim();
        if (!seenNames.has(nameKey)) {
          seenNames.add(nameKey);
          fetched.push({ id: doc.id, ...data });
        }
      });
      
      if (fetched.length === 0) {
        // Auto-seed if empty so students can see them immediately
        const defaultRoutes = [
          { name: 'Main Gate to Chaha Campus', fare: 500 },
          { name: 'Goni Boys Hostel to chaha campus', fare: 600 },
          { name: 'AV to Chaha', fare: 600 },
          { name: 'Main Gate to kvom bus stop', fare: 500 },
          { name: 'Soil to Main gate', fare: 400 },
          { name: 'computer science dept to chaha', fare: 700 },
        ];
        
        const newFetched = [];
        for (const route of defaultRoutes) {
          const docRef = await addDoc(collection(db, 'routes'), route);
          newFetched.push({ id: docRef.id, ...route });
        }
        setRoutes(newFetched);
      } else {
        setRoutes(fetched);
      }
    } catch (error) {
      console.error("Error fetching routes:", error);
    }
  };

  const fetchDrivers = async () => {
    try {
      // Fetch all users and filter locally to bypass any Firestore index/strict-equality issues
      const q = query(collection(db, 'users'));
      const snap = await getDocs(q);
      const fetched = [];
      snap.forEach(doc => {
        const data = doc.data();
        if (data.role && data.role.toLowerCase().trim() === 'driver') {
          fetched.push({ id: doc.id, ...data });
        }
      });
      setDrivers(fetched);
    } catch (error) {
      console.error("Error fetching drivers:", error);
    }
  };

  const fetchTrips = async () => {
    try {
      const q = query(collection(db, 'bookings'), where('student_id', '==', currentUser.uid));
      const snap = await getDocs(q);
      const fetched = [];
      snap.forEach(doc => fetched.push({ id: doc.id, ...doc.data() }));
      setTrips(fetched.sort((a,b) => b.booking_date - a.booking_date));
    } catch (error) {
      console.error("Error fetching trips:", error);
    }
  };

  const fetchComplaints = async () => {
    try {
      const q = query(collection(db, 'complaints'), where('student_id', '==', currentUser.uid));
      const snap = await getDocs(q);
      const fetched = [];
      snap.forEach(doc => fetched.push({ id: doc.id, ...doc.data() }));
      setComplaints(fetched);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    }
  };

  const handleBookVehicle = async (e) => {
    e.preventDefault();
    setBookingStatus('processing');
    
    try {
      const routeDetails = routes.find(r => r.id === selectedRoute);
      const driverDetails = drivers.find(d => d.id === selectedDriver);
      
      const bookingRef = await addDoc(collection(db, 'bookings'), {
        student_id: currentUser.uid,
        student_name: userData.name,
        route_id: selectedRoute,
        route_name: routeDetails?.name || 'Custom Route',
        pickup: pickupPoint,
        destination: destination,
        fare: routeDetails?.fare || 0,
        driver_id: selectedDriver || null,
        driver_name: driverDetails?.name || 'Unassigned',
        status: selectedDriver ? 'assigned' : 'pending', 
        payment_status: 'unpaid',
        payment_method: 'none',
        booking_date: serverTimestamp()
      });

      setBookingStatus('');
      setPickupPoint('');
      setDestination('');
      setSelectedRoute('');
      setSelectedDriver('');
      fetchTrips();
      
      setModalConfig({
        isOpen: true,
        title: 'Booking Confirmed!',
        message: selectedDriver ? `Your ride request has been sent to ${driverDetails.name}.` : 'Your ride request has been sent. A driver will be assigned shortly.',
        type: 'info',
        confirmText: 'View Trips',
        onClose: () => setModalConfig({ isOpen: false }),
        onConfirm: () => {
          setModalConfig({ isOpen: false });
          setActiveTab('trips');
        }
      });
    } catch (err) {
      console.error(err);
      setBookingStatus('');
      setModalConfig({
        isOpen: true,
        title: 'Booking Failed',
        message: 'There was an error processing your request. Please try again.',
        type: 'danger',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    }
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    if (!complaintText) return;

    try {
      const targetDriver = drivers.find(d => d.id === complaintDriver);
      const targetDriverName = targetDriver ? (targetDriver.name || targetDriver.email) : 'General / Unspecified';

      await addDoc(collection(db, 'complaints'), {
        student_id: currentUser.uid,
        student_name: userData.name,
        complaint: complaintText,
        target_driver_id: complaintDriver || null,
        target_driver_name: targetDriverName,
        status: 'open',
        createdAt: serverTimestamp()
      });
      setComplaintText('');
      setComplaintDriver('');
      fetchComplaints();
      setModalConfig({
        isOpen: true,
        title: 'Report Submitted',
        message: 'Your complaint has been successfully submitted and will be reviewed by the Transport Office.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayment = (tripId, fare, method) => {
    const isOnline = method === 'online';
    
    if (isOnline) {
      setPaymentData({ tripId, fare });
      setIsMonnifyOpen(true);
      return;
    }
    
    setModalConfig({
      isOpen: true,
      title: 'Cash Payment',
      message: `Please confirm that you have handed ₦${fare} in cash to the driver.`,
      type: 'info',
      confirmText: 'Confirm Cash Handover',
      cancelText: 'Cancel',
      onClose: () => setModalConfig({ isOpen: false }),
      onConfirm: async () => {
        setModalConfig({ isOpen: false });
        try {
          await updateDoc(doc(db, 'bookings', tripId), { 
            payment_status: 'paid_cash',
            payment_method: 'cash'
          });
          fetchTrips();
          setTimeout(() => {
            setModalConfig({
              isOpen: true,
              title: 'Cash Recorded',
              message: 'Your cash payment has been recorded for the Admin to track.',
              type: 'info',
              confirmText: 'OK',
              onClose: () => setModalConfig({ isOpen: false })
            });
          }, 500);
        } catch (error) {
          console.error("Payment failed", error);
        }
      }
    });
  };

  const handleMonnifySuccess = async () => {
    if (!paymentData) return;
    try {
      await updateDoc(doc(db, 'bookings', paymentData.tripId), { 
        payment_status: 'paid',
        payment_method: 'monnify_online'
      });
      fetchTrips();
      setPaymentData(null);
    } catch (error) {
      console.error("Monnify payment update failed", error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-slate-900 transition-colors flex flex-col md:flex-row">
      
      {/* Sidebar Navigation - Hidden on Mobile */}
      <aside className="hidden md:block w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col transition-colors duration-300">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Student Portal</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Book & Travel safely</p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('book')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'book' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Map className="h-5 w-5 mr-3" />
            <span>Book Vehicle</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('trips')} 
            className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors relative ${
              activeTab === 'trips' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <div className="flex items-center">
              <Clock className="h-5 w-5 mr-3" />
              <span>My Trips</span>
            </div>
            {activeTripsCount > 0 && (
              <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full font-bold ml-2 animate-pulse">
                {activeTripsCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('complaints')} 
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'complaints' 
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-bold' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <ShieldAlert className="h-5 w-5 mr-3" />
            <span>Complaints</span>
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
            <span>Profile</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto h-[calc(100vh-4rem)]">
        <div className="max-w-4xl mx-auto">
          
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-primary-600 dark:text-primary-400 font-semibold mb-1">
                Welcome, {userData?.name?.split(' ')[0] || 'Student'}! 👋
              </p>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                {activeTab.replace('-', ' ')}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {activeTab === 'book' && "Request a ride and choose your preferred driver."}
                {activeTab === 'trips' && "View your booking history and make payments via Monnify or Cash."}
                {activeTab === 'complaints' && "Report issues for a safer campus."}
                {activeTab === 'profile' && "Manage your student details."}
              </p>
            </div>

            {/* Global Notification Bell */}
            <div 
              className="relative cursor-pointer p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              onClick={() => setActiveTab('trips')}
            >
              <Bell className="h-6 w-6 text-gray-700 dark:text-gray-300" />
              {activeTripsCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-blue-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] text-white font-bold animate-bounce">
                  {activeTripsCount}
                </span>
              )}
            </div>
          </div>

          {/* BOOK VEHICLE TAB */}
          {activeTab === 'book' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-6">
                <form onSubmit={handleBookVehicle} className="space-y-6">
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Route</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {routes.map(route => (
                        <div 
                          key={route.id}
                          onClick={() => setSelectedRoute(route.id)}
                          className={`cursor-pointer border rounded-xl p-4 transition-all ${selectedRoute === route.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/20' : 'border-gray-200 dark:border-slate-600 hover:border-primary-300 dark:hover:border-primary-700'}`}
                        >
                          <h4 className="font-medium text-gray-900 dark:text-white">{route.name}</h4>
                          <p className="text-sm font-bold text-primary-600 dark:text-primary-400 mt-1">₦{route.fare}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pickup Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input 
                          type="text" 
                          required 
                          value={pickupPoint}
                          onChange={e => setPickupPoint(e.target.value)}
                          placeholder="E.g. Main Gate"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Destination</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-primary-400" />
                        <input 
                          type="text" 
                          required 
                          value={destination}
                          onChange={e => setDestination(e.target.value)}
                          placeholder="E.g. Faculty of Science"
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>




                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Driver (Optional)</label>
                    <select 
                      value={selectedDriver}
                      onChange={e => setSelectedDriver(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    >
                      <option value="">Any Available Driver</option>
                      {drivers.map(driver => (
                        <option key={driver.id} value={driver.id}>{driver.name || driver.email || 'Unnamed Driver'}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    disabled={!selectedRoute || bookingStatus === 'processing'}
                    className="w-full bg-primary-600 text-white font-bold text-lg py-4 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30"
                  >
                    {bookingStatus === 'processing' ? 'Processing Request...' : 'Confirm Booking'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* MY TRIPS TAB */}
          {activeTab === 'trips' && (
            <div className="space-y-4">
              {trips.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-8 text-center rounded-2xl border border-gray-200 dark:border-slate-700">
                  <Map className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">No trips yet</h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">When you book a vehicle, it will appear here.</p>
                </div>
              ) : (
                trips.map(trip => (
                  <div key={trip.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide
                          ${trip.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                            trip.status === 'assigned' || trip.status === 'accepted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}
                        >
                          {trip.status}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {trip.booking_date?.toDate().toLocaleDateString() || 'Just now'}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-lg">{trip.route_name}</h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-gray-400"/> {trip.pickup}</span>
                        <span>→</span>
                        <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-primary-400"/> {trip.destination}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Driver: {trip.status === 'pending' ? 'Searching for available driver...' : trip.driver_name}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-left sm:text-right">
                      <div>
                        <div className="text-xl font-bold text-primary-600 dark:text-primary-400 text-right">₦{trip.fare}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wide text-right">
                          {trip.payment_status === 'paid_cash' ? 'Paid (Cash)' : trip.payment_status}
                        </div>
                      </div>
                      {trip.payment_status === 'unpaid' && trip.status === 'completed' && (
                        <div className="flex flex-col sm:flex-row gap-2 mt-2">
                          <button 
                            onClick={() => handlePayment(trip.id, trip.fare, 'online')}
                            className="px-4 py-2 bg-[#0C1226] hover:bg-black text-white text-xs font-bold rounded-lg transition-colors border border-[#0C1226]"
                          >
                            Pay with Monnify
                          </button>
                          <button 
                            onClick={() => handlePayment(trip.id, trip.fare, 'cash')}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors"
                          >
                            Pay Cash
                          </button>
                        </div>
                      )}
                      {trip.payment_status === 'unpaid' && trip.status === 'pending' && (
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 italic font-medium">Waiting for driver to accept...</p>
                      )}
                      {trip.payment_status === 'unpaid' && (trip.status === 'accepted' || trip.status === 'assigned') && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 italic font-medium">Ride in progress. Payment unlocks after completion.</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">File a Report</h3>
                <form onSubmit={submitComplaint} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Driver / Vehicle (Optional)</label>
                    <select 
                      value={complaintDriver}
                      onChange={e => setComplaintDriver(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                    >
                      <option value="">General Issue (No specific driver)</option>
                      {drivers.map(driver => (
                        <option key={driver.id} value={driver.id}>{driver.name || driver.email || 'Unnamed Driver'}</option>
                      ))}
                    </select>
                  </div>
                  <textarea 
                    value={complaintText}
                    onChange={e => setComplaintText(e.target.value)}
                    required
                    placeholder="Describe the issue (e.g. Driver misconduct, lost item, vehicle condition)..."
                    className="w-full border border-gray-300 dark:border-slate-600 rounded-xl p-4 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors h-32 resize-none"
                  ></textarea>
                  <button type="submit" className="bg-gray-900 dark:bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 dark:hover:bg-primary-700 transition-colors w-full sm:w-auto">
                    Submit Report
                  </button>
                </form>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 transition-colors overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                  <h3 className="font-bold text-gray-900 dark:text-white">Previous Reports</h3>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                  {complaints.length === 0 ? (
                    <div className="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">No complaints filed.</div>
                  ) : (
                    complaints.map(c => (
                      <div key={c.id} className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{c.createdAt?.toDate().toLocaleDateString() || 'Just now'}</span>
                          <span className={`text-xs px-2 py-1 rounded-md font-medium uppercase ${c.status === 'open' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'}`}>
                            {c.status}
                          </span>
                        </div>
                        <p className="text-gray-800 dark:text-gray-200 text-sm">{c.complaint}</p>
                        {c.target_driver_name && c.target_driver_name !== 'General / Unspecified' && (
                          <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                            Target: {c.target_driver_name}
                          </div>
                        )}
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
                  <p className="text-gray-500 dark:text-gray-400">Student Account</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Email Address</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">{userData?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Matric Number</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white uppercase">{userData?.matric_number || userData?.matricNumber || 'Not provided'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Department</label>
                  <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white capitalize">{userData?.department || 'Not provided'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Member Since</label>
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
        email={userData?.email || 'student@campus.edu'}
      />
    </div>
  );
};

export default StudentDashboard;
