import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { buildWhatsAppLink } from '../utils/format.js';

export default function Contact() {
  const { settings, submitMessage } = useStore();
  const { showToast } = useCart();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    try {
      await submitMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: 'Contact Page Inquiry',
        source: 'contact_form',
        message: message.trim()
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast('Message sent! Our Kooki Tower team will reply shortly.');
    } catch (err) {
      showToast(err.message || 'Could not send message.', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
          Get In Touch
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950">
          Contact & Showroom
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Visit us at Kooki Tower (opposite CPS), Level 4, Shop 417 in Kampala, or send us a message below.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 mb-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border border-slate-200 bg-white space-y-4 shadow-sm"
        >
          <h2 className="text-lg font-extrabold text-slate-950">Send a Message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about availability, sizes, orders, or showroom directions..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition disabled:opacity-60"
          >
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        {/* Details Cards */}
        <div className="lg:col-span-5 space-y-4">
          {[
            { icon: MapPin, title: 'Showroom Address', value: settings.contact.address },
            { icon: Phone, title: 'Phone / WhatsApp', value: settings.contact.phone },
            { icon: Mail, title: 'Email', value: settings.contact.email },
            { icon: Clock, title: 'Opening Hours', value: settings.contact.hours }
          ].map(({ icon: Icon, title, value }) => (
            <div key={title} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-sky-400 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{value}</p>
              </div>
            </div>
          ))}

          <a
            href={buildWhatsAppLink(settings.contact.whatsapp, 'Hello Yebaz! I have a quick question.')}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-5 h-5" />
            Chat Directly on WhatsApp
          </a>
        </div>
      </div>

      {/* Embedded Google Map */}
      <div className="rounded-3xl overflow-hidden border border-slate-200 h-[380px] bg-slate-200">
        <iframe
          title="Kooki Tower opposite CPS Kampala Uganda"
          src="https://maps.google.com/maps?q=Kooki+Tower+opposite+CPS+Kampala+Uganda&t=&z=16&ie=UTF8&iwloc=&output=embed"
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
