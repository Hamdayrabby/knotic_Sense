import { describe, it, expect } from 'vitest';
import { calculateDeterministicScore } from '../Utils/scoringEngine.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const strongResume = {
  candidate: { name: 'Jane Doe', email: 'jane@example.com', phone: '555-0100' },
  summary: 'Full-stack engineer with five years of experience building web applications at scale.',
  skills: { technical: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'MongoDB', 'PostgreSQL', 'Docker', 'AWS', 'Redis', 'GraphQL'] },
  experience: [
    {
      company: 'TechCorp',
      role: 'Senior Software Engineer',
      duration: 'Jan 2021 - Present (3 yrs)',
      details: [
        'Increased throughput by 40% by optimizing the API layer',
        'Led migration of 200k lines of code to TypeScript',
        'Reduced infrastructure costs by 25% using Docker and AWS'
      ]
    },
    {
      company: 'StartupX',
      role: 'Software Engineer',
      duration: 'Jun 2019 - Dec 2020 (1.5 yrs)',
      details: [
        'Built REST APIs serving 2M requests per day',
        'Improved test coverage from 30% to 85%'
      ]
    }
  ],
  education: [{ institution: 'State University', degree: 'Bachelor of Science', field: 'Computer Science', start: '2015', end: '2019' }],
  projects: []
};

const seniorJd = {
  coreSkills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'AWS'],
  experienceYears: 3,
  seniorityLevel: 'senior',
  education: 'Bachelor degree in Computer Science'
};

const fresherJd = {
  coreSkills: ['JavaScript', 'React', 'Git'],
  experienceYears: 0,
  seniorityLevel: 'entry',
  education: ''
};

// ─── Output shape ────────────────────────────────────────────────────────────

describe('calculateDeterministicScore — output contract', () => {
  it('returns all expected fields', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);

    expect(result).toHaveProperty('totalScore');
    expect(result).toHaveProperty('scoreBreakdown');
    expect(result).toHaveProperty('matchedKeywords');
    expect(result).toHaveProperty('missingKeywords');
    expect(result).toHaveProperty('roboticFlag');
    expect(result).toHaveProperty('scoreBreakdown.keywords');
    expect(result).toHaveProperty('scoreBreakdown.skills');
    expect(result).toHaveProperty('scoreBreakdown.experience');
    expect(result).toHaveProperty('scoreBreakdown.education');
    expect(result).toHaveProperty('scoreBreakdown.formatting');
  });

  it('clamps totalScore to 0-100', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);
    expect(result.totalScore).toBeGreaterThanOrEqual(0);
    expect(result.totalScore).toBeLessThanOrEqual(100);
  });
});

// ─── Keyword matching ────────────────────────────────────────────────────────

describe('keyword matching', () => {
  it('marks present skills as matched with proof quotes', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);
    const matched = result.matchedKeywords.map(k => k.keyword);

    expect(matched).toContain('JavaScript');
    expect(matched).toContain('TypeScript');
    expect(result.matchedKeywords[0].proofQuote).toBeTruthy();
  });

  it('marks absent skills as missing', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);
    expect(result.missingKeywords).not.toContain('JavaScript');
  });

  it('uses word boundaries — "Java" does not match inside "JavaScript"', () => {
    const resume = {
      candidate: { name: 'X', email: 'x@x.com' },
      experience: [{ company: 'C', role: 'R', duration: '2020', details: ['Built apps with JavaScript daily'] }]
    };
    const jd = { coreSkills: ['Java'], experienceYears: 0, seniorityLevel: 'mid', education: '' };

    const result = calculateDeterministicScore(resume, jd);
    expect(result.matchedKeywords).toHaveLength(0);
    expect(result.missingKeywords).toContain('Java');
  });

  it('escapes regex special characters in skills like C++ and C#', () => {
    const resume = {
      candidate: { name: 'X', email: 'x@x.com' },
      experience: [{ company: 'C', role: 'R', duration: '2020', details: ['Wrote systems in C++ and C#'] }]
    };
    const jd = { coreSkills: ['C++', 'C#'], experienceYears: 0, seniorityLevel: 'mid', education: '' };

    const result = calculateDeterministicScore(resume, jd);
    expect(result.matchedKeywords.map(k => k.keyword)).toEqual(expect.arrayContaining(['C++', 'C#']));
  });

  it('is case-insensitive', () => {
    const resume = {
      candidate: { name: 'X', email: 'x@x.com' },
      experience: [{ company: 'C', role: 'R', duration: '2020', details: ['Used REACT and node.js'] }]
    };
    const jd = { coreSkills: ['React', 'Node.js'], experienceYears: 0, seniorityLevel: 'mid', education: '' };

    const result = calculateDeterministicScore(resume, jd);
    expect(result.matchedKeywords).toHaveLength(2);
  });
});

