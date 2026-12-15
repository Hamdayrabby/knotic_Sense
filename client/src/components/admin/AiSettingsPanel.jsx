import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Pagination from '../ui/Pagination';
import ConfirmDialog from '../ui/ConfirmDialog';
import {
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  baseUrl: '',
  apiKey: '',
  model: '',
  availableModels: [],
  isPrimary: false,
  isActive: true,
};

const AiSettingsPanel = () => {
  const [providers, setProviders] = useState([]);
  const [totalProviders, setTotalProviders] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [envFallback, setEnvFallback] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showKey, setShowKey] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchConfig = useCallback(async (targetPage = page, targetLimit = limit) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/ai-config', {
        params: { page: targetPage, limit: targetLimit },
      });
      setProviders(data.data?.providers || []);
      setTotalProviders(data.data?.pagination?.total ?? (data.data?.providers?.length || 0));
      setPage(data.data?.pagination?.page ?? targetPage);
      setEnvFallback(data.data?.envFallback || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load AI provider settings');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchConfig(page, limit);
  }, [fetchConfig, page, limit]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModelSearch('');
    setShowKey(false);
    setVerifyMsg(null);
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      baseUrl: p.baseUrl,
      apiKey: '',
      model: p.model,
      availableModels: p.availableModels || [],
      isPrimary: p.isPrimary,
      isActive: p.isActive,
    });
    setModelSearch('');
    setShowKey(false);
    setVerifyMsg(
      p.availableModels?.length
        ? { type: 'ok', text: `${p.availableModels.length} cached models available` }
        : null
    );
  };

  const handleVerify = async () => {
    if (!form.baseUrl.trim()) {
      setVerifyMsg({ type: 'error', text: 'Enter a Base URL first' });
      return;
    }

    setVerifying(true);
    setVerifyMsg(null);
    try {
      const { data } = await api.post('/admin/ai-config/verify', {
        baseUrl: form.baseUrl.trim(),
        apiKey: form.apiKey.trim(),
        providerId: editingId || undefined,
      });

      const models = data.data?.models || [];
      setForm((prev) => ({
        ...prev,
        availableModels: models,
        model: prev.model && models.includes(prev.model) ? prev.model : (models[0] || prev.model),
      }));
      setVerifyMsg({
        type: 'ok',
        text: data.message || `Verified! ${models.length} models loaded.`,
      });
    } catch (err) {
      setVerifyMsg({
        type: 'error',
        text: err.response?.data?.message || 'Verification failed',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.baseUrl.trim() || !form.model.trim()) {
      toast.error('Provider name, Base URL, and model are required');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/ai-config/providers/${editingId}`, {
          name: form.name.trim(),
          baseUrl: form.baseUrl.trim(),
          ...(form.apiKey.trim() ? { apiKey: form.apiKey.trim() } : {}),
          model: form.model.trim(),
          availableModels: form.availableModels,
          isPrimary: form.isPrimary,
          isActive: form.isActive,
        });
      } else {
        await api.post('/admin/ai-config/providers', {
          name: form.name.trim(),
          baseUrl: form.baseUrl.trim(),
          apiKey: form.apiKey.trim(),
          model: form.model.trim(),
          availableModels: form.availableModels,
          isPrimary: form.isPrimary,
          isActive: form.isActive,
        });
      }

      toast.success(editingId ? 'AI provider updated' : 'AI provider added');
      resetForm();
      await fetchConfig(editingId ? page : 1, limit);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save AI provider');
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimary = async (id) => {
    try {
      await api.put(`/admin/ai-config/providers/${id}`, { isPrimary: true });
      await fetchConfig(page, limit);
      toast.success('Primary AI provider updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update primary provider');
    }
  };

  const handleToggleActive = async (p) => {
    try {
      await api.put(`/admin/ai-config/providers/${p._id}`, {
        isActive: !p.isActive,
      });
      await fetchConfig(page, limit);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle provider');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/ai-config/providers/${deleteTarget._id}`);
      if (editingId === deleteTarget._id) resetForm();
      setDeleteTarget(null);
      const nextPage = providers.length === 1 && page > 1 ? page - 1 : page;
      await fetchConfig(nextPage, limit);
      toast.success('Provider removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete provider');
    } finally {
      setDeleting(false);
    }
  };

  const filteredModels = (form.availableModels || []).filter((m) =>
    m.toLowerCase().includes(modelSearch.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Configured Providers List */}
      <div className="border border-knotic-border rounded-lg bg-knotic-card/40 overflow-hidden">
        <div className="px-5 py-4 border-b border-knotic-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-knotic-text">Configured AI Providers</h2>
            <p className="text-xs text-knotic-muted mt-0.5">
              Used for CV parsing, ATS scoring, JD parsing, job matching, and cover letters. Primary runs first; active providers act as automatic fallbacks.
            </p>
          </div>
          <button onClick={() => fetchConfig(page, limit)} className="btn-secondary btn-sm" type="button">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-knotic-muted">Loading AI configuration...</div>
        ) : providers.length === 0 ? (
          <div className="p-8 text-center">
            <Cpu className="w-7 h-7 text-knotic-muted mx-auto mb-2" />
            <p className="text-sm text-knotic-text font-medium">No AI providers configured in database</p>
            <p className="text-xs text-knotic-muted mt-1">
              {envFallback?.configured
                ? `Currently using environment fallback (${envFallback.baseUrl} — ${envFallback.model}).`
                : 'Add a provider below using any OpenAI-compatible Base URL, API key, and model.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-knotic-border">
            {providers.map((p) => (
              <div
                key={p._id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-knotic-text">{p.name}</span>
                    {p.isPrimary && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-knotic-accent/15 text-knotic-accent">
                        <Star size={11} />
                        Primary
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        p.isActive
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-knotic-subtle text-knotic-muted'
                      }`}
                    >
                      {p.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-knotic-muted mt-1 truncate">
                    <span className="font-mono">{p.baseUrl}</span>
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-knotic-muted flex-wrap">
                    <span>
                      Model: <span className="font-mono text-knotic-text">{p.model}</span>
                    </span>
                    <span>
                      Key: <span className="font-mono">{p.hasApiKey ? p.apiKeyMasked : 'None'}</span>
                    </span>
                    {p.availableModels?.length > 0 && (
                      <span>{p.availableModels.length} verified models</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {!p.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(p._id)}
                      className="btn-secondary btn-sm"
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleActive(p)}
                    className="btn-secondary btn-sm"
                  >
                    {p.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="btn-secondary btn-sm"
                    aria-label={`Edit ${p.name}`}
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="btn-secondary btn-sm text-knotic-error hover:border-knotic-error/40"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Pagination
        page={page}
        total={totalProviders}
        limit={limit}
        onPage={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
      />

      {/* Add / Edit Provider Form */}
      <form
        onSubmit={handleSubmit}
        className="border border-knotic-border rounded-lg bg-knotic-card/40 p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-knotic-text flex items-center gap-2">
            <Plus size={15} />
            {editingId ? 'Edit AI Provider' : 'Add AI Provider'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-knotic-muted hover:text-knotic-text">
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ai-name" className="label">Provider Name</label>
            <input
              id="ai-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Groq, OpenAI, Gemini, OpenRouter, Ollama"
              required
              className="field"
            />
          </div>

          <div>
            <label htmlFor="ai-baseurl" className="label">Base URL</label>
            <input
              id="ai-baseurl"
              type="url"
              value={form.baseUrl}
              onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
              placeholder="https://api.example.com/v1"
              required
              className="field font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ai-apikey" className="label">
            API Key {editingId ? '(leave blank to keep existing key)' : '(optional for local endpoints)'}
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="ai-apikey"
                type={showKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                placeholder={editingId ? '••••••••••••••••' : 'sk-... / gsk_... / AIza...'}
                autoComplete="off"
                className="field !pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-knotic-muted hover:text-knotic-text"
                tabIndex={-1}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleVerify}
              disabled={verifying || !form.baseUrl.trim()}
              className="btn-secondary shrink-0"
            >
              {verifying ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Load Models'
              )}
            </button>
          </div>
          {verifyMsg && (
            <p
              className={`mt-2 text-xs flex items-center gap-1.5 ${
                verifyMsg.type === 'ok' ? 'text-emerald-500' : 'text-knotic-error'
              }`}
            >
              {verifyMsg.type === 'ok' && <CheckCircle2 size={13} />}
              {verifyMsg.text}
            </p>
          )}
        </div>

        {/* Model Selection (populated after verifying, plus manual input) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="ai-model" className="label !mb-0">Model</label>
            {form.availableModels.length > 8 && (
              <input
                type="text"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder="Filter models..."
                className="px-2.5 py-1 text-xs rounded border border-knotic-border bg-knotic-bg text-knotic-text w-48"
              />
            )}
          </div>

          {form.availableModels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <select
                id="ai-model"
                value={form.availableModels.includes(form.model) ? form.model : ''}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="field font-mono text-xs"
              >
                <option value="" disabled>Select a verified model...</option>
                {filteredModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="Or enter model ID manually"
                required
                className="field font-mono text-xs"
              />
            </div>
          ) : (
            <input
              id="ai-model"
              type="text"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="Click 'Verify & Load Models' or enter model ID"
              required
              className="field font-mono text-xs"
            />
          )}
        </div>

        <div className="flex items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-knotic-text cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-knotic-border"
            />
            Active in fallback chain
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-knotic-text cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
              className="rounded border-knotic-border"
            />
            Set as primary provider
          </label>
        </div>

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 size={14} className="animate-spin" />}
            {editingId ? 'Update Provider' : 'Save Provider'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete AI provider"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.name} (${deleteTarget.model})? Active fallback providers will still work.`
            : ''
        }
        confirmText="Delete"
        isLoading={deleting}
      />
    </div>
  );
};

export default AiSettingsPanel;
