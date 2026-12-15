const logger = require('../Utils/logger');
const { generateCompletion } = require('./aiClient');

/**
 * Extract JSON from LLM response (handles markdown backticks)
 */
const extractJSON = (text) => {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
        return jsonMatch[1].trim();
    }
    return text.trim();
};

/**
 * Calculate star rating from percentage score
 */
const calculateStarRating = (scoreBreakdown) => {
    const { skills, experience, education, quality, formatting } = scoreBreakdown;
    const stars = (
        ((skills || 0) / 100) * 1.0 +
        ((experience || 0) / 100) * 1.0 +
        ((education || 0) / 100) * 1.0 +
        ((quality || 0) / 100) * 1.0 +
        ((formatting || 0) / 100) * 1.0
    );
    return Math.round(stars * 10) / 10;
};

/**
 * Determine visibility zone from score (calibrated for realistic distribution)
 */
const getVisibilityZone = (score) => {
    if (score >= 80) return { zone: 'Excellent', description: 'Top-tier match — very high recruiter visibility' };
    if (score >= 65) return { zone: 'Strong', description: 'Competitive match — likely to pass ATS filters' };
    if (score >= 50) return { zone: 'Moderate', description: 'Borderline — may pass depending on applicant pool' };
    if (score >= 35) return { zone: 'Weak', description: 'Below average — significant gaps to address' };
    return { zone: 'Low', description: 'Poor match — major alignment issues with this role' };
};

/**
 * Deterministic qualitative fallback when AI providers are unavailable.
 */
const buildDeterministicMatchFeedback = (scoreMetrics) => {
    const matched = (scoreMetrics.matchedKeywords || []).map((k) => k.keyword).filter(Boolean);
    const missing = scoreMetrics.missingKeywords || [];

    const strengths = matched.length > 0
        ? [`Matched ${matched.length} target skills from the job description: ${matched.slice(0, 8).join(', ')}.`]
        : ['Resume structure parsed cleanly against the deterministic ATS scoring engine.'];

    const improvements = missing.length > 0
        ? [
              `Add evidence of missing skills where truthful: ${missing.slice(0, 8).join(', ')}.`,
              'Rewrite experience bullets using the Google XYZ formula ("Accomplished [X] as measured by [Y], by doing [Z]") to highlight measurable impact.',
          ]
        : ['Quantify more project and work bullets with concrete percentages, latency, or scale metrics.'];

    const reasoning = `Deterministic ATS score is ${scoreMetrics.totalScore}/100 (${matched.length} matched skills, ${missing.length} missing skills). Configure GEMINI_API_KEY, GROQ_API_KEY, or active HuggingFace credits for AI-generated bullet rewrites.`;

    return { phrasingSuggestions: [], strengths, improvements, reasoning };
};

/**
 * Generate qualitative LLM feedback based on deterministic match scores
 */
const generateMatchFeedback = async (resumeStructured, jobDescription, scoreMetrics) => {
    const matchPrompt = `
You are an Expert ATS AI Advisory Layer. A deterministic JavaScript backend engine has already scored a candidate's resume against a job description.
Your task is ONLY to provide qualitative, strategic feedback based STRICTLY on the engine's hard metrics. Do not recalculate scores.

DETERMINISTIC METRICS (DO NOT RECALCULATE):
- Total Score: ${scoreMetrics.totalScore}/100
- Missing Critical Skills: ${JSON.stringify(scoreMetrics.missingKeywords)}
- Matched Skills: ${JSON.stringify((scoreMetrics.matchedKeywords || []).map(k => k.keyword))}

CANDIDATE RESUME:
${JSON.stringify(resumeStructured, null, 2)}

JOB DESCRIPTION:
"${jobDescription}"

TASK:
1. 'phrasingSuggestions': Identify 1-3 bullet points in the resume that could be rewritten to better target the JD (prefer Google XYZ impact format).
2. 'strengths': Write 2-3 DETAILED paragraphs explaining the candidate's strongest alignments with the role.
3. 'improvements': Write 2-3 DETAILED paragraphs with actionable advice on how to address the 'Missing Critical Skills' or formatting gaps.
4. 'reasoning': Write a comprehensive 3-5 sentence professional summary evaluating their overall fit based on the deterministic metrics.

RULES:
- Trust the Deterministic Metrics perfectly. Do not claim a skill is matched if it is in the Missing list.
- Do not output scores or math.
- Output ONLY valid JSON, no markdown.

OUTPUT JSON SCHEMA:
{
  "phrasingSuggestions": [
    { "current": "String", "suggested": "String", "reason": "String" }
  ],
  "strengths": ["String (Detailed paragraph)"],
  "improvements": ["String (Detailed actionable paragraph)"],
  "reasoning": "String (Comprehensive summary paragraph)"
}
`;

    let parsed = { phrasingSuggestions: [], strengths: [], improvements: [], reasoning: '' };
    let modelUsed = 'deterministic-fallback';

    try {
        const { text, provider, model } = await generateCompletion(matchPrompt, { maxTokens: 4000 });
        modelUsed = `${provider}/${model}`;
        const cleanJSON = extractJSON(text);
        try {
            parsed = JSON.parse(cleanJSON);
        } catch (e) {
            logger.error({ err: e }, 'Failed to parse LLM Feedback. Using deterministic fallback.');
            parsed = buildDeterministicMatchFeedback(scoreMetrics);
            modelUsed = 'deterministic-fallback';
        }
    } catch (error) {
        logger.warn({ err: error.message }, 'AI Job Matcher unavailable, using deterministic fallback');
        parsed = buildDeterministicMatchFeedback(scoreMetrics);
    }

    const starRating = calculateStarRating({
        skills: scoreMetrics.scoreBreakdown.skills || 0,
        experience: scoreMetrics.scoreBreakdown.experience || 0,
        education: scoreMetrics.scoreBreakdown.education || 0,
        quality: scoreMetrics.scoreBreakdown.quality || 0,
        formatting: scoreMetrics.scoreBreakdown.formatting || 0,
    });

    const visibility = getVisibilityZone(scoreMetrics.totalScore);
    const roboticFlag = scoreMetrics.roboticFlag || false;

    return {
        score: scoreMetrics.totalScore,
        starRating,
        visibility,
        scoreBreakdown: scoreMetrics.scoreBreakdown || {},
        matchedKeywords: scoreMetrics.matchedKeywords || [],
        missingKeywords: scoreMetrics.missingKeywords || [],
        roboticFlag,
        roboticAdvice: roboticFlag
            ? 'Your resume appears over-optimized. Consider making the language more natural to pass human review.'
            : null,
        phrasingSuggestions: parsed.phrasingSuggestions || [],
        strengths: parsed.strengths || [],
        improvements: parsed.improvements || [],
        reasoning: parsed.reasoning || '',
        modelUsed,
    };
};

module.exports = { generateMatchFeedback };
