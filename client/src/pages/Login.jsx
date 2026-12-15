import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            const message = err.response?.data?.message || 'Login failed. Please try again.';
            setError(message);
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

                <div className="mb-8 text-center">
                    <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-1">Welcome back</h1>
                    <p className="text-sm text-knotic-muted">Sign in to continue to your workspace</p>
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

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="password" className="label !mb-0">Password</label>
                            <Link
                                to="/forgot-password"
                                className="text-xs text-knotic-muted hover:text-knotic-accent transition-colors"
                                tabIndex={-1}
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="current-password"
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
                                Signing in...
                            </>
                        ) : (
                            'Sign in'
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-knotic-border" />
                    <span className="text-xs uppercase tracking-wider text-knotic-muted">or</span>
                    <div className="h-px flex-1 bg-knotic-border" />
                </div>

                <GoogleSignInButton
                    text="signin_with"
                    onSuccess={() => navigate('/dashboard')}
                    onError={(msg) => setError(msg)}
                />

                <p className="mt-8 text-center text-sm text-knotic-muted">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-knotic-text font-medium hover:text-knotic-accent transition-colors">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
