import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center p-4">
            <div className="w-full max-w-lg text-center">
                <p className="eyebrow mb-4">404</p>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-knotic-text mb-4">
                    Page not found
                </h1>
                <p className="text-knotic-muted mb-10 max-w-md mx-auto leading-relaxed">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link to="/dashboard" className="btn-primary w-full sm:w-auto">
                        Go to dashboard
                    </Link>
                    <button onClick={() => window.history.back()} className="btn-secondary w-full sm:w-auto">
                        <ArrowLeft className="w-4 h-4" />
                        Go back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
