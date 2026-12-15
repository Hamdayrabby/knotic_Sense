import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Job = require('../Models/Job');
const { getJobs, getJobStats } = require('../Controllers/JobController');

const createMockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('JobController pagination, filtering, and stats', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies search, status, sort, skip, and limit when ?page is passed', async () => {
    const limitMock = vi.fn().mockResolvedValue([{ _id: '1', company: 'Acme', status: 'Applied' }]);
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    const selectMock = vi.fn().mockReturnValue({ sort: sortMock });
    const findSpy = vi.spyOn(Job, 'find').mockReturnValue({ select: selectMock });
    const countSpy = vi.spyOn(Job, 'countDocuments').mockResolvedValue(22);

    const req = {
      user: { id: 'user-1' },
      query: { page: '2', limit: '10', search: 'C++', status: 'Applied', sortBy: 'score', sortOrder: 'asc' }
    };
    const res = createMockRes();

    await getJobs(req, res);

    expect(findSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user: 'user-1',
        status: 'Applied',
        $or: [{ company: expect.any(RegExp) }, { position: expect.any(RegExp) }]
      })
    );
    expect(sortMock).toHaveBeenCalledWith({ 'aiAnalysis.score': 1, updatedAt: -1 });
    expect(skipMock).toHaveBeenCalledWith(10);
    expect(limitMock).toHaveBeenCalledWith(10);
    expect(countSpy).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        pagination: { page: 2, limit: 10, total: 22, pages: 3 }
      })
    );
  });

  it('computes lightweight dashboard stats and caps recentJobs at 6', async () => {
    const sampleJobs = Array.from({ length: 8 }, (_, i) => ({
      _id: `job-${i}`,
      company: `Co ${i}`,
      position: 'Engineer',
      status: i === 0 ? 'Offer' : i === 1 ? 'Rejected' : i === 2 ? 'Interviewing' : 'Applied',
      nextActionDate: i === 3 ? new Date(Date.now() - 86400000).toISOString() : null,
      statusHistory: []
    }));

    const leanMock = vi.fn().mockResolvedValue(sampleJobs);
    const sortMock = vi.fn().mockReturnValue({ lean: leanMock });
    const selectMock = vi.fn().mockReturnValue({ sort: sortMock });
    vi.spyOn(Job, 'find').mockReturnValue({ select: selectMock });

    const req = { user: { id: 'user-1' } };
    const res = createMockRes();

    await getJobStats(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0].data;
    expect(payload.total).toBe(8);
    expect(payload.successRate).toBe(50);
    expect(payload.dueFollowUps).toBe(1);
    expect(payload.recentJobs).toHaveLength(6);
    expect(payload.upcomingTasks).toHaveLength(1);
  });
});
