from typing import TypedDict, Annotated, List, Literal, Dict, Any
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langgraph.graph import StateGraph, END, MessagesState
from langgraph.checkpoint.memory import MemorySaver
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from datetime import datetime
import os
import json
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()
load_dotenv(".env.local")

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allow React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================================================================
# LLM CONFIGURATION
# =============================================================================

# Initialize Groq LLM
llm = ChatGroq(
    model="llama-3.3-70b-versatile",    # Updated to a known valid model name for Groq
    temperature=0.3,
    groq_api_key=os.getenv("GROQ_API_KEY")
)


# =============================================================================
# STATE DEFINITION
# =============================================================================

class LIWCProfilingState(TypedDict):
    """
    State for LIWC-style psychological profiling.
    """
    messages: List[BaseMessage]
    text_input: str
    questionnaire_responses: Dict[str, Any]
    profiling_depth: str
    liwc_summary: Dict[str, Any]
    patterns: Dict[str, Any]
    insights: Dict[str, Any]
    predictions: Dict[str, Any]
    final_profile: str


# =============================================================================
# HELPER: SAFE JSON PARSING
# =============================================================================

def parse_json_safely(raw: str) -> Dict[str, Any]:
    raw = raw.strip()
    try:
        start = raw.index("{")
        end = raw.rindex("}") + 1
        candidate = raw[start:end]
    except ValueError:
        candidate = raw

    try:
        return json.loads(candidate)
    except Exception:
        return {"raw_text": raw}


# =============================================================================
# AGENT NODES
# =============================================================================

def liwc_analyzer_node(state: LIWCProfilingState) -> Dict:
    text_input = state.get("text_input", "") or ""
    questionnaire = state.get("questionnaire_responses", {}) or {}
    truncated_text = text_input[:4000]
    truncated_questionnaire = json.dumps(questionnaire)[:2000]

    prompt = f"""
You are acting as a LIWC-style linguistic analysis engine.

INPUT TEXT (may be truncated):
\"\"\"{truncated_text}\"\"\"

QUESTIONNAIRE RESPONSES (may be truncated):
{truncated_questionnaire}

TASK:
Perform a LIWC-like analysis and return a **single JSON object only**, with NO extra text.
This is **not** a clinical diagnosis. Only describe indicators and linguistic patterns.

The JSON MUST have this structure (use null or [] for missing data):

{{
  "psychological_processes": {{
    "affective": {{
      "positive_emotion_pct": float,
      "negative_emotion_pct": float,
      "anxiety_pct": float,
      "anger_pct": float,
      "sadness_pct": float
    }},
    "cognitive": {{
      "insight_pct": float,
      "causation_pct": float,
      "discrepancy_pct": float,
      "tentative_pct": float,
      "certainty_pct": float
    }},
    "social": {{
      "family_pct": float,
      "friends_pct": float,
      "social_words_pct": float
    }},
    "perceptual": {{
      "see_pct": float,
      "hear_pct": float,
      "feel_pct": float
    }},
    "biological": {{
      "body_pct": float,
      "health_pct": float,
      "ingestion_pct": float
    }}
  }},
  "personal_concerns": {{
    "work_pct": float,
    "achievement_pct": float,
    "leisure_pct": float,
    "home_pct": float,
    "money_pct": float,
    "religion_pct": float,
    "death_pct": float
  }},
  "linguistic_dimensions": {{
    "word_count": int,
    "analytic_thinking_score": float,
    "clout_score": float,
    "authenticity_score": float,
    "emotional_tone_score": float,
    "pronouns": {{
      "i_pct": float,
      "we_pct": float,
      "you_pct": float,
      "they_pct": float
    }},
    "function_words": {{
      "articles_pct": float,
      "prepositions_pct": float,
      "aux_verbs_pct": float
    }}
  }},
  "grammar_syntax": {{
    "verbs_pct": float,
    "adjectives_pct": float,
    "comparisons_pct": float,
    "interrogatives_pct": float,
    "numbers_pct": float,
    "quantifiers_pct": float
  }},
  "meta": {{
    "notes": "short summary of key patterns (1–3 sentences, non-clinical)",
    "warnings": "explicit reminder that this is not a diagnosis"
  }}
}}

Return ONLY this JSON.
"""
    response = llm.invoke([HumanMessage(content=prompt)])
    liwc_summary = parse_json_safely(response.content)
    msg = AIMessage(content="LIWC Analyzer: structured linguistic summary generated.")
    return {"liwc_summary": liwc_summary, "messages": [msg]}


