const axios = require('axios');
const mongoose = require('mongoose');
const AiConfig = require('../Models/AiConfig');
const logger = require('./logger');

/**
 * Normalize a provider base URL by stripping trailing slashes.
 */
const normalizeBaseUrl = (baseUrl) => String(baseUrl || '').trim().replace(/\/+$/, '');

/**
 * Check if a base URL points to native Google Gemini v1beta (not /openai).
 */
const isNativeGeminiUrl = (baseUrl) =>
    baseUrl.includes('generativelanguage.googleapis.com') && !baseUrl.endsWith('/openai');

/**
 * Verify a provider's Base URL + API Key and return its available model IDs.
 * Works with any OpenAI-compatible `/models` endpoint (OpenAI, Groq, OpenRouter,
 * Together, DeepSeek, HuggingFace Router, Gemini /openai, Ollama, vLLM) as well
 * as native Gemini `/v1beta/models`.
 *
 * @param {object} params
 * @param {string} params.baseUrl
 * @param {string} [params.apiKey]
 * @returns {Promise<string[]>} Sorted list of available model IDs
 */
const verifyAndListModels = async ({ baseUrl, apiKey = '' }) => {
    const cleanUrl = normalizeBaseUrl(baseUrl);
    if (!cleanUrl) {
        throw new Error('Base URL is required');
    }

    const headers = {};
    if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
    }

    let url = `${cleanUrl}/models`;
    if (isNativeGeminiUrl(cleanUrl) && apiKey) {
        url = `${cleanUrl}/models?key=${encodeURIComponent(apiKey)}`;
        delete headers.Authorization;
    }

    const { data } = await axios.get(url, { headers, timeout: 20000 });

    let models = [];
    if (Array.isArray(data?.data)) {
        // Standard OpenAI-compatible response: { data: [{ id: "..." }, ...] }
        models = data.data.map((m) => m.id).filter(Boolean);
    } else if (Array.isArray(data?.models)) {
        // Native Gemini or Ollama response: { models: [{ name: "models/gemini-..." }] }
        models = data.models
            .map((m) => (m.id || m.name || '').replace(/^models\//, ''))
            .filter(Boolean);
    } else if (Array.isArray(data)) {
        models = data.map((m) => (typeof m === 'string' ? m : m.id || m.name)).filter(Boolean);
    }

    const uniqueSorted = [...new Set(models)].sort((a, b) => a.localeCompare(b));
    if (uniqueSorted.length === 0) {
        throw new Error('Connected to endpoint, but no models were returned');
    }

    return uniqueSorted;
};

/**
 * Execute a chat completion against an arbitrary OpenAI-compatible (or native Gemini) endpoint.
 */
const callProviderCompletion = async ({ baseUrl, apiKey = '', model }, prompt, { maxTokens, temperature }) => {
    const cleanUrl = normalizeBaseUrl(baseUrl);

    if (isNativeGeminiUrl(cleanUrl)) {
        const cleanModel = model.replace(/^models\//, '');
        const url = `${cleanUrl}/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const { data } = await axios.post(
            url,
            {
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                    maxOutputTokens: maxTokens,
                    temperature,
                },
            },
            { timeout: 45000 }
        );

        const text = data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('')
            .trim();

        if (!text) throw new Error(`Empty response from ${cleanModel}`);
        return text;
    }

    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
    }

    const { data } = await axios.post(
        `${cleanUrl}/chat/completions`,
        {
            model,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: maxTokens,
            temperature,
        },
        { headers, timeout: 45000 }
    );

    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
        throw new Error(`Empty response from ${model}`);
    }
    return text;
};

/**
 * Resolve ordered active AI provider candidates:
 *   1. Admin-configured providers from MongoDB (primary first, then remaining active)
 *   2. Env fallback (AI_BASE_URL + AI_API_KEY + AI_MODEL) if DB has no active providers
 */
const getProviderCandidates = async () => {
    const candidates = [];

    if (mongoose.connection.readyState === 1) {
        const config = await AiConfig.findOne({ key: 'default' }).lean();
        if (config?.providers?.length) {
            const active = config.providers
                .filter((p) => p.isActive && p.baseUrl && p.model)
                .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

            for (const p of active) {
                candidates.push({
                    name: p.name,
                    baseUrl: p.baseUrl,
                    apiKey: p.apiKey || '',
                    model: p.model,
                });
            }
        }
    }

    if (candidates.length === 0 && process.env.AI_BASE_URL && process.env.AI_MODEL) {
        candidates.push({
            name: 'env',
            baseUrl: process.env.AI_BASE_URL,
            apiKey: process.env.AI_API_KEY || '',
            model: process.env.AI_MODEL,
        });
    }

    return candidates;
};

/**
 * Execute a chat completion across configured providers with automatic fallback.
 * @returns {Promise<{ text: string, provider: string, model: string }>}
 */
const generateCompletion = async (prompt, { maxTokens = 4000, temperature = 0.2 } = {}) => {
    const candidates = await getProviderCandidates();
    if (candidates.length === 0) {
        throw new Error('No AI provider configured. Add one in Admin -> AI Providers (or set AI_BASE_URL and AI_MODEL).');
    }

    const errors = [];
    for (const candidate of candidates) {
        try {
            const text = await callProviderCompletion(candidate, prompt, { maxTokens, temperature });
            return { text, provider: candidate.name, model: candidate.model };
        } catch (err) {
            const detail = err.response?.data?.error?.message || err.response?.data?.message || err.message;
            logger.warn(
                { provider: candidate.name, baseUrl: candidate.baseUrl, model: candidate.model, err: detail },
                'AI provider failed, trying next fallback'
            );
            errors.push(`${candidate.name} (${candidate.model}): ${detail}`);
        }
    }

    throw new Error(`All AI providers failed: ${errors.join(' | ')}`);
};

module.exports = {
    normalizeBaseUrl,
    verifyAndListModels,
    generateCompletion,
    getProviderCandidates,
};
