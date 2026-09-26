import { useState } from 'react';

const formatDateInput = (date) => {
    if (!date) return '';
    return new Date(date).toISOString().slice(0, 10);
};

const NextActionCard = ({ date, note, onSave }) => {
    const [nextActionDate, setNextActionDate] = useState(formatDateInput(date));
    const [nextActionNote, setNextActionNote] = useState(note || '');
    const [isSaving, setIsSaving] = useState(false);

    const hasChanges = nextActionDate !== formatDateInput(date) || nextActionNote !== (note || '');

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave({ nextActionDate, nextActionNote });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section>
            <h3 className="eyebrow mb-5">Next action</h3>
            <div className="space-y-3">
                <input
                    type="date"
                    value={nextActionDate}
                    onChange={(e) => setNextActionDate(e.target.value)}
                    className="field"
                />
                <textarea
                    value={nextActionNote}
                    onChange={(e) => setNextActionNote(e.target.value)}
                    rows={3}
                    placeholder="Follow up, prepare interview notes, send thank-you email…"
                    className="field resize-none"
                />
                <button
                    onClick={handleSave}
                    disabled={!hasChanges || isSaving}
                    className="btn-secondary btn-sm w-full"
                >
                    {isSaving ? 'Saving…' : hasChanges ? 'Save reminder' : 'Saved'}
                </button>
            </div>
        </section>
    );
};

export default NextActionCard;
