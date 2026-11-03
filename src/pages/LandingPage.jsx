import { useState } from 'react';
import { Link } from '../components/Link';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Modal from '../components/Modal';

const ArrowRight  = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>;
const ShieldCheck = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>;
const Clock       = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>;
const MapPin      = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const MessageSquare = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const X           = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;

const features = [
  {
    icon: ShieldCheck,
    title: '4-Tier Access Control',
    desc:  'Dedicated dashboards for Students, Drivers, Transport Officers, and Administrators. Every user sees only what they need.',
  },
  {
    icon: MapPin,
    title: 'Task Dispatch',
    desc:  'Transport officers can instantly assign vehicles for runs, maintenance, or campus events and track completion in real time.',
  },
  {
    icon: Clock,
    title: 'Live Ride Booking',
    desc:  'Students request rides across campus, choose a driver, and track their booking status from request to completion.',
  },
];

const LandingPage = () => {
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintData, setComplaintData] = useState({ fullname: '', phone: '', email: '', subject: '', message: '' });
  const [modalConfig,    setModalConfig]   = useState({ isOpen: false });
  const [submitting,     setSubmitting]    = useState(false);

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'complaints'), {
        ...complaintData,
        status: 'open',
        createdAt: serverTimestamp(),
      });
      setShowComplaintModal(false);
      setComplaintData({ fullname: '', phone: '', email: '', subject: '', message: '' });
      setModalConfig({
        isOpen: true,
        title: 'Submission received',
        message: 'Your message has been forwarded to the Transport Office.',
        type: 'info',
        confirmText: 'OK',
        onClose: () => setModalConfig({ isOpen: false }),
      });
    } catch {
      // silent fail — could add error modal here
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 transition-colors">
      <Modal
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
        onConfirm={modalConfig.onClose}
        onClose={modalConfig.onClose}
      />

      {/* ── Floating feedback button ── */}
      <button
        onClick={() => setShowComplaintModal(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-md shadow-md transition-colors"
      >
        <MessageSquare className="h-4 w-4" />
        Feedback
      </button>

      {/* ── Complaint / feedback modal ── */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowComplaintModal(false)} />
          <div className="relative bg-white dark:bg-slate-800 rounded-lg w-full max-w-md shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Suggestions &amp; Complaints</h3>
              <button onClick={() => setShowComplaintModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <form onSubmit={handleComplaintSubmit} className="space-y-4">
                <div>
                  <label className="field-label">Full name</label>
                  <input required type="text" value={complaintData.fullname}
                    onChange={e => setComplaintData({ ...complaintData, fullname: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="field-label">Phone</label>
                    <input type="text" value={complaintData.phone}
                      onChange={e => setComplaintData({ ...complaintData, phone: e.target.value })}
                      placeholder="e.g. 08012345678"
                      className="field" />
                  </div>
                  <div>
                    <label className="field-label">Email</label>
                    <input type="email" value={complaintData.email}
                      onChange={e => setComplaintData({ ...complaintData, email: e.target.value })}
                      placeholder="e.g. name@campus.edu"
                      className="field" />
                  </div>
                </div>
                <div>
                  <label className="field-label">Subject</label>
                  <select required value={complaintData.subject}
                    onChange={e => setComplaintData({ ...complaintData, subject: e.target.value })}
                    className="field">
                    <option value="">Select a category</option>
                    <option>Questions</option>
                    <option>Complaint</option>
                    <option>Feedback</option>
                    <option>Suggestions</option>
                    <option>Business Proposal</option>
                    <option>Others</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Message</label>
                  <textarea required rows="4" value={complaintData.message}
                    onChange={e => setComplaintData({ ...complaintData, message: e.target.value })}
                    placeholder="Write your suggestions, complaints, or feedback here..."
                    className="field resize-none" />
                </div>
                <button type="submit" disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-md transition-colors">
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative border-b border-gray-200 dark:border-slate-800 bg-slate-900 overflow-hidden">
        {/* Background Image with Glassmorphism Overlay */}
        <div className="absolute inset-0 z-0 bg-slate-900">
          <img
            src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=70"
            srcSet="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=640&q=60 640w, https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1280&q=65 1280w, https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=70 1920w"
            sizes="100vw"
            alt="Campus transit bus"
            loading="eager"
            decoding="async"
            fetchpriority="high"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/60 to-slate-900/40"></div>
        </div>

        {/* Centered Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-36 flex flex-col items-center text-center">
          <p className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-5">
            Campus Vehicle Management
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 max-w-4xl">
            Streamlined transport operations for your campus community
          </h1>
          <p className="text-lg text-gray-300 mb-10 max-w-2xl leading-relaxed">
            CampusTransit connects students, commercial drivers, and transport officers on one platform — with real-time bookings, tax management, task dispatch, and full administrative oversight.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-base font-semibold px-8 py-3.5 rounded-md transition-colors shadow-lg">
              Get started
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/login"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white backdrop-blur-md text-base font-semibold px-8 py-3.5 rounded-md transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section id="features" className="relative overflow-hidden bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
        {/* Full-bleed Background Image fitting the whole section */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="/campus-building.jpg"
            alt="Campus Department Building"
            className="w-full h-full object-cover object-center"
          />
          {/* Calibrated overlay for increased building visibility */}
          <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/75 backdrop-blur-[0.5px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-10 drop-shadow-sm">What the platform does</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white/90 dark:bg-slate-800/90 border border-gray-200/90 dark:border-slate-700/90 rounded-lg p-6 shadow-md backdrop-blur-md">
                <div className="flex items-center justify-center h-9 w-9 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/40 mb-4">
                  <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA
      ══════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-blue-700 dark:bg-blue-800">
        {/* Background Image on Right Side (z-0 behind content) */}
        <div className="absolute right-0 top-0 bottom-0 w-full sm:w-3/5 md:w-1/2 z-0 pointer-events-none overflow-hidden">
          <img
            src="/campus-building.jpg"
            alt="Campus Department Building"
            className="w-full h-full object-cover object-center opacity-30 dark:opacity-25"
          />
          {/* Smooth gradient blend into the background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-700 via-blue-700/70 to-transparent dark:from-blue-800 dark:via-blue-800/70" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Ready to get started?</h2>
            <p className="text-sm text-blue-100">Create your account and join the campus transit network.</p>
          </div>
          <Link to="/register"
            className="flex-shrink-0 inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-blue-700 font-semibold text-sm px-5 py-2.5 rounded-md transition-colors shadow-md">
            Create an account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
