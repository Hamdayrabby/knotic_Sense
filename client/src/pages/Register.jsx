import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { Loader2, AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);

        try {
            await register(name, email, password);
            navigate('/dashboard');
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const getPasswordStrength = () => {
        if (password.length === 0) return null;
        if (password.length < 6) return { label: 'Too short', color: 'text-knotic-error' };
        if (password.length < 8) return { label: 'Fair', color: 'text-knotic-warning' };
        if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
            return { label: 'Strong', color: 'text-knotic-success' };
        }
        return { label: 'Good', color: 'text-knotic-text' };
    };

    const passwordStrength = getPasswordStrength();

    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <Link to="/" className="flex items-center justify-center gap-2.5 mb-10">
                    <span className="w-7 h-7 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-sm font-bold">K</span>
                    <span className="text-lg font-semibold tracking-tight text-knotic-text">Knotic Sense</span>
                </Link>

                <div className="mb-8 text-center">
                    <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-1">Create your account</h1>
                    <p className="text-sm text-knotic-muted">Start tracking your job applications</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="label">Full name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            required
                            autoComplete="name"
                            className="field"
                        />
                    </div>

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

                    <div>
                        <label htmlFor="password" className="label">Password</label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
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
                        {passwordStrength && (
                            <p className={`mt-1.5 text-xs ${passwordStrength.color}`}>
                                Password strength: {passwordStrength.label}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="confirmPassword" className="label">Confirm password</label>
                        <div className="relative">
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="new-password"
                                className="field !pr-11"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-knotic-muted hover:text-knotic-text transition-colors"
                                tabIndex={-1}
                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                            >
                                {confirmPassword && password === confirmPassword ? (
                                    <CheckCircle className="w-4 h-4 text-knotic-success" />
                                ) : showConfirmPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-start gap-2.5 p-3 rounded-lg border border-knotic-error/25 bg-knotic-error/[0.06] text-knotic-error text-[13px]" role="alert">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button type="submit" disabled={isLoading} className="btn-primary w-full !h-11">
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Creating account...
                            </>
                        ) : (
                            'Create account'
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-knotic-border" />
                    <span className="text-xs uppercase tracking-wider text-knotic-muted">or</span>
                    <div className="h-px flex-1 bg-knotic-border" />
                </div>

                <GoogleSignInButton
                    text="signup_with"
                    onSuccess={() => navigate('/dashboard')}
                    onError={(msg) => setError(msg)}
                />

                <p className="mt-8 text-center text-sm text-knotic-muted">
                    Already have an account?{' '}
                    <Link to="/login" className="text-knotic-text font-medium hover:text-knotic-accent transition-colors">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