// ─── Scoring behaviour ───────────────────────────────────────────────────────

describe('scoring behaviour', () => {
  it('scores a strong matching resume clearly higher than an empty one', () => {
    const strong = calculateDeterministicScore(strongResume, seniorJd);
    const empty = calculateDeterministicScore({}, seniorJd);

    expect(strong.totalScore).toBeGreaterThan(50);
    expect(empty.totalScore).toBeLessThan(25);
  });

  it('gives full experience credit when requirement is met', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);
    // 3 + 1.5 = 4.5 years >= 3 required
    expect(result.scoreBreakdown.experience).toBe(100);
  });

  it('penalizes less than 50% of required experience', () => {
    // Fixed date range (0.4 years) so the assertion is stable regardless of
    // when the test runs — the engine parses real dates, not "(x yrs)" hints
    const resume = {
      ...strongResume,
      experience: [{ company: 'C', role: 'R', duration: 'Jan 2025 - Jun 2025', details: ['Did things'] }]
    };
    const demandingJd = { ...seniorJd, experienceYears: 5 };

    const result = calculateDeterministicScore(resume, demandingJd);
    expect(result.scoreBreakdown.experience).toBeLessThan(50);
  });

  it('gives freshers with projects partial experience credit (entry-level fairness)', () => {
    const fresher = {
      candidate: { name: 'X', email: 'x@x.com' },
      education: [{ degree: 'BSc', field: 'Computer Science' }],
      projects: [
        { tech: ['React', 'Node.js'], description: ['Built a full-stack app'] },
        { tech: ['JavaScript'], description: ['CLI tool'] }
      ]
    };

    const result = calculateDeterministicScore(fresher, fresherJd);
    // No experience, but projects → 0.35 ratio instead of 0.15
    expect(result.scoreBreakdown.experience).toBe(35);
  });

  it('applies adaptive weights for entry-level candidates with no experience', () => {
    const fresher = { candidate: { name: 'X', email: 'x@x.com' }, education: [] };
    const result = calculateDeterministicScore(fresher, fresherJd);

    // Entry + no experience: education weight 20, quality 20 (vs default 15/15)
    // With empty education → ratio 0.5 → 0.5 * 20 = 10
    expect(result.scoreBreakdown.educationRawScore).toBe(10);
  });

  it('flags keyword stuffing as robotic', () => {
    const stuffed = {
      candidate: { name: 'X', email: 'x@x.com' },
      experience: [{
        company: 'C', role: 'R', duration: '2020',
        details: ['React React React React React React React React React React']
      }]
    };
    const jd = { coreSkills: ['React'], experienceYears: 0, seniorityLevel: 'mid', education: '' };

    const result = calculateDeterministicScore(stuffed, jd);
    expect(result.roboticFlag).toBe(true);
  });

  it('does not flag an honest resume as robotic', () => {
    const result = calculateDeterministicScore(strongResume, seniorJd);
    expect(result.roboticFlag).toBe(false);
  });

  it('rewards quantified achievements in quality score', () => {
    const quantified = {
      candidate: { name: 'X', email: 'x@x.com' },
      summary: 'Engineer with a strong record.',
      skills: { technical: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'] },
      experience: [{
        company: 'C', role: 'R', duration: '2020',
        details: ['Improved speed by 50%', 'Cut costs by 30%', 'Grew users 2x', 'Reduced errors by 90%', 'Shipped 10 features']
      }],
      projects: []
    };
    const vague = {
      ...quantified,
      experience: [{
        company: 'C', role: 'R', duration: '2020',
        details: ['Worked on things', 'Helped the team', 'Did various tasks', 'Was involved in projects', 'Assisted with work']
      }]
    };

    const withNumbers = calculateDeterministicScore(quantified, seniorJd);
    const withoutNumbers = calculateDeterministicScore(vague, seniorJd);

    expect(withNumbers.scoreBreakdown.quality).toBeGreaterThan(withoutNumbers.scoreBreakdown.quality);
  });
});
