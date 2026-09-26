import { useState } from 'react';
import Modal from '../ui/Modal';
import { Loader2 } from 'lucide-react';

const AddJobModal = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({
        company: '',
        position: '',
        description: '',
        jobDescription: '',
        nextActionDate: '',
        nextActionNote: '',
        location: 'On-site',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.company.trim() || !formData.position.trim() || !formData.description.trim()) {
            setError('Company, Position, and Brief Description are required');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            await onSubmit(formData);
            setFormData({
                company: '',
                position: '',
                description: '',
                jobDescription: '',
                nextActionDate: '',
                nextActionNote: '',
                location: 'On-site',
            });
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create job');
        } finally {
            setIsLoading(false);
        }
    };

    const isValid = formData.company.trim() && formData.position.trim() && formData.description.trim();

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add new job">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="label">Company *</label>
                        <input
                            type="text"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            placeholder="e.g. Google"
                            className="field"
                        />
                    </div>
                    <div>
                        <label className="label">Position *</label>
                        <input
                            type="text"
                            name="position"
                            value={formData.position}
                            onChange={handleChange}
                            placeholder="e.g. Frontend Developer"
                            className="field"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="label">Work type</label>
                        <select name="location" value={formData.location} onChange={handleChange} className="field">
                            <option value="On-site">On-site</option>
                            <option value="Remote">Remote</option>
                            <option value="Hybrid">Hybrid</option>
                        </select>
                    </div>
                    <div>
                        <label className="label">Brief description *</label>
                        <input
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="e.g. Building web apps for search team"
                            className="field"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="label">Next action date</label>
                        <input
                            type="date"
                            name="nextActionDate"
                            value={formData.nextActionDate}
                            onChange={handleChange}
                            className="field"
                        />
                    </div>
                    <div>
                        <label className="label">Next action</label>
                        <input
                            type="text"
                            name="nextActionNote"
                            value={formData.nextActionNote}
                            onChange={handleChange}
                            placeholder="e.g. Follow up with recruiter"
                            className="field"
                        />
                    </div>
                </div>

                <div>
                    <label className="label">Full job description (for AI analysis)</label>
                    <textarea
                        name="jobDescription"
                        value={formData.jobDescription}
                        onChange={handleChange}
                        placeholder="Paste the complete job description here for AI matching analysis..."
                        rows={5}
                        className="field resize-none max-h-40 overflow-y-auto"
                    />
                    <p className="text-xs text-knotic-muted mt-1.5">
                        The more complete the JD, the better the match analysis.
                    </p>
                </div>

                {error && (
                    <p className="text-[13px] text-knotic-error">{error}</p>
                )}

                <div className="flex justify-end gap-2 pt-3 border-t border-knotic-border -mx-6 -mb-6 px-6 py-4 bg-knotic-bg/50 rounded-b-xl">
                    <button type="button" onClick={onClose} className="btn-secondary">
                        Cancel
                    </button>
                    <button type="submit" disabled={!isValid || isLoading} className="btn-primary">
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Adding...
                            </>
                        ) : (
                            'Add job'
                        )}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default AddJobModal;
