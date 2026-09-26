import { Component } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);

        // Detect Vite chunk loading / dynamic import failures
        const isChunkError = error && (
            error.message?.includes('Failed to fetch dynamically imported module') ||
            error.message?.includes('Importing a module script failed') ||
            error.message?.includes('Loading chunk') ||
            error.name === 'TypeError' && error.message?.includes('dynamic')
        );

        if (isChunkError) {
            const lastReload = sessionStorage.getItem('last-chunk-reload');
            const now = Date.now();
            // Prevent infinite reload loops by enforcing a 10s cooldown
            if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
                sessionStorage.setItem('last-chunk-reload', String(now));
                window.location.reload();
            }
        }
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.href = '/dashboard';
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-knotic-bg flex items-center justify-center p-4">
                    <div className="w-full max-w-md text-center">
                        <div className="border border-knotic-border rounded-xl p-10 bg-knotic-card">
                            <span className="w-10 h-10 rounded-lg bg-knotic-error/[0.08] flex items-center justify-center mx-auto mb-6">
                                <AlertTriangle className="w-4.5 h-4.5 text-knotic-error" strokeWidth={1.75} />
                            </span>
                            <h1 className="text-xl font-semibold tracking-tight text-knotic-text mb-2">
                                Something went wrong
                            </h1>
                            <p className="text-sm text-knotic-muted leading-relaxed mb-8">
                                An unexpected error occurred. Your data is safe.
                            </p>
                            <button onClick={this.handleReset} className="btn-primary">
                                <RefreshCw className="w-4 h-4" />
                                Go to dashboard
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
