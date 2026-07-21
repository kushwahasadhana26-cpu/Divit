import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, CreditCard, Landmark, Smartphone, Wallet, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

interface RazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  orderId: string;
  onSuccess: (paymentId: string) => void;
  onFailure: (reason: string) => void;
  userEmail: string;
  userPhone: string;
}

export default function RazorpayModal({
  isOpen,
  onClose,
  amount,
  orderId,
  onSuccess,
  onFailure,
  userEmail,
  userPhone
}: RazorpayModalProps) {
  const [activeTab, setActiveTab] = useState<'card' | 'upi' | 'netbanking' | 'wallet'>('card');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'payment' | 'processing' | 'otp' | 'success' | 'failed'>('payment');
  
  // Card state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardName, setCardName] = useState('');
  
  // UPI state
  const [vpa, setVpa] = useState('');
  
  // OTP state
  const [otp, setOtp] = useState('');
  
  // Reset states when opened
  useEffect(() => {
    if (isOpen) {
      setStep('payment');
      setLoading(false);
      setOtp('');
      setCardNumber('');
      setCardExpiry('');
      setCardCVV('');
      setCardName('');
      setVpa('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = e.target.value
      .replace(/\D/g, '')
      .replace(/(.{4})/g, '$1 ')
      .trim()
      .substring(0, 19);
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = e.target.value
      .replace(/\D/g, '')
      .replace(/(.{2})/g, '$1/')
      .trim()
      .substring(0, 5);
    
    if (formatted.endsWith('/')) {
      setCardExpiry(formatted.slice(0, 2));
    } else {
      setCardExpiry(formatted);
    }
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate API delay for gateway routing
    setTimeout(() => {
      setStep('otp');
    }, 1500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    setTimeout(() => {
      if (otp === '1234' || otp.length >= 4) {
        setStep('success');
        const payId = 'pay_' + Math.random().toString(36).substr(2, 9);
        setTimeout(() => {
          onSuccess(payId);
          onClose();
        }, 1500);
      } else {
        setStep('failed');
      }
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        {/* Razorpay Header */}
        <div className="bg-[#1C2541] p-4 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="bg-[#128C7E] px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Test Mode</span>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-blue-400">Razorpay</span>
              <span className="text-[10px] text-gray-300">Trusted by over 10 Million Businesses</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Brand Summary */}
        <div className="bg-[#F4F6F9] px-6 py-3 flex justify-between items-center border-b border-gray-200 text-sm">
          <div>
            <p className="font-semibold text-gray-800">Amazon E-Commerce Store</p>
            <p className="text-xs text-gray-500">Order Ref: {orderId}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Amount to Pay</p>
            <p className="text-lg font-bold text-[#1C2541]">₹{amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="p-6 min-h-[300px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-12 gap-6"
              >
                {/* Method Selectors */}
                <div className="col-span-4 flex flex-col gap-2 border-r border-gray-200 pr-4">
                  <button
                    onClick={() => setActiveTab('card')}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      activeTab === 'card'
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" /> Card
                  </button>
                  <button
                    onClick={() => setActiveTab('upi')}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      activeTab === 'upi'
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Smartphone className="h-4 w-4" /> UPI / QR
                  </button>
                  <button
                    onClick={() => setActiveTab('netbanking')}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      activeTab === 'netbanking'
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Landmark className="h-4 w-4" /> Netbanking
                  </button>
                  <button
                    onClick={() => setActiveTab('wallet')}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      activeTab === 'wallet'
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Wallet className="h-4 w-4" /> Wallet
                  </button>
                </div>

                {/* Tab Forms */}
                <div className="col-span-8">
                  {activeTab === 'card' && (
                    <form onSubmit={handlePay} className="flex flex-col gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase">Card Number</label>
                        <input
                          type="text"
                          required
                          placeholder="4111 2222 3333 4444"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            required
                            placeholder="12/29"
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">CVV</label>
                          <input
                            type="password"
                            required
                            placeholder="•••"
                            maxLength={3}
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, ''))}
                            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Sadhana Kushwaha"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-3 w-full rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 text-sm transition-colors"
                      >
                        Pay ₹{amount.toFixed(2)}
                      </button>
                    </form>
                  )}

                  {activeTab === 'upi' && (
                    <form onSubmit={handlePay} className="flex flex-col gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase">UPI ID / VPA</label>
                        <input
                          type="text"
                          required
                          placeholder="username@okhdfcbank"
                          value={vpa}
                          onChange={(e) => setVpa(e.target.value)}
                          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">A payment request will be sent to your UPI app.</p>
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 text-sm transition-colors"
                      >
                        Pay ₹{amount.toFixed(2)}
                      </button>
                    </form>
                  )}

                  {activeTab === 'netbanking' && (
                    <div className="flex flex-col gap-3">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Select Your Bank</p>
                      <div className="grid grid-cols-2 gap-2">
                        {['SBI', 'HDFC', 'ICICI', 'Axis', 'KOTAK', 'YES Bank'].map((bank) => (
                          <button
                            key={bank}
                            onClick={() => {
                              setStep('processing');
                              setTimeout(() => setStep('otp'), 1200);
                            }}
                            className="border border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 rounded p-2.5 text-left text-xs font-semibold text-gray-700 transition-colors"
                          >
                            {bank}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'wallet' && (
                    <div className="flex flex-col gap-2">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Select Wallet</p>
                      {['PhonePe', 'Paytm', 'Amazon Pay', 'MobiKwik'].map((wallet) => (
                        <button
                          key={wallet}
                          onClick={() => {
                            setStep('processing');
                            setTimeout(() => setStep('otp'), 1200);
                          }}
                          className="border border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 rounded flex justify-between items-center px-4 py-2 text-left text-xs font-semibold text-gray-700 transition-colors"
                        >
                          <span>{wallet}</span>
                          <span className="text-blue-600 text-[10px]">Link Wallet</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-8"
              >
                <RefreshCw className="h-10 w-10 text-blue-600 animate-spin mb-4" />
                <p className="font-semibold text-gray-800">Processing Your Payment...</p>
                <p className="text-xs text-gray-500 mt-1">Please do not press back or refresh the page.</p>
              </motion.div>
            )}

            {step === 'otp' && (
              <motion.div
                key="otp"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center"
              >
                <ShieldCheck className="h-12 w-12 text-[#128C7E] mb-2" />
                <h3 className="font-bold text-gray-800 text-base">3D Secure Verification</h3>
                <p className="text-center text-xs text-gray-500 mt-1 max-w-sm">
                  We sent a 4-digit verification code to your registered mobile ending in <strong>{userPhone.slice(-4) || "3210"}</strong>.
                </p>
                <form onSubmit={handleVerifyOtp} className="mt-6 w-full max-w-xs flex flex-col gap-3">
                  <div>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      placeholder="Enter 4-Digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center tracking-widest text-lg font-bold rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                    />
                    <p className="text-[10px] text-center text-gray-400 mt-1.5">
                      Hint: Enter <strong>1234</strong> to simulate approval.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded bg-[#128C7E] hover:bg-[#0f7569] text-white font-semibold py-2 text-sm transition-colors"
                  >
                    Submit OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('payment');
                    }}
                    className="text-xs text-blue-600 hover:underline text-center font-semibold mt-2"
                  >
                    Cancel & Try Again
                  </button>
                </form>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 text-center"
              >
                <CheckCircle className="h-14 w-14 text-green-500 mb-3" />
                <h3 className="font-bold text-gray-800 text-lg">Payment Successful!</h3>
                <p className="text-sm text-gray-500 mt-1">Thank you for your purchase.</p>
                <p className="text-xs text-gray-400 mt-1">Generating order invoice...</p>
              </motion.div>
            )}

            {step === 'failed' && (
              <motion.div
                key="failed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 text-center"
              >
                <AlertTriangle className="h-14 w-14 text-red-500 mb-3" />
                <h3 className="font-bold text-gray-800 text-lg">Transaction Failed</h3>
                <p className="text-sm text-gray-500 mt-1">The authorization code was incorrect.</p>
                <button
                  onClick={() => setStep('payment')}
                  className="mt-6 px-6 py-2 rounded bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition-colors"
                >
                  Retry Payment
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Razorpay footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400 font-medium">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> PCI-DSS Compliant 256-bit SSL
          </span>
          <span>Powered by Razorpay</span>
        </div>
      </motion.div>
    </div>
  );
}
