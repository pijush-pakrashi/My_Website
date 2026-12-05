import React, { useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Get your FREE access key (30 sec):
//  1. Go to  https://web3forms.com/
//  2. Type   pijushpakrashi73@gmail.com  and click "Create Access Key"
//  3. Copy the key from the email they send you
//  4. Paste it below ↓
// ─────────────────────────────────────────────────────────────────────────────
const WEB3FORMS_KEY = '5e8594f1-2eeb-4714-8358-bd7099fa439e';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus]     = useState('');
  const [statusType, setStatusType] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!WEB3FORMS_KEY || WEB3FORMS_KEY === 'YOUR_ACCESS_KEY_HERE') {
      setStatus('⚠️ Contact form key not configured yet. Please email directly at pijushpakrashi73@gmail.com.');
      setStatusType('error');
      setTimeout(() => { setStatus(''); setStatusType(''); }, 6000);
      return;
    }

    setStatus('Sending your message...');
    setStatusType('loading');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          from_name: 'Pijush Portfolio',
          subject: `Portfolio Contact from ${formData.name}`,
          name:    formData.name,
          email:   formData.email,
          replyto: formData.email,
          message: formData.message,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setStatus("✅ Message sent! I'll get back to you soon.");
        setStatusType('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        throw new Error(data.message || 'Failed');
      }
    } catch (err) {
      setStatus('❌ Could not send — please try again later.');
      setStatusType('error');
    }

    setTimeout(() => { setStatus(''); setStatusType(''); }, 6000);
  };

  const statusColors = {
    loading: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    success: 'bg-primary/20 text-primary border-primary',
    error:   'bg-red-500/20 text-red-400 border-red-500',
  };

  return (
    <section id="contact" className="py-16 px-6 lg:px-16">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        <h2 className="text-3xl font-mono font-bold text-white mb-2 tracking-wide">
          Let's <span className="text-primary">Talk</span>
        </h2>
        <p className="text-gray-500 font-mono text-sm mb-10">
          Fill in the form and I'll get back to you as soon as possible.
        </p>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg service-card p-8 flex flex-col gap-6 relative"
        >
          {status && (
            <div className={`w-full p-3 border text-center rounded-lg font-mono text-sm ${statusColors[statusType] || ''}`}>
              {status}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-gray-400 font-mono text-sm">Your Name</label>
            <input
              required type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              className="bg-[#0a0a0a] border border-[#262626] text-white p-3 rounded-lg focus:outline-none focus:border-primary font-sans transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-400 font-mono text-sm">Your Email</label>
            <input
              required type="email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
              className="bg-[#0a0a0a] border border-[#262626] text-white p-3 rounded-lg focus:outline-none focus:border-primary font-sans transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-400 font-mono text-sm">Message</label>
            <textarea
              required rows="4"
              value={formData.message}
              onChange={e => setFormData({ ...formData, message: e.target.value })}
              placeholder="Tell me about your project..."
              className="bg-[#0a0a0a] border border-[#262626] text-white p-3 rounded-lg focus:outline-none focus:border-primary font-sans resize-none transition-colors"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={statusType === 'loading'}
            className="w-full py-3 bg-primary text-black font-bold font-mono rounded-lg hover:scale-[1.02] transition-transform duration-300 mt-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
          >
            {statusType === 'loading' ? 'Sending...' : 'Send Message →'}
          </button>

          <p className="text-center text-xs text-gray-500 font-mono">
            Or email directly:{' '}
            <a
              href="mailto:pijushpakrashi73@gmail.com"
              className="text-primary hover:underline"
            >
              pijushpakrashi73@gmail.com
            </a>
          </p>
        </form>
      </div>
    </section>
  );
}
