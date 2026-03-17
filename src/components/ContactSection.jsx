'use client';

import React, { useState } from 'react';

/**
 * Contact Section
 * Shows contact form (mailto-based) + social links.
 * No backend needed - uses mailto: link for the form.
 */
export default function ContactSection({ profile }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Message from ${form.name} via Portfolio`);
    const body = encodeURIComponent(`From: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    // Use profile.email if available, fallback to placeholder
    const emailTo = profile?.email || 'your@email.com';
    window.open(`mailto:${emailTo}?subject=${subject}&body=${body}`, '_blank');
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  const socials = [
    { label: 'GitHub', icon: '⌥', href: profile?.github_url || '#', mono: true },
    { label: 'LinkedIn', icon: '◈', href: profile?.linkedin_url || '#', mono: true },
    { label: 'Twitter / X', icon: '✕', href: profile?.twitter_url || '#', mono: true },
    { label: 'Email', icon: '@', href: `mailto:${profile?.email || 'your@email.com'}`, mono: true },
  ].filter(s => s.href !== '#');

  return (
    <div className="contact-wrapper">
      {/* Left: form */}
      <div className="contact-form-col">
        <div className="contact-form-header">
          <span className="contact-label">{'>'} initialize_contact()</span>
        </div>

        {sent ? (
          <div className="contact-success">
            <span className="contact-success-icon">✓</span>
            <span>Email client opened. Message ready to send.</span>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-field">
              <label className="contact-field-label">const name =</label>
              <input
                type="text"
                className="contact-input"
                placeholder='"Your Name"'
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="contact-field">
              <label className="contact-field-label">const email =</label>
              <input
                type="email"
                className="contact-input"
                placeholder='"your@email.com"'
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div className="contact-field">
              <label className="contact-field-label">const message =</label>
              <textarea
                className="contact-input contact-textarea"
                placeholder='"Hello, I would like to..."'
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                rows={5}
                required
              />
            </div>
            <button type="submit" className="contact-submit">
              <span>send_message()</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </form>
        )}
      </div>

      {/* Right: status + socials */}
      <div className="contact-info-col">
        {/* Available status */}
        <div className="contact-status-card">
          <div className="status-indicator">
            <span className="status-dot-active" />
            <span className="status-text">Available for Work</span>
          </div>
          <p className="status-desc">
            Open to full-time roles, freelance projects, and technical collaborations.
          </p>
        </div>

        {/* Social links */}
        <div className="contact-socials">
          <span className="contact-label">// Connect</span>
          <div className="contact-social-list">
            {socials.length > 0 ? socials.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="contact-social-link">
                <span className="social-icon">{s.icon}</span>
                <span>{s.label}</span>
                <svg className="social-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
                </svg>
              </a>
            )) : (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--muted)' }}>
                // Add github_url, linkedin_url, twitter_url, email to your profile in the database.
              </p>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .contact-wrapper {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 1.5rem;
          align-items: start;
        }

        /* Form column */
        .contact-form-col {
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          backdrop-filter: blur(12px);
        }

        .contact-form-header {
          padding: 0.85rem 1.25rem;
          background: rgba(13, 17, 23, 0.6);
          border-bottom: 1px solid var(--border);
        }

        .contact-label {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--green);
          letter-spacing: 0.5px;
        }

        .contact-form {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }

        .contact-field { display: flex; flex-direction: column; gap: 0.4rem; }

        .contact-field-label {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          color: var(--purple);
        }

        .contact-input {
          background: rgba(22, 27, 34, 0.8);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0.65rem 0.9rem;
          font-size: 0.85rem;
          font-family: var(--font-mono);
          color: var(--text);
          outline: none;
          transition: border-color 0.2s;
          width: 100%;
          resize: none;
        }

        .contact-input::placeholder { color: var(--muted); opacity: 0.6; }
        .contact-input:focus { border-color: var(--accent); }

        .contact-textarea { min-height: 120px; }

        .contact-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: var(--accent);
          color: #0d1117;
          border: none;
          border-radius: 8px;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          letter-spacing: 0.5px;
        }

        .contact-submit:hover {
          background: #79c0ff;
          transform: translateY(-1px);
          box-shadow: 0 4px 20px rgba(88, 166, 255, 0.3);
        }

        .contact-success {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.5rem;
          color: var(--green);
          font-family: var(--font-mono);
          font-size: 0.85rem;
          animation: fade-in 0.3s ease;
        }

        .contact-success-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(63, 185, 80, 0.15);
          border: 1px solid var(--green);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Info column */
        .contact-info-col {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .contact-status-card {
          background: rgba(63, 185, 80, 0.05);
          border: 1px solid rgba(63, 185, 80, 0.25);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .status-dot-active {
          width: 8px;
          height: 8px;
          background: var(--green);
          border-radius: 50%;
          animation: pulse-green 2s infinite;
          box-shadow: 0 0 0 0 rgba(63, 185, 80, 0.7);
        }

        @keyframes pulse-green {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(63, 185, 80, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(63, 185, 80, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(63, 185, 80, 0); }
        }

        .status-text {
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--green);
        }

        .status-desc {
          font-size: 0.8rem;
          color: var(--muted);
          line-height: 1.6;
          margin: 0;
          max-width: none;
        }

        .contact-socials {
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          backdrop-filter: blur(12px);
        }

        .contact-social-list { display: flex; flex-direction: column; gap: 0.4rem; }

        .contact-social-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.55rem 0.75rem;
          border: 1px solid transparent;
          border-radius: 8px;
          text-decoration: none;
          color: var(--text);
          font-size: 0.85rem;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .contact-social-link:hover {
          border-color: var(--border);
          background: rgba(88, 166, 255, 0.05);
          color: var(--accent);
        }

        .social-icon {
          width: 24px;
          text-align: center;
          font-family: var(--font-mono);
          font-size: 1rem;
          color: var(--accent);
        }

        .social-arrow {
          margin-left: auto;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .contact-social-link:hover .social-arrow { opacity: 1; }

        @media (max-width: 768px) {
          .contact-wrapper { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