def pattern_detective_node(state: LIWCProfilingState) -> Dict:
    liwc_summary = state.get("liwc_summary", {}) or {}
    liwc_snippet = json.dumps(liwc_summary)[:4000]

    prompt = f"""
You are a psychological pattern detection specialist working ONLY from
a LIWC-style linguistic summary. You are NOT providing diagnosis—only
describing language-based patterns and possible indicators.

LIWC SUMMARY (JSON, may be truncated):
{liwc_snippet}

TASK:
Return a SINGLE JSON object with **no extra text**, using this structure:

{{
  "cognitive_style": {{
    "analytic_vs_narrative": "short description",
    "abstract_vs_concrete": "short description",
    "certainty_vs_tentative": "short description",
    "key_evidence": ["bullet style evidence strings"]
  }},
  "emotional_patterns": {{
    "overall_affect_balance": "short description",
    "emotion_regulation_indicators": "short description",
    "emotional_stability_indicators": "short description",
    "key_evidence": ["bullet style evidence strings"]
  }},
  "social_orientation": {{
    "self_focus_level": "short description",
    "other_focus_level": "short description",
    "relationship_or_support_indicators": "short description",
    "key_evidence": ["bullet style evidence strings"]
  }},
  "personality_indicators": {{
    "big_five_style_hints": {{
      "openness": "low/medium/high (approx, non-diagnostic)",
      "conscientiousness": "low/medium/high",
      "extraversion": "low/medium/high",
      "agreeableness": "low/medium/high",
      "neuroticism": "low/medium/high"
    }},
    "coping_style": "short description",
    "defense_mechanism_hints": "short, non-clinical description",
    "key_evidence": ["bullet style evidence strings"]
  }},
  "mental_health_markers": {{
    "stress_indicators": "short description (non-diagnostic)",
    "anxiety_like_indicators": "short description (non-diagnostic)",
    "low_mood_like_indicators": "short description (non-diagnostic)",
    "resilience_factors": "short description",
    "key_evidence": ["bullet style evidence strings"],
    "explicit_disclaimer": "This is NOT a clinical diagnosis and cannot replace professional assessment."
  }},
  "meta": {{
    "summary": "2–3 sentence overview of main patterns",
    "limitations": "1–2 sentences about limitations of language-based inference"
  }}
}}

Return ONLY this JSON.
"""
    response = llm.invoke([HumanMessage(content=prompt)])
    patterns = parse_json_safely(response.content)
    msg = AIMessage(content="Pattern Detective: extracted structured psychological patterns.")
    return {"patterns": patterns, "messages": [msg]}


def insight_psychologist_node(state: LIWCProfilingState) -> Dict:
    liwc_summary = state.get("liwc_summary", {}) or {}
    patterns = state.get("patterns", {}) or {}
    depth = state.get("profiling_depth", "standard")
    liwc_snippet = json.dumps(liwc_summary)[:2000]
    pattern_snippet = json.dumps(patterns)[:3000]

    prompt = f"""
You are a psychologist summarizing **language-based** patterns into
high-level psychological insights. You are NOT diagnosing, only describing
tendencies and possible strengths/vulnerabilities.

PROFILING DEPTH: {depth}

LIWC SUMMARY (truncated JSON):
{liwc_snippet}

PATTERNS (truncated JSON):
{pattern_snippet}

TASK:
Return a SINGLE JSON object (no extra text) with:

{{
  "personality_profile": {{
    "core_traits": ["short bullet traits"],
    "strengths": ["short bullet strengths"],
    "vulnerabilities": ["short bullet vulnerabilities"],
    "interpersonal_style": "short paragraph"
  }},
  "cognitive_functioning": {{
    "thinking_patterns": "short paragraph",
    "decision_making_style": "short paragraph",
    "problem_solving_approach": "short paragraph"
  }},
  "emotional_intelligence": {{
    "self_awareness": "short description",
    "emotion_regulation": "short description",
    "empathy_and_social_awareness": "short description"
  }},
  "motivational_drivers": {{
    "core_values": ["short bullet values"],
    "achievement_orientation": "short description",
    "intrinsic_vs_extrinsic_motivation": "short description"
  }},
  "stress_response": {{
    "typical_reactions": "short paragraph",
    "coping_mechanisms": ["short bullet mechanisms"],
    "resilience_indicators": "short description",
    "vulnerability_areas": "short description"
  }},
  "interpersonal_dynamics": {{
    "attachment_style_hints": "short, non-clinical description",
    "communication_patterns": "short paragraph",
    "relationship_tendencies": "short paragraph"
  }},
  "growth_potential": {{
    "development_areas": ["short bullet items"],
    "strengths_to_leverage": ["short bullet items"],
    "recommended_focus_areas": ["short bullet items"]
  }},
  "meta": {{
    "summary": "2–3 sentence big-picture view",
    "disclaimer": "Language-based approximation only; not a clinical assessment."
  }}
}}

Return ONLY this JSON.
"""
    response = llm.invoke([HumanMessage(content=prompt)])
    insights = parse_json_safely(response.content)
    msg = AIMessage(content="Insight Psychologist: generated structured psychological insights.")
    return {"insights": insights, "messages": [msg]}


