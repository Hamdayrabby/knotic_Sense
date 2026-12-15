import { describe, it, expect, vi, afterEach } from 'vitest';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const makeFixture = () => crypto.randomBytes(8).toString('hex');

const require = createRequire(import.meta.url);
const User = require('../Models/User');
const Job = require('../Models/Job');
const ActivityLog = require('../Models/ActivityLog');
const AiConfig = require('../Models/AiConfig');
const { getUsers, getJobs, getActivityLog, getAiConfig } = require('../Controllers/AdminController');

const createMockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('AdminController pagination and filters', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('filters getUsers by role, suspended, and search with clamped pagination', async () => {
    const leanMock = vi.fn().mockResolvedValue([{ _id: 'u1', name: 'Ada', email: 'ada@test.com', resumes: [] }]);
    const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    const selectMock = vi.fn().mockReturnValue({ sort: sortMock });

    const findSpy = vi.spyOn(User, 'find').mockReturnValue({ select: selectMock });
    vi.spyOn(User, 'countDocuments').mockResolvedValue(31);
    vi.spyOn(Job, 'aggregate').mockResolvedValue([{ _id: 'u1', count: 4 }]);

    const req = {
      query: { page: '2', limit: '15', search: 'ada', role: 'admin', suspended: 'false' }
    };
    const res = createMockRes();

    await getUsers(req, res);

    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'admin',
        isSuspended: false,
        $or: [{ name: expect.any(RegExp) }, { email: expect.any(RegExp) }]
      })
    );
    expect(skipMock).toHaveBeenCalledWith(15);
    expect(limitMock).toHaveBeenCalledWith(15);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        pagination: { page: 2, limit: 15, total: 31, pages: 3 }
      })
    );
  });

  it('paginates getJobs with status and search filters', async () => {
    const leanMock = vi.fn().mockResolvedValue([]);
    const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    const selectMock = vi.fn().mockReturnValue({ sort: sortMock });
    const populateMock = vi.fn().mockReturnValue({ select: selectMock });

    const findSpy = vi.spyOn(Job, 'find').mockReturnValue({ populate: populateMock });
    vi.spyOn(Job, 'countDocuments').mockResolvedValue(12);

    const req = { query: { page: '1', limit: '10', search: 'React', status: 'Applied' } };
    const res = createMockRes();

    await getJobs(req, res);

    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'Applied',
        $or: [{ company: expect.any(RegExp) }, { position: expect.any(RegExp) }]
      })
    );
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: { page: 1, limit: 10, total: 12, pages: 2 }
      })
    );
  });

  it('paginates getActivityLog with action and search filters', async () => {
    const leanMock = vi.fn().mockResolvedValue([]);
    const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    const populateMock = vi.fn().mockReturnValue({ sort: sortMock });

    const findSpy = vi.spyOn(ActivityLog, 'find').mockReturnValue({ populate: populateMock });
    vi.spyOn(ActivityLog, 'countDocuments').mockResolvedValue(45);

    const req = { query: { page: '3', limit: '20', action: 'login', search: 'user@' } };
    const res = createMockRes();

    await getActivityLog(req, res);

    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'login',
        $or: [{ userEmail: expect.any(RegExp) }, { target: expect.any(RegExp) }]
      })
    );
    expect(skipMock).toHaveBeenCalledWith(40);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        pagination: { page: 3, limit: 20, total: 45, pages: 3 }
      })
    );
  });

  it('paginates getAiConfig providers when ?page is passed', async () => {
    const providers = Array.from({ length: 5 }, (_, i) => ({
      _id: `p-${i}`,
      name: `Provider ${i}`,
      baseUrl: 'https://example.com/v1',
      apiKey: makeFixture(),
      model: 'm1',
      availableModels: [],
      isPrimary: i === 0,
      isActive: true
    }));

    vi.spyOn(AiConfig, 'findOne').mockResolvedValue({ providers });

    const req = { query: { page: '2', limit: '2' } };
    const res = createMockRes();

    await getAiConfig(req, res);

    const body = res.json.mock.calls[0][0];
    expect(body.data.providers).toHaveLength(2);
    expect(body.data.providers[0].name).toBe('Provider 2');
    expect(body.data.pagination).toEqual({ page: 2, limit: 2, total: 5, pages: 3 });
  });
});
