import { describe, it, expect, vi, afterEach } from 'vitest';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const makeFixture = () => crypto.randomBytes(8).toString('hex');

const require = createRequire(import.meta.url);
const axios = require('axios');
const mongoose = require('mongoose');
const AiConfig = require('../Models/AiConfig');
const { verifyAndListModels, generateCompletion } = require('../Utils/aiClient');

describe('aiClient (dynamic Base URL + API key)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists sorted models from an OpenAI-compatible /models endpoint', async () => {
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({
      data: {
        data: [{ id: 'model-b' }, { id: 'model-a' }, { id: 'model-b' }]
      }
    });

    const fixtureKey = makeFixture();
    const models = await verifyAndListModels({
      baseUrl: 'https://custom.provider.example/v1/',
      apiKey: fixtureKey
    });

    expect(getSpy).toHaveBeenCalledWith(
      'https://custom.provider.example/v1/models',
      expect.objectContaining({
        headers: { Authorization: `Bearer ${fixtureKey}` }
      })
    );
    expect(models).toEqual(['model-a', 'model-b']);
  });

  it('lists models from a native Gemini /v1beta endpoint', async () => {
    const getSpy = vi.spyOn(axios, 'get').mockResolvedValueOnce({
      data: {
        models: [{ name: 'models/gemini-2.5-flash' }, { name: 'models/gemini-2.5-pro' }]
      }
    });

    const fixtureKey = makeFixture();
    const models = await verifyAndListModels({
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: fixtureKey
    });

    expect(getSpy).toHaveBeenCalledWith(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${fixtureKey}`,
      expect.any(Object)
    );
    expect(models).toEqual(['gemini-2.5-flash', 'gemini-2.5-pro']);
  });

  it('uses primary provider from AiConfig and falls back to secondary on failure', async () => {
    const primaryKey = makeFixture();
    const backupKey = makeFixture();
    vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(1);
    vi.spyOn(AiConfig, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        providers: [
          {
            name: 'Backup',
            baseUrl: 'https://backup.example/v1',
            apiKey: backupKey,
            model: 'backup-model',
            isPrimary: false,
            isActive: true
          },
          {
            name: 'Primary',
            baseUrl: 'https://primary.example/v1',
            apiKey: primaryKey,
            model: 'primary-model',
            isPrimary: true,
            isActive: true
          }
        ]
      })
    });

    const postSpy = vi
      .spyOn(axios, 'post')
      .mockRejectedValueOnce(new Error('Rate limited'))
      .mockResolvedValueOnce({
        data: { choices: [{ message: { content: '{"ok":true}' } }] }
      });

    const res = await generateCompletion('Hello');
    expect(postSpy).toHaveBeenNthCalledWith(
      1,
      'https://primary.example/v1/chat/completions',
      expect.objectContaining({ model: 'primary-model' }),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: `Bearer ${primaryKey}` }) })
    );
    expect(postSpy).toHaveBeenNthCalledWith(
      2,
      'https://backup.example/v1/chat/completions',
      expect.objectContaining({ model: 'backup-model' }),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: `Bearer ${backupKey}` }) })
    );
    expect(res).toEqual({
      text: '{"ok":true}',
      provider: 'Backup',
      model: 'backup-model'
    });
  });
});
