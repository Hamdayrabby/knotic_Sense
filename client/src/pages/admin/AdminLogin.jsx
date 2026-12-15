import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Eye, EyeOff, Loader2, Shield } from 'lucide-react';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { user, login, logout } = useAuth();
    const navigate = useNavigate();

    if (user?.role === 'admin') {
        return <Navigate to="/admin/overview" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const res = await login(email, password);
            const signedInUser = res?.data?.user;
            if (signedInUser?.role !== 'admin') {
                await logout();
                setError('Access denied. This portal is restricted to administrators.');
                return;
            }
            navigate('/admin/overview');
        } catch (err) {
            setError(err.response?.data?.message || 'Admin sign-in failed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center px-4">
            <div className="w-full max-w-sm">
                <div className="flex items-center justify-center gap-2.5 mb-10">
                    <span className="w-7 h-7 rounded-md bg-knotic-accent text-white flex items-center justify-center">
                        <Shield className="w-4 h-4" strokeWidth={2} />
                    </span>
                    <span className="text-lg font-semibold tracking-tight text-knotic-text">Knotic Admin</span>
                </div>

                <div className="mb-8 text-center">
                    <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-1">Admin console</h1>
                    <p className="text-sm text-knotic-muted">Sign in with an administrator account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="admin-email" className="label">Email</label>
                        <input
                            id="admin-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            required
                            autoComplete="email"
                            className="field"
                        />
                    </div>

                    <div>
                        <label htmlFor="admin-password" className="label">Password</label>
                        <div className="relative">
                            <input
                                id="admin-password"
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
                            'Sign in to Admin'
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-knotic-muted">
                    Looking for the user workspace?{' '}
                    <Link to="/login" className="text-knotic-text font-medium hover:text-knotic-accent transition-colors">
                        User sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default AdminLogin;
