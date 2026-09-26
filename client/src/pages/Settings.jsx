import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { User, Shield, FileText, Download, AlertCircle, Loader2 } from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Profile state
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profileLoading, setProfileLoading] = useState(false);

    // Password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    // Export state
    const [exportLoading, setExportLoading] = useState(false);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        try {
            const { data } = await api.put('/user/profile', { name, email });
            toast.success('Profile updated');
            if (data.data) {
                localStorage.setItem('knotic_user', JSON.stringify(data.data));
                window.location.reload();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setProfileLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            return toast.error('New passwords do not match');
        }
        if (newPassword.length < 6) {
            return toast.error('Password must be at least 6 characters');
        }

        setPasswordLoading(true);
        try {
            await api.put('/user/password', {
                currentPassword,
                newPassword
            });
            toast.success('Password updated');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleExport = async () => {
        setExportLoading(true);
        try {
            const response = await api.get('/jobs/export', { responseType: 'blob' });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'my_job_applications.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Data exported');
        } catch {
            toast.error('Failed to export data');
        } finally {
            setExportLoading(false);
        }
    };

    const tabs = [
        { key: 'profile', label: 'Profile', Icon: User },
        { key: 'security', label: 'Security', Icon: Shield },
        { key: 'data', label: 'Data & export', Icon: FileText },
    ];

    return (
        <div className="max-w-[1100px] mx-auto">
            <div className="mb-10">
                <h1 className="text-2xl font-semibold tracking-tight text-knotic-text mb-1">Settings</h1>
                <p className="text-sm text-knotic-muted">Manage your account settings and preferences</p>
            </div>

            <div className="flex flex-col md:flex-row gap-10">
                {/* Section nav */}
                <nav className="w-full md:w-52 shrink-0 space-y-0.5">
                    {tabs.map(({ key, label, Icon }) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            className={`w-full flex items-center gap-2.5 px-2.5 h-9 rounded-md text-sm transition-colors ${
                                activeTab === key
                                    ? 'bg-knotic-subtle text-knotic-text font-medium'
                                    : 'text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle/60'
                            }`}
                        >
                            <Icon size={16} strokeWidth={1.75} />
                            {label}
                        </button>
                    ))}
                </nav>

                {/* Content */}
                <div className="flex-1 max-w-xl fade-in" key={activeTab}>
                    {activeTab === 'profile' && (
                        <section>
                            <h2 className="eyebrow mb-6">Profile information</h2>
                            <form onSubmit={handleProfileSubmit} className="space-y-4">
                                <div>
                                    <label className="label">Full name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        autoComplete="name"
                                        className="field"
                                    />
                                </div>

                                <div>
                                    <label className="label">Email address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoComplete="email"
                                        className="field"
                                    />
                                </div>

                                <div className="pt-5 border-t border-knotic-border">
                                    <button
                                        type="submit"
                                        disabled={profileLoading || (name === user?.name && email === user?.email)}
                                        className="btn-primary"
                                    >
                                        {profileLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Save changes
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    {activeTab === 'security' && (
                        <section>
                            <h2 className="eyebrow mb-6">Change password</h2>
                            <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <div>
                                    <label className="label">Current password</label>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        required
                                        autoComplete="current-password"
                                        className="field"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="label">New password</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                            minLength={6}
                                            autoComplete="new-password"
                                            className="field"
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Confirm new password</label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                            minLength={6}
                                            autoComplete="new-password"
                                            className="field"
                                        />
                                    </div>
                                </div>

                                <div className="pt-5 border-t border-knotic-border">
                                    <button
                                        type="submit"
                                        disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                                        className="btn-primary"
                                    >
                                        {passwordLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Update password
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    {activeTab === 'data' && (
                        <section className="space-y-8">
                            <div>
                                <h2 className="eyebrow mb-6">Export data</h2>
                                <p className="text-sm text-knotic-muted leading-relaxed mb-4">
                                    Download a complete CSV backup of all your tracked job applications, including status, match scores, and dates.
                                </p>
                                <button
                                    onClick={handleExport}
                                    disabled={exportLoading}
                                    className="btn-secondary"
                                >
                                    {exportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                                    Download CSV
                                </button>
                            </div>

                            <div className="pt-8 border-t border-knotic-error/20">
                                <h2 className="eyebrow mb-3">Danger zone</h2>
                                <p className="text-sm text-knotic-muted leading-relaxed mb-4">
                                    Permanently delete your account and all associated data. This action cannot be undone.
                                </p>
                                <button className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md border border-knotic-error/30 text-knotic-error text-sm font-medium hover:bg-knotic-error hover:text-white transition-colors">
                                    <AlertCircle size={15} />
                                    Delete account
                                </button>
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;


