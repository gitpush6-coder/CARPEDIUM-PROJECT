import { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  CreditCard,
  Building2,
  Wallet,
  QrCode,
  Check,
  Lock,
  AlertCircle,
} from 'lucide-react';
import Button from '../../../components/ui/Button.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';

const PAYMENT_TABS = [
  { id: 'upi', label: 'UPI', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm & UPI ID' },
  { id: 'credit_card', label: 'Credit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay' },
  { id: 'debit_card', label: 'Debit Card', icon: CreditCard, desc: 'All major bank debit cards' },
  { id: 'netbanking', label: 'Net Banking', icon: Building2, desc: 'All major Indian banks' },
  { id: 'wallets', label: 'Wallets', icon: Wallet, desc: 'PhonePe, Amazon Pay, Paytm' },
];

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'];
const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'];
const WALLETS = ['PhonePe Wallet', 'Amazon Pay', 'Paytm Wallet', 'Mobikwik'];

export default function RazorpayPaymentModal({
  isOpen,
  onClose,
  initialMethod = 'upi',
  total = 0,
  itemCount = 0,
  customerEmail = '',
  razorpayConfigured = false,
  submitting = false,
  error = '',
  onPayWithRazorpay,
  onPlaceCodOrder,
}) {
  const [selectedTab, setSelectedTab] = useState(initialMethod);
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('PhonePe Wallet');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setSelectedTab(initialMethod || 'upi');
    setValidationError('');

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialMethod, submitting, onClose]);

  if (!isOpen) return null;

  const activeTabInfo = PAYMENT_TABS.find((t) => t.id === selectedTab) || PAYMENT_TABS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (selectedTab === 'upi') {
      const trimmed = upiId.trim();
      if (trimmed && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
        setValidationError('Enter a valid UPI ID (e.g., yourname@okicici) or choose a UPI app.');
        return;
      }
    } else if (selectedTab === 'credit_card' || selectedTab === 'debit_card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12) {
        setValidationError('Enter at least 12 digits for the card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setValidationError('Enter expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setValidationError('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      if (!cardName.trim()) {
        setValidationError('Enter cardholder name.');
        return;
      }
    }

    if (razorpayConfigured && onPayWithRazorpay) {
      onPayWithRazorpay();
    } else {
      setValidationError(
        'Live Razorpay keys are not configured in server/.env yet. Use "Place Order with Cash on Delivery (COD)" below to save a real order to MongoDB.'
      );
    }
  };

  return (
    <div
      className="animate-cd-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="razorpay-payment-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="animate-cd-fade-up max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-neutral-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 bg-black px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            CARPE DIEM · RAZORPAY PAYMENT OPTIONS
          </span>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close payment modal"
            className="p-1 text-neutral-300 transition-colors hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50 px-4 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
              SECURE CHECKOUT
            </p>
            <h2 id="razorpay-payment-modal-title" className="mt-0.5 text-base font-semibold text-black sm:text-lg">
              Select Payment Method
            </h2>
            {customerEmail && <p className="text-xs text-neutral-500">{customerEmail}</p>}
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">
              Order Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </p>
            <p className="text-xl font-bold tracking-tight text-black">{formatCurrency(total)}</p>
          </div>
        </div>

        {!razorpayConfigured && (
          <div className="flex items-start gap-2.5 border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:px-6">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Razorpay API Keys Pending in <code className="font-mono">server/.env</code>
              </p>
              <p className="mt-0.5 text-amber-800">
                Real UPI/Card payment capture activates automatically once <code className="font-mono">RAZORPAY_KEY_ID</code> and <code className="font-mono">RAZORPAY_KEY_SECRET</code> are configured. You can place a real Cash on Delivery (COD) order saved in MongoDB right now.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12">
          <div className="border-b border-neutral-200 bg-neutral-50/70 p-3 md:col-span-4 md:border-b-0 md:border-r md:p-4">
            <p className="mb-2.5 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Payment Methods
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-1">
              {PAYMENT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = selectedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedTab(tab.id);
                      setValidationError('');
                    }}
                    className={`flex items-center gap-2.5 border px-3 py-2.5 text-left text-xs transition-all ${
                      active
                        ? 'border-black bg-black font-semibold text-white shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-black hover:text-black'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between p-4 sm:p-6 md:col-span-8">
            <div>
              <div className="border-b border-neutral-200 pb-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-black">
                  {activeTabInfo.label}
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">{activeTabInfo.desc}</p>
              </div>

              {(validationError || error) && (
                <div className="mt-3 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error || validationError}
                </div>
              )}

              {selectedTab === 'upi' && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                      UPI Apps
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setSelectedUpiApp(app)}
                          className={`border px-2.5 py-2 text-center text-xs font-medium transition-all ${
                            selectedUpiApp === app
                              ? 'border-black bg-neutral-900 text-white'
                              : 'border-neutral-300 bg-white text-black hover:border-black'
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rzp-upi-id"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700"
                    >
                      UPI ID / VPA
                    </label>
                    <input
                      id="rzp-upi-id"
                      type="text"
                      placeholder="yourname@okicici"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full border border-neutral-300 px-3 py-2.5 text-sm text-black outline-none focus:border-black"
                    />
                  </div>

                  <div className="flex items-center gap-4 border border-dashed border-neutral-300 bg-neutral-50 p-3.5">
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-black bg-white text-black">
                      <QrCode className="h-8 w-8" />
                      <span className="mt-0.5 text-[8px] font-bold uppercase tracking-widest">
                        {razorpayConfigured ? 'UPI QR' : 'KEYS REQ'}
                      </span>
                    </div>
                    <div className="text-xs">
                      <p className="font-semibold uppercase tracking-wider text-black">
                        {selectedUpiApp} · {formatCurrency(total)}
                      </p>
                      <p className="mt-0.5 text-neutral-600">
                        {razorpayConfigured
                          ? 'Click Pay with Razorpay to generate a live Razorpay UPI QR / intent.'
                          : 'Configure Razorpay keys on server to enable live UPI QR generation.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {(selectedTab === 'credit_card' || selectedTab === 'debit_card') && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                      {selectedTab === 'credit_card' ? 'Credit' : 'Debit'} Card Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        placeholder="12/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                        CVV
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="123"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      placeholder="Name on card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full border border-neutral-300 px-3 py-2 text-sm text-black outline-none focus:border-black"
                    />
                  </div>
                </div>
              )}

              {selectedTab === 'netbanking' && (
                <div className="mt-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                    Select Bank
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {BANKS.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                          selectedBank === bank
                            ? 'border-black bg-black text-white'
                            : 'border-neutral-300 bg-white text-black hover:border-black'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedTab === 'wallets' && (
                <div className="mt-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                    Select Wallet
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {WALLETS.map((wallet) => (
                      <button
                        key={wallet}
                        type="button"
                        onClick={() => setSelectedWallet(wallet)}
                        className={`border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                          selectedWallet === wallet
                            ? 'border-black bg-black text-white'
                            : 'border-neutral-300 bg-white text-black hover:border-black'
                        }`}
                      >
                        {wallet}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-2.5 border-t border-neutral-200 pt-4">
              {razorpayConfigured ? (
                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  <Lock className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Initiating Razorpay...' : `Pay ${formatCurrency(total)} via Razorpay`}</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                  onClick={() => onPlaceCodOrder && onPlaceCodOrder()}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {submitting
                      ? 'Saving Order...'
                      : `Place Real Order (COD · ${formatCurrency(total)})`}
                  </span>
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="md"
                className="w-full"
                disabled={submitting}
                onClick={onClose}
              >
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