def behavior_predictor_node(state: LIWCProfilingState) -> Dict:
    insights = state.get("insights", {}) or {}
    patterns = state.get("patterns", {}) or {}
    insights_snippet = json.dumps(insights)[:3000]
    patterns_snippet = json.dumps(patterns)[:2000]

    prompt = f"""
You are a behavioral prediction specialist working from language-based
psychological insights. You do NOT diagnose. You only describe likely
behavioral tendencies and contextual caveats.

INSIGHTS (truncated JSON):
{insights_snippet}

PATTERNS (truncated JSON):
{patterns_snippet}

TASK:
Return a SINGLE JSON object (no extra text) with:

{{
  "professional_behavior": {{
    "work_style": "short paragraph",
    "leadership_potential": "short paragraph",
    "team_collaboration_style": "short paragraph",
    "career_trajectory_indicators": "short paragraph"
  }},
  "interpersonal_behavior": {{
    "relationship_patterns": "short paragraph",
    "conflict_resolution_style": "short paragraph",
    "communication_effectiveness": "short paragraph",
    "social_engagement_level": "short description"
  }},
  "decision_making_behavior": {{
    "risk_tolerance": "short description",
    "analytical_vs_intuitive": "short description",
    "impulsivity_vs_deliberation": "short description"
  }},
  "stress_response_behavior": {{
    "under_pressure_reactions": "short paragraph",
    "coping_strategy_effectiveness": "short paragraph",
    "burnout_risk_factors": "short description"
  }},
  "learning_growth_behavior": {{
    "adaptability": "short description",
    "feedback_receptiveness": "short description",
    "change_readiness": "short description"
  }},
  "health_related_behavior": {{
    "self_care_patterns": "short paragraph",
    "mental_health_maintenance_tendencies": "short paragraph",
    "wellness_priorities": "short description"
  }},
  "potential_challenges": {{
    "vulnerability_areas": ["short bullet items"],
    "risk_factors": ["short bullet items"]
  }},
  "strengths_and_opportunities": {{
    "natural_talents": ["short bullet items"],
    "growth_opportunities": ["short bullet items"],
    "success_predictors": ["short bullet items"]
  }},
  "clinical_referral": {{
    "is_recommended": boolean,
    "reason": "short explanation if true, else null",
    "urgency": "low/medium/high/critical (if recommended)"
  }},
  "meta": {{
    "confidence_level": "low/medium/high (qualitative, not numeric)",
    "contextual_factors": "short paragraph of caveats and context",
    "disclaimer": "Language-based prediction only; not deterministic or clinical."
  }}
}}

Return ONLY this JSON.
"""
    response = llm.invoke([HumanMessage(content=prompt)])
    predictions = parse_json_safely(response.content)
    msg = AIMessage(content="Behavior Predictor: generated structured behavioral tendencies.")
    return {"predictions": predictions, "messages": [msg]}


