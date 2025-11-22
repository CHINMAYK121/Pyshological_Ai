import axios from 'axios';

const API_URL = 'http://localhost:8000';

export interface LIWCAnalysisResult {
    liwc_summary: any;
    patterns: any;
    insights: any;
    predictions: {
        clinical_referral?: {
            is_recommended: boolean;
            reason: string | null;
            urgency: string;
        };
        [key: string]: any;
    };
    final_profile: string;
}

export const analyzeText = async (
    text: string,
    questionnaire: any = {},
    depth: string = 'standard'
): Promise<LIWCAnalysisResult> => {
    try {
        const response = await axios.post(`${API_URL}/analyze`, {
            text_input: text,
            questionnaire_responses: questionnaire,
            profiling_depth: depth,
        });
        return response.data;
    } catch (error) {
        console.error('Error analyzing text:', error);
        throw error;
    }
};
