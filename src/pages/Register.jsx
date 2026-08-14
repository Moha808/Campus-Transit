import { useState } from 'react';
import { Link } from '../components/Link';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const BusFront = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6 2 7"/><path d="M10 6h4"/><path d="m22 7-2-1"/><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M8 15h.01"/><path d="M16 15h.01"/><path d="M6 19v2"/><path d="M18 19v2"/></svg>;
const UserCircle = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/></svg>;
const Mail = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
const Lock = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const Eye = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOff = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>;

const Register = () => {
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Common
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Password visibility
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [showDriverPassword, setShowDriverPassword] = useState(false);

  // Student State
  const [studentName, setStudentName] = useState('');
  const [matric, setMatric] = useState('');
  const [department, setDepartment] = useState('');
  
  // Driver Wizard State
  const [driverStep, setDriverStep] = useState(1);
  const [isOwner, setIsOwner] = useState(true);

  // Driver Step 1 (Bio Data)
  const [driverData, setDriverData] = useState({
    surname: '', firstName: '', gender: 'Male', maritalStatus: 'Single',
    stateOfOrigin: '', permanentAddress: '', contactAddress: '', phone: ''
  });

  // Driver Step 2 (Vehicle Details)
  const [vehicleData, setVehicleData] = useState({
    vehicleType: 'Minibus (Shuttle)', vehicleMake: '', licensePlate: '', engineNo: '', chassisNo: ''
  });

  // Driver Step 3 (Owner Details)
  const [ownerData, setOwnerData] = useState({
    ownerName: '', ownerAddress: '', ownerPhone: ''
  });

  const handleNextStep = () => setDriverStep(prev => prev + 1);
  const handlePrevStep = () => setDriverStep(prev => prev - 1);

  const handleOwnerCheckbox = (e) => {
    setIsOwner(e.target.checked);
    if (e.target.checked) {
      setOwnerData({
        ownerName: `${driverData.firstName} ${driverData.surname}`,
        ownerAddress: driverData.contactAddress,
        ownerPhone: driverData.phone
      });
    } else {
      setOwnerData({ ownerName: '', ownerAddress: '', ownerPhone: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role === 'driver' && driverStep < 3) {
      handleNextStep();
      return;
    }

    setError('');
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const combinedName = role === 'student' ? studentName : `${driverData.firstName} ${driverData.surname}`;

      const userData = {
        name: combinedName,
        email: email,
        role: role,
        status: role === 'student' ? 'active' : 'pending',
        createdAt: serverTimestamp(),
      };

      if (role === 'student') {
        userData.matric_number = matric;
        userData.department = department;
      } else {
        // Driver specific user data
        userData.surname = driverData.surname;
        userData.firstName = driverData.firstName;
        userData.gender = driverData.gender;
        userData.maritalStatus = driverData.maritalStatus;
        userData.stateOfOrigin = driverData.stateOfOrigin;
        userData.permanentAddress = driverData.permanentAddress;
        userData.contactAddress = driverData.contactAddress;
        userData.phone = driverData.phone;
      }

      await setDoc(doc(db, 'users', user.uid), userData);

      if (role === 'driver') {
        await setDoc(doc(db, 'vehicles', user.uid), {
          driver_id: user.uid,
          driver_name: combinedName,
          driver_phone: driverData.phone,
          vehicle_type: vehicleData.vehicleType,
          vehicleMake: vehicleData.vehicleMake,
          plate_number: vehicleData.licensePlate,
          engineNo: vehicleData.engineNo,
          chassisNo: vehicleData.chassisNo,
          owner_name: ownerData.ownerName,
          owner_address: ownerData.ownerAddress,
          owner_phone: ownerData.ownerPhone,
          status: 'pending',
          capacity: vehicleData.vehicleType === 'Minibus (Shuttle)' ? 7 : vehicleData.vehicleType === 'Bus' ? 14 : 3,
          createdAt: serverTimestamp()
        });
      }
      
      // Navigation is handled by App.jsx detecting auth change
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col md:flex-row bg-white dark:bg-slate-900 transition-colors">
      
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-slate-900 overflow-y-auto">
        <div className="max-w-xl w-full space-y-8 p-8 sm:p-10 bg-white dark:bg-slate-800 rounded-3xl shadow-xl dark:shadow-none border border-gray-100 dark:border-slate-700 transition-colors my-auto">
          
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Create an Account</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Join the campus transit network today.</p>
          </div>

          <div className="flex p-1 space-x-1 bg-gray-100 dark:bg-slate-900/50 rounded-xl">
            <button
              type="button"
              onClick={() => { setRole('student'); setDriverStep(1); }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${
                role === 'student' ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              I'm a Student
            </button>
            <button
              type="button"
              onClick={() => setRole('driver')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${
                role === 'driver' ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              I'm a Driver
            </button>
          </div>

          {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-xl text-sm text-center">{error}</div>}

          {role === 'driver' && (
            <div className="flex justify-between items-center mb-4">
               {[1, 2, 3].map(step => (
                 <div key={step} className="flex items-center flex-1 last:flex-none">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${driverStep >= step ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500 dark:bg-slate-700'}`}>
                     {step}
                   </div>
                   {step < 3 && <div className={`flex-1 h-1 mx-2 transition-colors ${driverStep > step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-slate-700'}`}></div>}
                 </div>
               ))}
            </div>
          )}

          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            
            {role === 'student' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                    <input required type="text" value={studentName} onChange={e => setStudentName(e.target.value)} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email address</label>
                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                  <div className="relative">
                    <input required type={showStudentPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm" />
                    <button type="button" onClick={() => setShowStudentPassword(!showStudentPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                      {showStudentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Matric Number</label>
                    <input required type="text" value={matric} onChange={e => setMatric(e.target.value)} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department</label>
                    <input required type="text" value={department} onChange={e => setDepartment(e.target.value)} className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm" />
                  </div>
                </div>
              </div>
            )}

            {role === 'driver' && driverStep === 1 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 1: Driver's Bio-Data</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Surname</label>
                    <input required type="text" value={driverData.surname} onChange={e=>setDriverData({...driverData, surname:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                    <input required type="text" value={driverData.firstName} onChange={e=>setDriverData({...driverData, firstName:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                    <select value={driverData.gender} onChange={e=>setDriverData({...driverData, gender:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white"><option>Male</option><option>Female</option></select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Marital Status</label>
                    <select value={driverData.maritalStatus} onChange={e=>setDriverData({...driverData, maritalStatus:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white"><option>Single</option><option>Married</option></select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">State of Origin</label>
                    <input required type="text" value={driverData.stateOfOrigin} onChange={e=>setDriverData({...driverData, stateOfOrigin:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                </div>
                <div>
                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Address</label>
                   <input required type="text" value={driverData.contactAddress} onChange={e=>setDriverData({...driverData, contactAddress:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                    <input required type="text" value={driverData.phone} onChange={e=>setDriverData({...driverData, phone:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                  <div className="relative">
                    <input required type={showDriverPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full pl-3 pr-10 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                    <button type="button" onClick={() => setShowDriverPassword(!showDriverPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                      {showDriverPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {role === 'driver' && driverStep === 2 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 2: Vehicle Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Vehicle Type</label>
                    <select value={vehicleData.vehicleType} onChange={e=>setVehicleData({...vehicleData, vehicleType:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white">
                      <option>Minibus (Shuttle)</option>
                      <option>Bus</option>
                      <option>Tricycle (Keke)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Vehicle Make/Model</label>
                    <input required type="text" value={vehicleData.vehicleMake} onChange={e=>setVehicleData({...vehicleData, vehicleMake:e.target.value})} placeholder="e.g. Toyota Hiace" className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                </div>
                <div>
                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">License Plate No.</label>
                   <input required type="text" value={vehicleData.licensePlate} onChange={e=>setVehicleData({...vehicleData, licensePlate:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white uppercase" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Engine Number</label>
                    <input required type="text" value={vehicleData.engineNo} onChange={e=>setVehicleData({...vehicleData, engineNo:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Chassis Number</label>
                    <input required type="text" value={vehicleData.chassisNo} onChange={e=>setVehicleData({...vehicleData, chassisNo:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                  </div>
                </div>
              </div>
            )}

            {role === 'driver' && driverStep === 3 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 3: Vehicle Owner Details</h3>
                <div className="flex items-center mb-4">
                  <input type="checkbox" id="sameAsDriver" checked={isOwner} onChange={handleOwnerCheckbox} className="h-4 w-4 text-primary-600" />
                  <label htmlFor="sameAsDriver" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">I am the owner of this vehicle</label>
                </div>

                {!isOwner && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Owner's Fullname</label>
                      <input required type="text" value={ownerData.ownerName} onChange={e=>setOwnerData({...ownerData, ownerName:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Owner's Address</label>
                      <input required type="text" value={ownerData.ownerAddress} onChange={e=>setOwnerData({...ownerData, ownerAddress:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Owner's Phone No.</label>
                      <input required type="text" value={ownerData.ownerPhone} onChange={e=>setOwnerData({...ownerData, ownerPhone:e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-600 text-sm dark:text-white" />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              {role === 'driver' && driverStep > 1 && (
                <button type="button" onClick={handlePrevStep} className="w-full py-3.5 border border-gray-300 dark:border-slate-600 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Back</button>
              )}
              <button type="submit" disabled={loading} className="w-full py-3.5 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 transition-all disabled:opacity-50">
                {loading ? 'Processing...' : (role === 'driver' && driverStep < 3 ? 'Continue' : 'Complete Registration')}
              </button>
            </div>

          </form>

          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-600 dark:text-primary-400 hover:text-primary-500 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Image Background */}
      <div className="hidden md:flex md:w-1/2 relative bg-primary-900">
        <img 
          src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
          alt="Campus Transit" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        <div className="relative z-10 mt-auto p-12 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <BusFront className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Join the Fleet</h1>
          </div>
          <p className="text-lg text-gray-200 max-w-md">
            Whether you are a student booking rides or a driver managing routes, CampusTransit connects the entire community.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Register;
