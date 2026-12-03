import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Lock, FileText } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { interviewAPI, feedbackAPI } from '../../services/api';

const RUBRIC = [
  {
    key: 'technicalKnowledge',
    label: '1. Technical Knowledge',
    max: 30,
    desc: 'Depth in core stack, architecture & fundamentals',
  },
  {
    key: 'problemSolving',
    label: '2. Problem Solving',
    max: 25,
    desc: 'Edge-case reasoning, complexity & decomposition',
  },
  {
    key: 'communication',
    label: '3. Communication',
    max: 20,
    desc: 'Clarity, articulation of trade-offs & listening',
  },
  {
    key: 'practicalSkills',
    label: '4. Practical Skills',
    max: 15,
    desc: 'Code quality, testing & production readiness',
  },
  {
    key: 'confidenceAndApproach',
    label: '5. Confidence & Approach',
    max: 10,
    desc: 'Composure, ownership & structured thinking',
  },
];

export default function RecruiterScorecardPage() {
  const { interviewId } = useParams();
  const location = useLocation();
  const [interview, setInterview] = useState(location.state?.interview || null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [scores, setScores] = useState({
    technicalKnowledge: 24,
    problemSolving: 20,
    communication: 16,
    practicalSkills: 12,
    confidenceAndApproach: 8,
  });
  const [recommendation, setRecommendation] = useState('Hire');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        let iv = interview;
        if (!iv) {
          const { data } = await interviewAPI.getMy();
          iv = (data.data || []).find((i) => i._id === interviewId) || null;
          setInterview(iv);
        }
        if (iv?.application?._id) {
          const fbRes = await feedbackAPI.getByApplication(iv.application._id);
          setHistory(fbRes.data.data || []);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [interviewId]);

  const totalScore =
    Number(scores.technicalKnowledge) +
    Number(scores.problemSolving) +
    Number(scores.communication) +
    Number(scores.practicalSkills) +
    Number(scores.confidenceAndApproach);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: '', text: '' });
    try {
      await feedbackAPI.submit({
        interviewId,
        scores,
        recommendation,
        remarks,
      });
      setMsg({ type: 'success', text: '100-pt Scorecard submitted and locked!' });
      if (interview?.application?._id) {
        const fbRes = await feedbackAPI.getByApplication(interview.application._id);
        setHistory(fbRes.data.data || []);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <RecruiterShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading evaluation workspace..." />
        </div>
      </RecruiterShell>
    );
  }

  return (
    <RecruiterShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/recruiter/interviews"
              className="hs-btn-secondary h-8 px-3 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Live Scorecard — {interview?.candidate?.name || 'Candidate'} ({interview?.roundTitle})
            </h1>
          </div>
          <div className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-display text-sm font-bold tabular-nums shadow-sm">
            {totalScore} / 100
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {/* Left Pane: Candidate Resume Viewer */}
          <div className="hs-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <FileText className="w-4 h-4 text-indigo-600" />
                Candidate Resume Preview
              </div>
              {interview?.application?.resume?.url && (
                <a
                  href={interview.application.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
                >
                  Open PDF
                </a>
              )}
            </div>
            {interview?.application?.resume?.url ? (
              <iframe
                src={interview.application.resume.url}
                title="Candidate Resume"
                className="w-full h-[640px] border border-slate-200 rounded-xl"
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                Resume PDF preview unavailable.
              </div>
            )}
          </div>

          {/* Right Pane: 100-pt Scorecard Rubric */}
          <div className="space-y-5">
            <form onSubmit={handleSubmit} className="hs-card p-6 space-y-4">
              {msg.text && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-medium border ${
                    msg.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {RUBRIC.map((item) => (
                <div
                  key={item.key}
                  className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold tabular-nums shrink-0">
                      {scores[item.key]} / {item.max}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={item.max}
                    value={scores[item.key]}
                    onChange={(e) =>
                      setScores((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                    }
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-2">
                  Recommendation
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Strong Hire', 'Hire', 'Hold', 'No Hire'].map((rec) => (
                    <button
                      key={rec}
                      type="button"
                      onClick={() => setRecommendation(rec)}
                      className={`h-9 rounded-xl text-xs font-semibold border transition-all ${
                        recommendation === rec
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {rec}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Qualitative Evaluation Remarks
                </label>
                <textarea
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Summarize strengths, growth areas, and calibration notes..."
                  className="hs-textarea"
                />
              </div>

              <button type="submit" disabled={submitting} className="hs-btn-primary w-full h-10 text-sm">
                <Lock className="w-4 h-4" />
                {submitting ? 'Submitting...' : `Submit Final Evaluation (${totalScore}/100)`}
              </button>
            </form>

            {history.length > 0 && (
              <div className="hs-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Submitted Round Scorecards ({history.length})
                </h2>
                {history.map((fb) => (
                  <div
                    key={fb._id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {fb.interview?.roundTitle} • {fb.interviewer?.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-indigo-700 tabular-nums">
                          {fb.totalScore}/100
                        </span>
                        <StatusBadge status={fb.recommendation} />
                      </div>
                    </div>
                    {fb.remarks && <p className="text-slate-600">{fb.remarks}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </RecruiterShell>
  );
}
