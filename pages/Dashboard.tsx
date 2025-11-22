import React from 'react';
import { AnalysisResult, Message } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, AlertTriangle, Brain, Activity } from 'lucide-react';
import { EmergencyBanner } from '../components/EmergencyBanner';
import LIWCAnalysis from '../components/LIWCAnalysis';
import { MOCK_ALERT_HISTORY } from '../constants';
import { LIWCAnalysisResult } from '../services/liwc';

interface DashboardProps {
  analysis: AnalysisResult | null;
  history: Message[];
  onLiwcAnalysisComplete?: (result: LIWCAnalysisResult) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ analysis, history, onLiwcAnalysisComplete }) => {
  const [liwcRecommendation, setLiwcRecommendation] = React.useState<{ is_recommended: boolean; reason: string | null } | null>(null);

  if (!analysis) return <div className="p-8 text-center text-slate-500">No analysis data available yet.</div>;

  // Calculate time-based sentiment roughly from history (simulated for visuals)
  // In a real app, we would run analysis per message or chunk
  const chartData = [
    { name: 'Tone', value: analysis.emotionalTone, full: 100 },
    { name: 'Auth', value: analysis.authenticity, full: 100 },
    { name: 'Logic', value: analysis.analytical, full: 100 },
  ];

  const radarData = [
    { subject: 'Positivity', A: analysis.sentimentScore > 0 ? analysis.sentimentScore : 0, fullMark: 100 },
    { subject: 'Authenticity', A: analysis.authenticity, fullMark: 100 },
    { subject: 'Analytics', A: analysis.analytical, fullMark: 100 },
    { subject: 'Emotional', A: analysis.emotionalTone, fullMark: 100 },
    { subject: 'Negativity', A: analysis.sentimentScore < 0 ? Math.abs(analysis.sentimentScore) : 0, fullMark: 100 },
  ];

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'low': return 'bg-emerald-100 text-emerald-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'critical': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // Logic to determine if we show the specific counselor
  // 1. Filter alerts within last 3 days (72 hours)
  const threeDaysAgo = Date.now() - (1000 * 60 * 60 * 72);
  const recentAlertCount = MOCK_ALERT_HISTORY.filter(timestamp => timestamp > threeDaysAgo).length;

  // 2. Condition: > 5 alerts in 3 days OR current analysis is critical/high
  // UPDATED: Show specific counselor ONLY if LIWC analysis recommends it
  const showSpecificCounselor = liwcRecommendation?.is_recommended === true;
  const showStandardSupport = !showSpecificCounselor && (analysis.severity === 'high' || analysis.severity === 'critical');

  return (
    <div className="p-6 bg-slate-50 min-h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Emergency / Support Section */}
        {showSpecificCounselor && (
          <EmergencyBanner
            title="Urgent: Multiple Alerts Detected"
            message="We've noticed a pattern of high distress signals (more than 5 in the last 3 days). We strongly recommend connecting with our dedicated local counselor, Anna Jogie."
            contactName="Anna Jogie"
            phone="+91 6374 838 942"
          />
        )}

        {showStandardSupport && (
          <EmergencyBanner />
        )}

        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Risk Severity</p>
                <h3 className="text-2xl font-bold mt-1 capitalize">{analysis.severity}</h3>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getSeverityColor(analysis.severity)}`}>
                {analysis.severity}
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">Based on last 6 hours</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Emotional Tone</p>
                <h3 className="text-2xl font-bold mt-1 text-slate-800">{analysis.emotionalTone}/100</h3>
              </div>
              <TrendingUp className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full" style={{ width: `${analysis.emotionalTone}%` }}></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Authenticity</p>
                <h3 className="text-2xl font-bold mt-1 text-slate-800">{analysis.authenticity}/100</h3>
              </div>
              <Brain className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${analysis.authenticity}%` }}></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 font-medium">Analysis Count</p>
                <h3 className="text-2xl font-bold mt-1 text-slate-800">{history.length}</h3>
              </div>
              <Activity className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-xs text-slate-400 mt-4">Messages analyzed</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* AI Summary */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 mb-4">AI Agent Assessment</h2>
            <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-100">
              <p className="text-indigo-900 leading-relaxed">
                {analysis.summary}
              </p>
            </div>
            {analysis.flaggedKeywords.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  Detected Themes
                </h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.flaggedKeywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1 bg-orange-50 text-orange-700 text-xs rounded-full border border-orange-100">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Charts */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
            <h3 className="text-sm font-semibold text-slate-500 mb-4 w-full text-left">Psychometric Profile</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar name="User" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">LIWC Metric Breakdown</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#475569', fontSize: 12 }} width={50} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#4f46e5' : index === 1 ? '#10b981' : '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* LIWC Analysis Section */}
          <div className="lg:col-span-3">
            <LIWCAnalysis onAnalysisComplete={(result) => {
              if (result.predictions && result.predictions.clinical_referral) {
                setLiwcRecommendation(result.predictions.clinical_referral);
              }
              if (onLiwcAnalysisComplete) {
                onLiwcAnalysisComplete(result);
              }
            }} />
          </div>
        </div>
      </div>
    </div>
  );
};