import { Upload, Loader2 } from 'lucide-react';

const ResumeUploader = ({ file, handleFileChange, handleUpload, isUploading }) => {
    return (
        <div className="max-w-lg mx-auto pt-16 md:pt-24">
            <div className="text-center mb-10">
                <h1 className="text-2xl font-semibold tracking-tight text-knotic-text mb-2">Add your resume</h1>
                <p className="text-sm text-knotic-muted leading-relaxed max-w-sm mx-auto">
                    Upload your PDF resume to unlock AI insights, automated matching, and gap analysis.
                </p>
            </div>

            <div className="border border-dashed border-knotic-border rounded-xl p-10 hover:border-knotic-accent/50 transition-colors bg-knotic-card relative text-center">
                <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="pointer-events-none">
                    <div className="w-10 h-10 rounded-lg bg-knotic-subtle flex items-center justify-center mx-auto mb-4">
                        <Upload className="w-4.5 h-4.5 text-knotic-muted" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm font-medium text-knotic-text">
                        {file ? file.name : 'Click to select a PDF'}
                    </p>
                    <p className="text-xs text-knotic-muted mt-1">Max 2MB. Text-based PDF only.</p>
                </div>
            </div>

            {file && (
                <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="btn-primary w-full mt-6 !h-11"
                >
                    {isUploading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing…
                        </>
                    ) : (
                        'Process resume'
                    )}
                </button>
            )}
        </div>
    );
};

export default ResumeUploader;
