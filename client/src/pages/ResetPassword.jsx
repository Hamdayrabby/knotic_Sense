import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    // Missing/invalid token in URL
    if (!token) {
        return (
            <div className="min-h-screen bg-knotic-bg flex items-center justify-center px-4">
                <div className="w-full max-w-sm text-center">
                    <AlertCircle className="w-8 h-8 text-knotic-error mx-auto mb-5" strokeWidth={1.5} />
                    <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">Invalid reset link</h1>
                    <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                        This password reset link is missing or malformed. Please request a new one.
                    </p>
                    <Link to="/forgot-password" className="btn-primary w-full">Request new link</Link>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/auth/reset-password', { token, newPassword });
            setIsSuccess(true);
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

                {isSuccess ? (
                    <div className="text-center">
                        <CheckCircle2 className="w-8 h-8 text-knotic-success mx-auto mb-5" strokeWidth={1.5} />
                        <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">Password reset</h1>
                        <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                            Your password has been updated. You can now sign in with your new password.
                        </p>
                        <button onClick={() => navigate('/login', { replace: true })} className="btn-primary w-full">
                            Sign in
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mb-8 text-center">
                            <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-1">Choose a new password</h1>
                            <p className="text-sm text-knotic-muted">Make it something you don't use elsewhere.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="newPassword" className="label">New password</label>
                                <div className="relative">
                                    <input
                                        id="newPassword"
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="At least 6 characters"
                                        required
                                        minLength={6}
                                        autoComplete="new-password"
                                        className="field !pr-11"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-knotic-muted hover:text-knotic-text transition-colors"
                                        tabIndex={-1}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="label">Confirm password</label>
                                <input
                                    id="confirmPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Repeat your new password"
                                    required
                                    minLength={6}
                                    autoComplete="new-password"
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
                                        Resetting…
                                    </>
                                ) : (
                                    'Reset password'
                                )}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
