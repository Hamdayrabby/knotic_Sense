import { Loader2 } from 'lucide-react';
import ScoreGauge from '../job-details/ScoreGauge';

const AtsReadiness = ({ analysisData, handleCalculateScore, isCalculating }) => {
    return (
        <section>
            <h3 className="eyebrow mb-4">ATS readiness</h3>

            {analysisData ? (
                <div className="flex flex-col items-center">
                    <ScoreGauge score={analysisData.overallScore || 0} size="lg" />
                    <div className="mt-4 text-center">
                        <p className="text-sm font-medium text-knotic-text">{analysisData.quality?.level || 'Assessment complete'}</p>
                        {analysisData.quality?.description && (
                            <p className="text-xs text-knotic-muted mt-1 leading-relaxed max-w-[240px]">{analysisData.quality.description}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-px bg-knotic-border rounded-lg border border-knotic-border overflow-hidden w-full mt-6">
                        <div className="bg-knotic-bg px-3 py-2.5 text-center">
                            <p className="eyebrow !tracking-normal mb-0.5">Completeness</p>
                            <p className="text-sm font-semibold tabular-nums text-knotic-text">{analysisData.scoreBreakdown?.completeness}%</p>
                        </div>
                        <div className="bg-knotic-bg px-3 py-2.5 text-center">
                            <p className="eyebrow !tracking-normal mb-0.5">Keywords</p>
                            <p className="text-sm font-semibold tabular-nums text-knotic-text">{analysisData.scoreBreakdown?.keywordRichness}%</p>
                        </div>
                    </div>

                    <button
                        onClick={() => handleCalculateScore()}
                        disabled={isCalculating}
                        className="btn-secondary btn-sm w-full mt-4"
                    >
                        {isCalculating ? 'Recalculating…' : 'Refresh analysis'}
                    </button>
                </div>
            ) : (
                <div>
                    <p className="text-[13px] text-knotic-muted mb-4 leading-relaxed">
                        Run the analysis to get an ATS-readiness score for your resume.
                    </p>
                    <button
                        onClick={() => handleCalculateScore()}
                        disabled={isCalculating}
                        className="btn-primary w-full"
                    >
                        {isCalculating ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Analyzing…
                            </>
                        ) : (
                            'Run diagnostics'
                        )}
                    </button>
                </div>
            )}
        </section>
    );
};

export default AtsReadiness;
