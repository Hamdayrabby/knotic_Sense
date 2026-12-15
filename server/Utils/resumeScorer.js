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
 * Determine quality level from score
 */
const getQualityLevel = (score) => {
    if (score >= 90) return { level: 'Excellent', description: 'Resume is well-optimized and ATS-ready' };
    if (score >= 75) return { level: 'Good', description: 'Strong resume with minor improvements needed' };
    if (score >= 60) return { level: 'Fair', description: 'Resume needs some work to pass ATS filters' };
    return { level: 'Needs Work', description: 'Significant improvements required for ATS compatibility' };
};

/**
 * Deterministic fallback scorer when external AI providers are unavailable or out of credits.
 * Evaluates completeness, quantified XYZ impact, action verbs, and structure.
 */
const buildDeterministicResumeScore = (resumeStructured = {}) => {
    const exp = Array.isArray(resumeStructured.experience) ? resumeStructured.experience : [];
    const edu = Array.isArray(resumeStructured.education) ? resumeStructured.education : [];
    const proj = Array.isArray(resumeStructured.projects) ? resumeStructured.projects : [];
    const rawSkills = resumeStructured.skills;
    const skillCount = Array.isArray(rawSkills)
        ? rawSkills.length
        : rawSkills && typeof rawSkills === 'object'
            ? Object.values(rawSkills).flat().length
            : 0;

    const bullets = [
        ...exp.flatMap((e) => (Array.isArray(e.details) ? e.details : [])),
        ...proj.flatMap((p) => (Array.isArray(p.description) ? p.description : [])),
    ];

    const metricRegex = /(\d+%|\$\d+|\d+x|\b\d{2,}\b)/i;
    const actionVerbRegex = /^(led|built|architected|designed|implemented|scaled|reduced|increased|improved|automated|launched|optimized|created|developed|migrated)/i;

    const quantifiedCount = bullets.filter((b) => metricRegex.test(String(b))).length;
    const actionVerbCount = bullets.filter((b) => actionVerbRegex.test(String(b).trim())).length;

    let completeness = 20;
    if (resumeStructured.candidate?.email || resumeStructured.personalInfo?.email) completeness += 15;
    if (resumeStructured.summary) completeness += 15;
    if (exp.length > 0) completeness += 20;
    if (edu.length > 0) completeness += 15;
    if (skillCount >= 5) completeness += 15;
    completeness = Math.min(100, completeness);

    const keywordRichness = Math.min(
        100,
        25 +
            Math.min(30, skillCount * 2) +
            Math.min(25, quantifiedCount * 8) +
            Math.min(20, actionVerbCount * 5)
    );

    let formatQuality = 40;
    if (exp.length > 0 && exp.every((e) => e.duration)) formatQuality += 20;
    if (bullets.length >= 3) formatQuality += 20;
    if (edu.length > 0) formatQuality += 20;
    formatQuality = Math.min(100, formatQuality);

    const atsReadiness = Math.round(completeness * 0.4 + keywordRichness * 0.4 + formatQuality * 0.2);
    const overallScore = Math.round(
        completeness * 0.25 + keywordRichness * 0.35 + formatQuality * 0.2 + atsReadiness * 0.2
    );

    const strengths = [];
    if (exp.length > 0) {
        strengths.push(`Includes ${exp.length} work experience ${exp.length === 1 ? 'entry' : 'entries'} with structured role history.`);
    }
    if (skillCount > 0) {
        strengths.push(`Lists ${skillCount} technical/domain skills for ATS indexing.`);
    }
    if (quantifiedCount > 0) {
        strengths.push(`Contains ${quantifiedCount} quantified bullet ${quantifiedCount === 1 ? 'point' : 'points'} demonstrating measurable impact.`);
    }
    if (strengths.length === 0) {
        strengths.push('Basic resume structure parsed and ready for targeted improvements.');
    }

    const improvements = [];
    if (quantifiedCount < 3) {
        improvements.push('Add measurable outcomes using the Google XYZ format ("Accomplished [X] as measured by [Y], by doing [Z]") with percentages, latency, or revenue numbers.');
    }
    if (!resumeStructured.summary) {
        improvements.push('Add a concise 2-3 sentence professional summary highlighting target role, years of experience, and core stack.');
    }
    if (skillCount < 8) {
        improvements.push('Expand your skills section with specific frameworks, databases, cloud tools, and testing/CI-CD technologies you have used.');
    }

    return {
        overallScore,
        quality: getQualityLevel(overallScore),
        scoreBreakdown: {
            completeness,
            keywordRichness,
            formatQuality,
            atsReadiness,
        },
        suggestedJobs: [],
        strengths,
        improvements,
        summary: `Deterministic rubric evaluation completed (${exp.length} experience entries, ${proj.length} projects, ${skillCount} skills, ${quantifiedCount} quantified bullets). Configure GEMINI_API_KEY, GROQ_API_KEY, or active HuggingFace credits for full AI narrative feedback.`,
        modelUsed: 'deterministic-fallback',
    };
};

/**
 * Score resume for general ATS readiness (WITHOUT Job Description)
 * Uses modern tech-company rubric (XYZ impact, semantic depth, ownership, ATS structure).
 * @param {Object} resumeStructured - Parsed resume JSON
 * @returns {Promise<Object>} ATS quality assessment
 */
