import { useState } from 'react';
import Button from '../ui/Button.jsx';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <div className="w-full max-w-md">
      {submitted ? (
        <div className="border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm text-black">
          Thank you for subscribing. Studio drops &amp; print updates will be connected once backend notifications are active.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-400 outline-none focus:border-black"
          />
          <Button type="submit" size="lg" className="shrink-0">
            Subscribe
          </Button>
        </form>
      )}
    </div>
  );
}
