
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ToolResult } from "../types";

export const analyzeWebsite = async (url: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';
  
  const prompt = `Perform a comprehensive SEO and traffic analysis for the website: ${url}. 
  You MUST return a valid JSON object matching this schema exactly. 
  Gather current data using Google Search for:
  1. Traffic estimates (visits, duration, bounce).
  2. Traffic history for the last 6 months.
  3. SEO scores and metrics.
  4. Top 5 ranking keywords.
  5. Strengths, weak points, and strategic recommendations.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            url: { type: Type.STRING },
            trafficOverview: {
              type: Type.OBJECT,
              properties: {
                monthlyVisits: { type: Type.STRING },
                avgDuration: { type: Type.STRING },
                bounceRate: { type: Type.STRING },
                trafficHistory: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      month: { type: Type.STRING },
                      visits: { type: Type.NUMBER },
                      prevVisits: { type: Type.NUMBER }
                    },
                    required: ["month", "visits"]
                  }
                },
                comparisonDeltas: {
                  type: Type.OBJECT,
                  properties: {
                    visits: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    bounce: { type: Type.STRING }
                  }
                }
              },
              required: ["monthlyVisits", "trafficHistory"]
            },
            seoAnalysis: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.INTEGER },
                metrics: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      score: { type: Type.INTEGER },
                      description: { type: Type.STRING }
                    }
                  }
                },
                topKeywords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      volume: { type: Type.STRING },
                      difficulty: { type: Type.INTEGER },
                      intent: { type: Type.STRING }
                    }
                  }
                }
              },
              required: ["overallScore", "topKeywords"]
            },
            strategy: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weakPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["strengths", "weakPoints", "recommendations"]
            }
          },
          required: ["url", "trafficOverview", "seoAnalysis", "strategy"]
        }
      }
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Source',
      uri: chunk.web?.uri || '#'
    })).filter((s: any) => s.uri !== '#') || [];

    return { ...result, sources };
  } catch (error) {
    console.error("Analysis error:", error);
    throw new Error("Unable to analyze this domain. Please ensure the URL is correct and public.");
  }
};

export const runSpecializedTool = async (url: string, toolType: string): Promise<ToolResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';
  
  const prompt = `Act as an expert SEO system. Run a deep-dive ${toolType} for the website: ${url}. 
  Provide specific, high-fidelity data metrics for ${toolType} in the 'data' field.
  
  If this is 'Keyword Explorer', you MUST provide the EXACT TOP 10 RANKING KEYWORDS in 'top_10_keywords' field with:
  - term: The actual keyword string
  - volume: Monthly search volume (e.g., "12.5k")
  - difficulty: Competitive score (0-100)
  - intent: Searcher intent (Transactional, Informational, Commercial, Navigational)
  - difficulty_label: (Easy for 0-30, Medium for 31-70, Hard for 71-100)

  If this is 'Backlink Checker', include 'referring_domains' with:
  - domain: domain name
  - authority: current domain authority (0-100)
  - authority_history: an array of 12 integers representing the authority score over the last 12 months.
  - keyword_difficulty: Estimated keyword competition for typical links from this domain (0-100).

  If this is 'Meta Tag Optimizer', include 'meta_optimization' with suggested titles and descriptions.
  If this is 'Site Speed Audit', include 'speed_metrics' (LCP, FID, CLS).`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            data: { 
              type: Type.OBJECT,
              properties: {
                top_10_keywords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      volume: { type: Type.STRING },
                      difficulty: { type: Type.INTEGER },
                      intent: { type: Type.STRING },
                      difficulty_label: { type: Type.STRING }
                    }
                  }
                },
                metric_1: { type: Type.STRING },
                metric_2: { type: Type.STRING },
                referring_domains: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      domain: { type: Type.STRING },
                      authority: { type: Type.INTEGER },
                      authority_history: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                      keyword_difficulty: { type: Type.INTEGER }
                    }
                  }
                },
                meta_optimization: {
                  type: Type.OBJECT,
                  properties: {
                    current_title: { type: Type.STRING },
                    suggested_title: { type: Type.STRING },
                    current_description: { type: Type.STRING },
                    suggested_description: { type: Type.STRING }
                  }
                },
                speed_metrics: {
                  type: Type.OBJECT,
                  properties: {
                    performance_score: { type: Type.INTEGER },
                    lcp: { type: Type.STRING },
                    fid: { type: Type.STRING },
                    cls: { type: Type.STRING },
                    ttfb: { type: Type.STRING },
                    speed_index: { type: Type.STRING }
                  }
                }
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "summary", "data", "recommendations"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error(`Tool error (${toolType}):`, error);
    throw new Error(`The ${toolType} encountered an error processing ${url}.`);
  }
};
