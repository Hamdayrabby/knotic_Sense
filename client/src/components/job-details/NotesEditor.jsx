import { useState } from 'react';

const NotesEditor = ({ initialNotes = '', onSave, isSaving }) => {
    const [notes, setNotes] = useState(initialNotes);
    const [hasChanges, setHasChanges] = useState(false);

    const handleChange = (e) => {
        setNotes(e.target.value);
        setHasChanges(true);
    };

    const handleSave = () => {
        onSave(notes);
        setHasChanges(false);
    };

    return (
        <div className="border border-knotic-border rounded-xl overflow-hidden flex flex-col h-full min-h-[420px] bg-knotic-card">
            <div className="flex items-center justify-between px-4 h-11 border-b border-knotic-border shrink-0">
                <h3 className="text-[13px] font-medium text-knotic-text">Interview prep & notes</h3>
                <button
                    onClick={handleSave}
                    disabled={!hasChanges || isSaving}
                    className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${hasChanges
                        ? 'bg-knotic-text text-knotic-bg hover:opacity-85'
                        : 'text-knotic-muted cursor-default'
                        }`}
                >
                    {isSaving ? 'Saving…' : hasChanges ? 'Save notes' : 'Saved'}
                </button>
            </div>
            <textarea
                value={notes}
                onChange={handleChange}
                placeholder={"Research the company…\n\n• Prepare STAR stories\n• Questions for the interviewer"}
                className="flex-1 w-full p-4 bg-transparent text-knotic-text resize-none focus:outline-none placeholder:text-knotic-muted/50 text-sm leading-relaxed"
            />
        </div>
    );
};

export default NotesEditor;
