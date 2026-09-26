import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MailCheck, ArrowLeft } from 'lucide-react';
import api from '../services/api';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isSent, setIsSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await api.post('/auth/forgot-password', { email });
            setIsSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center px-4">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <Link to="/" className="flex items-center justify-center gap-2.5 mb-10">
                    <span className="w-7 h-7 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-sm font-bold">K</span>
                    <span className="text-lg font-semibold tracking-tight text-knotic-text">Knotic Sense</span>
                </Link>

                {isSent ? (
                    <div className="text-center">
                        <MailCheck className="w-8 h-8 text-knotic-success mx-auto mb-5" strokeWidth={1.5} />
                        <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">Check your inbox</h1>
                        <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                            If an account exists for <span className="text-knotic-text font-medium">{email}</span>,
                            we've sent a link to reset your password. It expires in 15 minutes.
                        </p>
                        <Link to="/login" className="btn-secondary w-full">
                            Back to sign in
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="mb-8 text-center">
                            <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-1">Forgot your password?</h1>
                            <p className="text-sm text-knotic-muted leading-relaxed">
                                Enter the email you signed up with and we'll send you a reset link.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="email" className="label">Email</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    autoComplete="email"
                                    className="field"
                                />
                            </div>

                            {error && (
                                <p className="text-[13px] text-knotic-error" role="alert">{error}</p>
                            )}

                            <button type="submit" disabled={isLoading} className="btn-primary w-full !h-11">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Sending…
                                    </>
                                ) : (
                                    'Send reset link'
                                )}
                            </button>
                        </form>

                        <Link
                            to="/login"
                            className="mt-6 flex items-center justify-center gap-1.5 text-sm text-knotic-muted hover:text-knotic-text transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Back to sign in
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
