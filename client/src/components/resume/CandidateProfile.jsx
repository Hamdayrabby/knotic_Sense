import { Mail, Phone, Link as LinkIcon } from 'lucide-react';

const CandidateProfile = ({ candidate }) => {
    return (
        <section>
            <h3 className="eyebrow mb-4">Profile</h3>

            <div className="flex items-center gap-3.5 mb-5">
                <span className="w-10 h-10 rounded-full bg-knotic-subtle text-knotic-text flex items-center justify-center text-sm font-semibold shrink-0">
                    {candidate?.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
                <div className="min-w-0">
                    <p className="text-[15px] font-medium text-knotic-text truncate">{candidate?.name || 'Unknown candidate'}</p>
                    <p className="text-xs text-knotic-muted">Parsed profile</p>
                </div>
            </div>

            <div className="space-y-2.5 text-[13px]">
                {candidate?.email && (
                    <div className="flex items-center gap-2.5 text-knotic-muted">
                        <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{candidate.email}</span>
                    </div>
                )}
                {candidate?.phone && (
                    <div className="flex items-center gap-2.5 text-knotic-muted">
                        <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{candidate.phone}</span>
                    </div>
                )}
                {candidate?.links?.map((link, i) => (
                    <div key={i} className="flex items-center gap-2.5 overflow-hidden">
                        <LinkIcon className="w-3.5 h-3.5 text-knotic-muted shrink-0" strokeWidth={1.75} />
                        <a href={link} target="_blank" rel="noopener noreferrer" className="text-knotic-accent hover:underline truncate">
                            {link}
                        </a>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default CandidateProfile;
