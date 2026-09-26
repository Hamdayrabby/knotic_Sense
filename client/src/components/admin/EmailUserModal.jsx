import { useState } from 'react';
import api from '../../services/api';
import { X, Send, Loader2, CheckCircle2 } from 'lucide-react';

const EmailUserModal = ({ user, onClose }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      setError('Subject and message are both required.');
      return;
    }
    setStatus('sending');
    setError('');
    try {
      await api.post(`/admin/users/${user._id}/email`, { subject, message });
      setStatus('success');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send email.');
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 fade-in">
      <div className="relative w-full max-w-lg bg-knotic-card border border-knotic-border rounded-xl shadow-xl overlay-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-14 border-b border-knotic-border">
          <div className="min-w-0">
            <h2 className="text-knotic-text font-semibold text-[15px]">Email user</h2>
            <p className="text-knotic-muted text-xs truncate">{user.email}</p>
          </div>
          <button
            onClick={onClose}
            className="text-knotic-muted hover:text-knotic-text transition-colors p-1.5 -mr-1.5 rounded-md hover:bg-knotic-subtle"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        {status === 'success' ? (
          <div className="px-6 py-12 text-center">
            <CheckCircle2 size={22} strokeWidth={1.75} className="text-knotic-success mx-auto mb-3" />
            <p className="text-knotic-text font-medium">Email sent</p>
            <p className="text-knotic-muted text-sm mt-1">
              Your message was delivered to {user.email}.
            </p>
            <button onClick={onClose} className="btn-secondary mt-6">
              Close
            </button>
          </div>
        ) : (
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="label">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Important update about your account"
                className="field"
              />
            </div>

            <div>
              <label className="label">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                placeholder="Write your message here…"
                className="field resize-none"
              />
            </div>

            {error && (
              <p className="text-knotic-error text-[13px]">{error}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={status === 'sending'}
                className="btn-primary"
              >
                {status === 'sending' ? (
                  <><Loader2 size={14} className="animate-spin" /> Sending…</>
                ) : (
                  <><Send size={14} /> Send email</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailUserModal;