def profile_synthesizer_node(state: LIWCProfilingState) -> Dict:
    liwc_summary = state.get("liwc_summary", {}) or {}
    patterns = state.get("patterns", {}) or {}
    insights = state.get("insights", {}) or {}
    predictions = state.get("predictions", {}) or {}
    depth = state.get("profiling_depth", "standard")

    liwc_snippet = json.dumps(liwc_summary)[:2500]
    patterns_snippet = json.dumps(patterns)[:2500]
    insights_snippet = json.dumps(insights)[:2500]
    predictions_snippet = json.dumps(predictions)[:2500]

    prompt = f"""
You are a senior psychologist AI building a **comprehensive but non-clinical**
psychological profile report based PURELY on language patterns.

You have four structured JSON inputs (truncated):

LIWC SUMMARY:
{liwc_snippet}

PATTERNS:
{patterns_snippet}

INSIGHTS:
{insights_snippet}

PREDICTIONS:
{predictions_snippet}

PROFILING DEPTH: {depth}

TASK:
Write a professional, readable report in Markdown with the following sections:

1. **Executive Summary**
   - 2–4 paragraphs summarizing key characteristics, strengths, and risks
   - Explicitly remind the reader that this is NOT a diagnosis

2. **Personality Architecture**
   - Core traits
   - Behavioral patterns
   - Cognitive style

3. **Emotional Landscape**
   - Emotional regulation
   - Affect balance
   - Stress resilience

4. **Social & Interpersonal Functioning**
   - Relationship patterns
   - Communication style
   - Social needs & boundaries

5. **Cognitive & Decision-Making Profile**
   - Thinking patterns
   - Problem-solving approach
   - Decision style and risk orientation

6. **Behavioral Predictions**
   - Likely professional behaviors
   - Interpersonal behaviors
   - Learning and change tendencies
   - Make it clearly probabilistic, not deterministic

7. **Clinical & Ethical Considerations**
   - Clear, explicit statement that:
     * This is NOT a clinical assessment
     * This cannot diagnose any mental health condition
     * It should only be used as one data point
   - Note limitations of language-based inference

8. **Recommendations & Growth Opportunities**
   - 5–10 concrete, practical growth suggestions
   - Emphasize strengths-based development
   - Encourage seeking professional support if needed

9. **Confidence & Limitations**
   - Discuss reliability and uncertainty
   - Data limitations (single text sample, context missing, etc.)

FORMAT:
- Use Markdown headings and bullet lists where appropriate.
- Do NOT include any JSON.
- Do NOT present anything as a diagnosis.
"""
    response = llm.invoke([HumanMessage(content=prompt)])
    profile_text = response.content.strip()

    final_profile = f"""
{"="*80}
COMPREHENSIVE PSYCHOLOGICAL PROFILE (LANGUAGE-BASED, NON-CLINICAL)
{"="*80}

Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
Analysis Method: LIWC-style Linguistic Analysis + Multi-Agent AI System
Profiling Depth: {depth.upper()}

{"="*80}

{profile_text}

{"="*80}
IMPORTANT DISCLAIMERS
{"="*80}
- This profile is based solely on written language and AI interpretation.
- It is NOT a mental health diagnosis.
- It is NOT a substitute for professional psychological or psychiatric evaluation.
- Any concerns about mental health or wellbeing should be discussed with
  a licensed mental health professional.
- Use this report as one input among many, not as a definitive judgment.

Report compiled by:
LIWC-Based Psychological Profiling AI System (Experimental)
{"="*80}
""".strip()
    msg = AIMessage(content="Profile Synthesizer: final report generated.")
    return {"final_profile": final_profile, "messages": [msg]}


# =============================================================================
# WORKFLOW
# =============================================================================

def create_liwc_profiling_workflow():
    workflow = StateGraph(LIWCProfilingState)
    workflow.add_node("liwc_analyzer", liwc_analyzer_node)
    workflow.add_node("pattern_detective", pattern_detective_node)
    workflow.add_node("insight_psychologist", insight_psychologist_node)
    workflow.add_node("behavior_predictor", behavior_predictor_node)
    workflow.add_node("profile_synthesizer", profile_synthesizer_node)

    workflow.set_entry_point("liwc_analyzer")

    workflow.add_edge("liwc_analyzer", "pattern_detective")
    workflow.add_edge("pattern_detective", "insight_psychologist")
    workflow.add_edge("insight_psychologist", "behavior_predictor")
    workflow.add_edge("behavior_predictor", "profile_synthesizer")
    workflow.add_edge("profile_synthesizer", END)

    memory = MemorySaver()
    return workflow.compile(checkpointer=memory)


# =============================================================================
# API ENDPOINTS
# =============================================================================

class AnalysisRequest(BaseModel):
    text_input: str
    questionnaire_responses: Dict[str, Any] = {}
    profiling_depth: str = "standard"

@app.post("/analyze")
async def analyze_text(request: AnalysisRequest):
    try:
        graph = create_liwc_profiling_workflow()
        
        initial_state = {
            "messages": [HumanMessage(content="Perform comprehensive language-based psychological profiling.")],
            "text_input": request.text_input,
            "questionnaire_responses": request.questionnaire_responses,
            "profiling_depth": request.profiling_depth
        }
        
        config = {
            "configurable": {"thread_id": f"liwc_session_{datetime.now().timestamp()}"},
            "recursion_limit": 20
        }
        
        result = graph.invoke(initial_state, config)
        
        return {
            "liwc_summary": result.get("liwc_summary"),
            "patterns": result.get("patterns"),
            "insights": result.get("insights"),
            "predictions": result.get("predictions"),
            "final_profile": result.get("final_profile")
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "ok"}
