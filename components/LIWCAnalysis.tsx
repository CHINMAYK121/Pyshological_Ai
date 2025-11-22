import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { analyzeText, LIWCAnalysisResult } from '../services/liwc';
import { Loader2 } from 'lucide-react';

interface LIWCAnalysisProps {
    onAnalysisComplete?: (result: LIWCAnalysisResult) => void;
}

const LIWCAnalysis: React.FC<LIWCAnalysisProps> = ({ onAnalysisComplete }) => {
    const [text, setText] = useState('');
    const [result, setResult] = useState<LIWCAnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!text.trim()) return;

        setLoading(true);
        setError(null);
        try {
            const data = await analyzeText(text);
            setResult(data);
            if (onAnalysisComplete) {
                onAnalysisComplete(data);
            }
        } catch (err) {
            setError('Failed to analyze text. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Psychological Profiling (LIWC)</h2>

            <div className="mb-4">
                <textarea
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    rows={6}
                    placeholder="Enter text for psychological analysis..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
            </div>

            <div className="mb-6">
                <button
                    onClick={handleAnalyze}
                    disabled={loading || !text.trim()}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                        </>
                    ) : (
                        'Generate Profile'
                    )}
                </button>
            </div>

            {error && (
                <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-md dark:bg-red-900/30 dark:text-red-400">
                    {error}
                </div>
            )}

            {result && (
                <div className="prose dark:prose-invert max-w-none bg-gray-50 dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                    <ReactMarkdown>{result.final_profile}</ReactMarkdown>
                </div>
            )}
        </div>
    );
};

export default LIWCAnalysis;
