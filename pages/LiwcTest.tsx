import React, { useState, useEffect } from 'react';
import { PenTool, Loader2, ChevronRight, Check } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AnalysisResult, AssessmentQuestion, AssessmentAnswer } from '../types';
import { ASSESSMENT_QUESTIONS } from '../constants';

interface LiwcTestProps {
  onComplete: (result: AnalysisResult, answers: AssessmentAnswer[]) => void;
}

export const LiwcTest: React.FC<LiwcTestProps> = ({ onComplete }) => {
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  useEffect(() => {
    // Shuffle and pick questions. The dataset has 10 unique ones. 
    // We utilize the dataset as is. If we wanted 20, we would need duplicates or more data.
    // For good UX, we use the 10 unique high-quality questions.
    const shuffled = [...ASSESSMENT_QUESTIONS].sort(() => 0.5 - Math.random());
    setQuestions(shuffled);
  }, []);

  const handleOptionSelect = (option: string) => {
    setSelectedOption(option);
    // Auto-advance after small delay for better UX
    setTimeout(() => {
      handleNext(option);
    }, 400);
  };

  const handleNext = (option = selectedOption) => {
    if (!option) return;

    const currentQ = questions[currentQuestionIdx];
    const newAnswers = [...answers, {
      questionId: currentQ.id,
      question: currentQ.question,
      answer: option
    }];
    
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      submitAssessment(newAnswers);
    }
  };

  const submitAssessment = async (finalAnswers: AssessmentAnswer[]) => {
    setIsAnalyzing(true);
    try {
      const result = await geminiService.analyzeAssessment(finalAnswers);
      onComplete(result, finalAnswers);
    } catch (e) {
      console.error("Analysis failed", e);
      setIsAnalyzing(false);
      // Proceed with mock data if failure, handled in service
    }
  };

  if (questions.length === 0) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

  const currentQuestion = questions[currentQuestionIdx];
  const progress = ((currentQuestionIdx + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl overflow-hidden transition-all duration-300">
        
        {/* Progress Bar */}
        <div className="bg-slate-100 h-2 w-full">
          <div 
            className="bg-indigo-600 h-full transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }} 
          />
        </div>

        {isAnalyzing ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-6">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-200 rounded-full animate-ping opacity-25"></div>
              <div className="bg-indigo-100 p-4 rounded-full">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Generating Baseline Profile</h3>
              <p className="text-slate-500 mt-2 max-w-sm">
                MindSight AI is analyzing your responses to calibrate your personal support agent...
              </p>
            </div>
          </div>
        ) : (
          <div className="p-8 md:p-10">
            <div className="mb-8 flex justify-between items-center text-sm text-slate-400 font-medium tracking-wide uppercase">
              <span>Question {currentQuestionIdx + 1} of {questions.length}</span>
              <span>Baseline Assessment</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-8 leading-tight">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(option)}
                  className={`w-full p-5 rounded-2xl text-left border-2 transition-all duration-200 flex items-center justify-between group
                    ${selectedOption === option 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md transform scale-[1.01]' 
                      : 'border-slate-100 bg-white text-slate-600 hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                >
                  <span className="font-medium text-lg">{option}</span>
                  {selectedOption === option && (
                    <div className="bg-indigo-600 rounded-full p-1 animate-in zoom-in duration-200">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  {selectedOption !== option && (
                    <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-indigo-300 transition-colors" />
                  )}
                </button>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
               {/* Hidden 'Skip' or simplified navigation could go here, but strictly answering is better for baseline */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};