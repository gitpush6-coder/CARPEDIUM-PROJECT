import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Clock } from 'lucide-react';
import Input from '../../../components/ui/Input.jsx';
import Button from '../../../components/ui/Button.jsx';
import apiClient from '../../../services/apiClient.js';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const productParam = searchParams.get('product') || '';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState(
    productParam ? `Requesting studio quote / details for: ${productParam}` : ''
  );

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject);
    if (productParam) {
      setMessage(`Requesting studio quote / details for: ${productParam}`);
    }
  }, [initialSubject, productParam]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await apiClient.post('/contact', { name, email, phone, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit enquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
          STUDIO INQUIRIES
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Contact Carpe Diem
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Questions about custom PDF print specifications, team orders, or personalized editions? Reach out to our studio team.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-neutral-200 p-6">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-black" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                  Print &amp; Order Support
                </h2>
                <p className="mt-1 text-sm text-neutral-600">studio@carpediem.example</p>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-black" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                  Atelier Location
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Carpe Diem Custom Print Studio, India
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-black" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-black">
                  Studio Hours
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Monday – Saturday · 10:00 AM to 7:00 PM IST
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-neutral-200 bg-white p-6 sm:p-8">
            {submitted ? (
              <div className="border border-neutral-300 bg-neutral-50 p-6 text-sm text-black">
                Thank you for your enquiry. Your message has been saved and our studio team will review it in the admin portal.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    id="contact-name"
                    label="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                  <Input
                    id="contact-email"
                    label="Email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <Input
                  id="contact-phone"
                  label="Phone (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
                <Input
                  id="contact-subject"
                  label="Subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Custom bulk inquiry / PDF print question"
                />
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-neutral-800"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your custom printing requirements..."
                    className="w-full border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 outline-none focus:border-black"
                  />
                </div>
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Send Message'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
