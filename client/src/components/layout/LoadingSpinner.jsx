const LoadingSpinner = () => {
    return (
        <div className="min-h-screen bg-knotic-bg flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <div className="w-6 h-6 rounded-full border-2 border-knotic-border border-t-knotic-muted animate-spin" />
                <p className="text-knotic-muted text-sm">Loading…</p>
            </div>
        </div>
    );
};

export default LoadingSpinner;
