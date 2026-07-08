import { useState, useEffect } from 'react';

const CheckCircle = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>
  </svg>
);

const Lock = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const MonnifyMock = ({ isOpen, onClose, onSuccess, amount, email }) => {
  const [status, setStatus] = useState('idle'); // idle, processing, success

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setStatus('idle');
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePay = () => {
    setStatus('processing');
    
    // Simulate network request
    setTimeout(() => {
      setStatus('success');
      
      // Close and trigger success callback after showing the checkmark for a moment
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
      
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm transition-opacity" 
      ></div>

      {/* Gateway Card */}
      <div className="relative bg-white w-full max-w-sm rounded-xl shadow-2xl overflow-hidden animate-fade-in-up">
        
        {/* Header */}
        <div className="bg-gray-50 border-b border-gray-100 p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">M</span>
            </div>
            <span className="font-bold text-gray-800 tracking-tight">Monnify Gateway</span>
          </div>
          {status === 'idle' && (
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          {status === 'idle' && (
            <>
              <p className="text-gray-500 text-sm mb-1">{email}</p>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-6">₦{amount?.toLocaleString()}</h2>
              
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-6 text-sm text-blue-800 flex items-center justify-center gap-2">
                <Lock className="h-4 w-4" />
                Secured by MockPay Test Environment
              </div>

              <button 
                onClick={handlePay}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg transition-colors shadow-lg shadow-blue-600/30"
              >
                Pay ₦{amount?.toLocaleString()}
              </button>
            </>
          )}

          {status === 'processing' && (
            <div className="py-8 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="text-gray-600 font-medium animate-pulse">Processing Payment...</p>
              <p className="text-xs text-gray-400">Please do not close this window</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in-up">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Payment Successful!</h3>
              <p className="text-gray-500 text-sm">Redirecting to dashboard...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 py-3 text-center border-t border-gray-100 text-xs text-gray-400">
          TEST MODE • NO REAL FUNDS WILL BE CHARGED
        </div>

      </div>
    </div>
  );
};

export default MonnifyMock;
