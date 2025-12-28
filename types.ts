
export interface TrafficData {
  month: string;
  visits: number;
  prevVisits?: number;
}

export interface Keyword {
  term: string;
  volume: string;
  difficulty: number;
  intent?: string;
}

export interface SEOMetric {
  label: string;
  score: number;
  description: string;
}

export interface AnalysisResult {
  url: string;
  trafficOverview: {
    monthlyVisits: string;
    avgDuration: string;
    bounceRate: string;
    trafficHistory: TrafficData[];
    comparisonDeltas: {
      visits: string;
      duration: string;
      bounce: string;
    };
  };
  seoAnalysis: {
    overallScore: number;
    metrics: SEOMetric[];
    topKeywords: Keyword[];
  };
  strategy: {
    strengths: string[];
    weakPoints: string[];
    recommendations: string[];
  };
  sources: { title: string; uri: string }[];
}

export interface ToolResult {
  type: string;
  title: string;
  summary: string;
  data: any;
  recommendations: string[];
}

export interface AppState {
  isAnalyzing: boolean;
  error: string | null;
  result: AnalysisResult | null;
  toolResult: ToolResult | null;
}