const scoreResume = async (resumeStructured) => {
    const scorePrompt = `
You are a STRICT Resume Quality Assessor calibrated to modern tech-company hiring standards (Google XYZ impact, semantic depth, ownership signals, and ATS parsability). Evaluate this resume for GENERAL ATS readiness without any specific job description.

CRITICAL CALIBRATION RULES:
- You MUST score honestly. Most resumes should score between 40-70.
- A score above 80 is RARE and reserved for exceptional resumes with quantified achievements (XYZ format), strong ownership verbs, and clean structure.
- A score below 40 indicates significant structural or content problems.
- Do NOT be generous. Real ATS and engineering screening reject ~75% of applications.

RESUME DATA:
${JSON.stringify(resumeStructured, null, 2)}

SCORING RUBRIC (follow strictly):

1. COMPLETENESS (0-100):
   - 90-100: All sections present (contact, summary, education, experience, skills, projects/certs), rich detail
   - 70-89: Most sections present, minor gaps (e.g., no summary or no projects)
   - 50-69: Missing 1-2 important sections or very thin content
   - 30-49: Bare minimum content, multiple missing sections
   - 0-29: Severely incomplete, barely parseable

2. KEYWORD RICHNESS & IMPACT (0-100):
   - 90-100: Extensive quantified achievements (%, $, latency, scale), strong ownership verbs (architected, led, scaled, reduced), specific technologies in context
   - 70-89: Some quantification, decent action verbs, industry terms present
   - 50-69: Generic descriptions, few numbers, mostly passive voice ("responsible for", "worked on")
   - 30-49: Vague language ("helped with"), no metrics
   - 0-29: No meaningful professional language

3. FORMAT QUALITY (0-100):
   - 90-100: Consistent date formats, clear headers, well-structured bullets (3-5 per role), proper contact info
   - 70-89: Mostly consistent, minor formatting issues
   - 50-69: Inconsistent dates, thin bullets, some structural problems
   - 30-49: Poor structure, missing dates, hard to parse
   - 0-29: No clear structure

4. OVERALL ATS READINESS (0-100):
   - Average of above, adjusted for overall impression
   - A freshly graduated student with projects but no work experience: expect 45-60
   - An experienced professional with quantified achievements: expect 65-80
   - Only truly exceptional resumes with metrics-driven content reach 85+

CALIBRATION ANCHORS (use these as reference):
- Score 30: A resume with just a name, email, and a list of 5 skills. No experience, no projects, no education details.
- Score 50: A typical fresh graduate resume with education, a skills list, 1-2 projects with basic descriptions, no quantified achievements.
- Score 70: A mid-career professional with 3+ roles, some quantified bullets ("increased sales by 15%"), proper formatting, a summary section.
- Score 90: An exceptional resume with consistent metrics in every bullet ("reduced latency by 40%, saving $2M annually"), strong action verbs throughout, comprehensive skills, certifications, and flawless formatting.

TASK:
1. Score each criterion (0-100) using the rubric above
2. Calculate overall score (weighted average: completeness 25%, keyword richness 35%, format quality 20%, ATS readiness 20%)
3. Suggest 1-3 job roles that match this profile (ANY industry)
4. List top 3 strengths (CRITICAL: Write DETAILED, 2-3 sentence explanations for each strength based on explicit facts present in the data. Do not assume or guess abilities.)
5. List top 3 actionable improvements (Give specific, actionable advice in detailed 2-3 sentence paragraphs on how to fix formatting or content, including XYZ metric rewrites where missing.)
6. Write a comprehensive 3-5 sentence professional summary (CRITICAL: Do not hallucinate. Summarize ONLY what is written in the data.)

RULES:
- Be industry-agnostic (works for tech, healthcare, finance, creative, trades, etc.)
- Base assessment on resume QUALITY, not field-specific requirements
- STRICT GROUNDING: If a skill is not in the JSON, they do not have it. Do not invent strengths.
- The overall score MUST be the weighted average, not an arbitrary number
- Output ONLY valid JSON

OUTPUT JSON SCHEMA:
{
  "overallScore": Number (0-100),
  "scoreBreakdown": {
    "completeness": Number (0-100),
    "keywordRichness": Number (0-100),
    "formatQuality": Number (0-100),
    "atsReadiness": Number (0-100)
  },
  "suggestedJobs": ["String"],
  "strengths": ["String (Detailed paragraph)"],
  "improvements": ["String (Detailed actionable paragraph)"],
  "summary": "String (Comprehensive summary paragraph)"
}

Output the JSON object ONLY.
`;

    try {
        const { text, provider, model } = await generateCompletion(scorePrompt, { maxTokens: 4000 });
        const cleanJSON = extractJSON(text);
        const parsed = JSON.parse(cleanJSON);

        if (typeof parsed.overallScore !== 'number') {
            throw new Error('Invalid response structure');
        }

        const quality = getQualityLevel(parsed.overallScore);

        return {
            overallScore: parsed.overallScore,
            quality,
            scoreBreakdown: parsed.scoreBreakdown || {},
            suggestedJobs: parsed.suggestedJobs || [],
            strengths: parsed.strengths || [],
            improvements: parsed.improvements || [],
            summary: parsed.summary || '',
            modelUsed: `${provider}/${model}`,
        };
    } catch (error) {
        logger.warn({ err: error.message }, 'AI Resume Scorer unavailable, using deterministic fallback');
        return buildDeterministicResumeScore(resumeStructured);
    }
};

module.exports = { scoreResume };
