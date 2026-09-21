import { useState } from 'react';
import { Link } from '../components/Link';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const Eye    = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOff = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>;

const Field = ({ label, children }) => (
  <div>
    <label className="field-label">{label}</label>
    {children}
  </div>
);

const Register = () => {
  const [role,       setRole]       = useState('student');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [showDPass,  setShowDPass]  = useState(false);
  const [studentName, setStudentName] = useState('');
  const [matric,     setMatric]     = useState('');
  const [department, setDepartment] = useState('');
  const [driverStep, setDriverStep] = useState(1);
  const [isOwner,    setIsOwner]    = useState(true);
  const [driverData, setDriverData] = useState({ surname: '', firstName: '', gender: 'Male', maritalStatus: 'Single', stateOfOrigin: '', permanentAddress: '', contactAddress: '', phone: '' });
  const [vehicleData, setVehicleData] = useState({ vehicleType: 'Minibus (Shuttle)', vehicleMake: '', licensePlate: '', engineNo: '', chassisNo: '' });
  const [ownerData,  setOwnerData]  = useState({ ownerName: '', ownerAddress: '', ownerPhone: '' });

  const dd = (k, v) => setDriverData(p => ({ ...p, [k]: v }));
  const vd = (k, v) => setVehicleData(p => ({ ...p, [k]: v }));
  const od = (k, v) => setOwnerData(p => ({ ...p, [k]: v }));

  const handleOwnerCheckbox = (e) => {
    setIsOwner(e.target.checked);
    if (e.target.checked) {
      setOwnerData({ ownerName: `${driverData.firstName} ${driverData.surname}`, ownerAddress: driverData.contactAddress, ownerPhone: driverData.phone });
    } else {
      setOwnerData({ ownerName: '', ownerAddress: '', ownerPhone: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role === 'driver' && driverStep < 3) { setDriverStep(p => p + 1); return; }
    setError(''); setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      const combinedName = role === 'student' ? studentName : `${driverData.firstName} ${driverData.surname}`;
      const userData = { name: combinedName, email, role, status: role === 'student' ? 'active' : 'pending', createdAt: serverTimestamp() };
      if (role === 'student') {
        userData.matric_number = matric;
        userData.department = department;
      } else {
        Object.assign(userData, { surname: driverData.surname, firstName: driverData.firstName, gender: driverData.gender, maritalStatus: driverData.maritalStatus, stateOfOrigin: driverData.stateOfOrigin, permanentAddress: driverData.permanentAddress, contactAddress: driverData.contactAddress, phone: driverData.phone });
      }
      await setDoc(doc(db, 'users', user.uid), userData);
      if (role === 'driver') {
        await setDoc(doc(db, 'vehicles', user.uid), {
          driver_id: user.uid, driver_name: combinedName, driver_phone: driverData.phone,
          vehicle_type: vehicleData.vehicleType, vehicleMake: vehicleData.vehicleMake,
          plate_number: vehicleData.licensePlate, engineNo: vehicleData.engineNo, chassisNo: vehicleData.chassisNo,
          owner_name: ownerData.ownerName, owner_address: ownerData.ownerAddress, owner_phone: ownerData.ownerPhone,
          status: 'pending',
          capacity: vehicleData.vehicleType === 'Minibus (Shuttle)' ? 7 : vehicleData.vehicleType === 'Bus' ? 14 : 3,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'field';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col md:flex-row bg-white dark:bg-slate-900">

      {/* Form panel */}
      <div className="flex-1 flex items-start justify-center px-4 py-10 bg-gray-50 dark:bg-slate-900 overflow-y-auto">
        <div className="w-full max-w-lg">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Create an account</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Join the campus transit network.</p>

          {/* Role switcher */}
          <div className="flex border border-gray-300 dark:border-slate-600 rounded-md overflow-hidden mb-6">
            {['student', 'driver'].map(r => (
              <button
                key={r} type="button"
                onClick={() => { setRole(r); setDriverStep(1); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${role === r ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
              >
                {r === 'student' ? "I'm a Student" : "I'm a Driver"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Driver step indicator */}
          {role === 'driver' && (
            <div className="flex items-center gap-2 mb-6">
              {[1, 2, 3].map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1 last:flex-none">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 transition-colors ${driverStep >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}>{s}</div>
                  {i < 2 && <div className={`flex-1 h-px transition-colors ${driverStep > s ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'}`} />}
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* ── Student fields ── */}
            {role === 'student' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Full name">
                    <input required type="text" value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="e.g. John Doe" className={inputCls} />
                  </Field>
                  <Field label="Email address">
                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your.name@student.edu" className={inputCls} />
                  </Field>
                </div>
                <Field label="Password">
                  <div className="relative">
                    <input required type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a secure password" className={`${inputCls} pr-9`} />
                    <button type="button" onClick={() => setShowPass(p => !p)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Matric number">
                    <input required type="text" value={matric} onChange={e => setMatric(e.target.value)} placeholder="e.g. ENG/2019/001" className={inputCls} />
                  </Field>
                  <Field label="Department">
                    <input required type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. Computer Science" className={inputCls} />
                  </Field>
                </div>
              </>
            )}

            {/* ── Driver Step 1: Bio-data ── */}
            {role === 'driver' && driverStep === 1 && (
              <>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Step 1 — Driver Bio-Data</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Surname"><input required type="text" value={driverData.surname} onChange={e => dd('surname', e.target.value)} placeholder="e.g. Smith" className={inputCls} /></Field>
                  <Field label="First name"><input required type="text" value={driverData.firstName} onChange={e => dd('firstName', e.target.value)} placeholder="e.g. John" className={inputCls} /></Field>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Gender">
                    <select value={driverData.gender} onChange={e => dd('gender', e.target.value)} className={inputCls}>
                      <option>Male</option><option>Female</option>
                    </select>
                  </Field>
                  <Field label="Marital status">
                    <select value={driverData.maritalStatus} onChange={e => dd('maritalStatus', e.target.value)} className={inputCls}>
                      <option>Single</option><option>Married</option>
                    </select>
                  </Field>
                  <Field label="State of origin"><input required type="text" value={driverData.stateOfOrigin} onChange={e => dd('stateOfOrigin', e.target.value)} placeholder="e.g. Lagos" className={inputCls} /></Field>
                </div>
                <Field label="Contact address"><input required type="text" value={driverData.contactAddress} onChange={e => dd('contactAddress', e.target.value)} placeholder="e.g. 123 Campus Road" className={inputCls} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Phone"><input required type="text" value={driverData.phone} onChange={e => dd('phone', e.target.value)} placeholder="e.g. 08012345678" className={inputCls} /></Field>
                  <Field label="Email"><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your.name@student.edu" className={inputCls} /></Field>
                </div>
                <Field label="Password">
                  <div className="relative">
                    <input required type={showDPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a secure password" className={`${inputCls} pr-9`} />
                    <button type="button" onClick={() => setShowDPass(p => !p)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                      {showDPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
              </>
            )}

            {/* ── Driver Step 2: Vehicle ── */}
            {role === 'driver' && driverStep === 2 && (
              <>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Step 2 — Vehicle Details</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Vehicle type">
                    <select value={vehicleData.vehicleType} onChange={e => vd('vehicleType', e.target.value)} className={inputCls}>
                      <option>Minibus (Shuttle)</option><option>Bus</option><option>Tricycle (Keke)</option>
                    </select>
                  </Field>
                  <Field label="Make / Model">
                    <input required type="text" value={vehicleData.vehicleMake} onChange={e => vd('vehicleMake', e.target.value)} placeholder="e.g. Toyota Hiace" className={inputCls} />
                  </Field>
                </div>
                <Field label="License plate number">
                  <input required type="text" value={vehicleData.licensePlate} onChange={e => vd('licensePlate', e.target.value)} className={`${inputCls} uppercase`} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Engine number"><input required type="text" value={vehicleData.engineNo} onChange={e => vd('engineNo', e.target.value)} placeholder="e.g. 1TR-123456" className={inputCls} /></Field>
                  <Field label="Chassis number"><input required type="text" value={vehicleData.chassisNo} onChange={e => vd('chassisNo', e.target.value)} placeholder="e.g. JT123456789" className={inputCls} /></Field>
                </div>
              </>
            )}

            {/* ── Driver Step 3: Owner ── */}
            {role === 'driver' && driverStep === 3 && (
              <>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Step 3 — Vehicle Owner Details</p>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={isOwner} onChange={handleOwnerCheckbox} className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600" />
                  I am the owner of this vehicle
                </label>
                {!isOwner && (
                  <>
                    <Field label="Owner's full name"><input required type="text" value={ownerData.ownerName} onChange={e => od('ownerName', e.target.value)} placeholder="e.g. Jane Doe" className={inputCls} /></Field>
                    <Field label="Owner's address"><input required type="text" value={ownerData.ownerAddress} onChange={e => od('ownerAddress', e.target.value)} placeholder="e.g. 456 Owner Ave" className={inputCls} /></Field>
                    <Field label="Owner's phone"><input required type="text" value={ownerData.ownerPhone} onChange={e => od('ownerPhone', e.target.value)} placeholder="e.g. 08123456789" className={inputCls} /></Field>
                  </>
                )}
              </>
            )}

            <div className="flex gap-3 pt-2">
              {role === 'driver' && driverStep > 1 && (
                <button type="button" onClick={() => setDriverStep(p => p - 1)}
                  className="flex-1 py-2.5 text-sm font-medium border border-gray-300 dark:border-slate-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                  Back
                </button>
              )}
              <button type="submit" disabled={loading}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-md transition-colors">
                {loading ? 'Processing…' : role === 'driver' && driverStep < 3 ? 'Continue' : 'Complete Registration'}
              </button>
            </div>
          </form>

          <p className="mt-6 text-sm text-center text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>

      {/* Right — image panel */}
      <div className="hidden md:flex md:w-2/5 relative bg-slate-900 flex-col justify-end p-10">
        <img
          src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
          alt="Campus Transit"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10">
          <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-3">CampusTransit</p>
          <h2 className="text-2xl font-bold text-white leading-snug mb-2">Join the fleet.</h2>
          <p className="text-sm text-slate-400">Whether you book rides or drive them, this is your campus transport hub.</p>
        </div>
      </div>
    </div>
  );
};

export default Register;
