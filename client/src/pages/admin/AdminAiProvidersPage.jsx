import AiSettingsPanel from '../../components/admin/AiSettingsPanel';

const AdminAiProvidersPage = () => {
    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-semibold tracking-tight">AI Providers</h1>
                <p className="text-knotic-muted text-sm mt-1">
                    Configure base URLs, API keys, and active models for CV analysis
                </p>
            </div>

            <AiSettingsPanel />
        </div>
    );
};

export default AdminAiProvidersPage;
