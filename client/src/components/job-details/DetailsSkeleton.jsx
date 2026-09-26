const DetailsSkeleton = () => (
    <div className="animate-pulse max-w-[1200px] mx-auto">
        <div className="h-3 w-24 bg-knotic-subtle rounded mb-6" />
        <div className="h-7 w-1/3 bg-knotic-subtle rounded mb-2" />
        <div className="h-4 w-48 bg-knotic-subtle rounded mb-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8">
                <div className="flex gap-6 border-b border-knotic-border pb-3 mb-8">
                    <div className="h-4 w-36 bg-knotic-subtle rounded" />
                    <div className="h-4 w-28 bg-knotic-subtle rounded" />
                </div>
                <div className="h-40 border-y border-knotic-border mb-10" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-3 bg-knotic-subtle rounded" style={{ width: `${90 - i * 12}%` }} />
                        ))}
                    </div>
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-3 bg-knotic-subtle rounded" style={{ width: `${85 - i * 10}%` }} />
                        ))}
                    </div>
                </div>
            </div>
            <div className="lg:col-span-4 space-y-10">
                <div className="space-y-3">
                    <div className="h-3 w-20 bg-knotic-subtle rounded mb-5" />
                    <div className="h-10 bg-knotic-subtle rounded-lg" />
                    <div className="h-20 bg-knotic-subtle rounded-lg" />
                </div>
                <div className="space-y-4">
                    <div className="h-3 w-24 bg-knotic-subtle rounded mb-5" />
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="space-y-1.5">
                            <div className="h-3.5 w-24 bg-knotic-subtle rounded" />
                            <div className="h-2.5 w-16 bg-knotic-subtle rounded" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

export default DetailsSkeleton;
