import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../services/api';

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();
    const [state, setState] = useState(token ? 'verifying' : 'invalid'); // verifying | success | error | invalid
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!token) return;

        const verify = async () => {
            try {
                const { data } = await api.post('/auth/verify-email', { token });
                setState('success');

                // Update the locally cached user so the banner disappears
                const cached = localStorage.getItem('knotic_user');
                if (cached) {
                    const user = JSON.parse(cached);
                    user.isVerified = true;
                    localStorage.setItem('knotic_user', JSON.stringify(user));
                }
                setMessage(data.message || '');
            } catch (err) {
                setState('error');
                setMessage(err.response?.data?.message || 'Verification failed.');
            }
        };

        verify();
    }, [token]);

    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center px-4">
            <div className="w-full max-w-sm text-center">
                <Link to="/" className="flex items-center justify-center gap-2.5 mb-10">
                    <span className="w-7 h-7 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-sm font-bold">K</span>
                    <span className="text-lg font-semibold tracking-tight text-knotic-text">Knotic Sense</span>
                </Link>

                {state === 'verifying' && (
                    <div className="py-6">
                        <Loader2 className="w-7 h-7 text-knotic-muted animate-spin mx-auto mb-5" />
                        <p className="text-sm text-knotic-muted">Verifying your email…</p>
                    </div>
                )}

                {state === 'success' && (
                    <>
                        <CheckCircle2 className="w-9 h-9 text-knotic-success mx-auto mb-5" strokeWidth={1.5} />
                        <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">Email verified</h1>
                        <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                            {message || 'Your email address is confirmed. Everything is ready to go.'}
                        </p>
                        <button onClick={() => navigate('/dashboard')} className="btn-primary w-full">
                            Go to dashboard
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </>
                )}

                {(state === 'error' || state === 'invalid') && (
                    <>
                        <AlertCircle className="w-9 h-9 text-knotic-error mx-auto mb-5" strokeWidth={1.5} />
                        <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">
                            {state === 'invalid' ? 'Missing verification token' : 'Verification failed'}
                        </h1>
                        <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                            {state === 'invalid'
                                ? 'This link is malformed. Please request a new verification email.'
                                : message}
                        </p>
                        <Link to="/dashboard" className="btn-secondary w-full">
                            Back to dashboard
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;
