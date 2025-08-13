import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('GEMINI_API_KEY environment variable is required');
}

const genAI = new GoogleGenerativeAI(apiKey);

// AI 프로필 분석 결과 인터페이스
export interface AIProfileAnalysis {
  summary: string;
  keyStrengths: string[];
  recommendedJobTypes: string[];
  skillsExtracted: string[];
  experienceLevel: 'entry' | 'junior' | 'mid' | 'senior' | 'expert';
  careerHighlights: string[];
}

// 음성 인식 결과 인터페이스
export interface SpeechAnalysisResult {
  processedText: string;
  confidence: number;
  suggestions: string[];
}

// 요약 결과 인터페이스
export interface SummaryResult {
  shortSummary: string;
  detailedSummary: string;
  keyPoints: string[];
  actionItems: string[];
}

export class GeminiAIService {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // 경력 프로필 분석 (음성 입력 또는 텍스트)
  async analyzeCareerProfile(careerText: string, resumeText?: string): Promise<AIProfileAnalysis> {
    const combinedText = [careerText, resumeText].filter(Boolean).join('\n\n');
    
    const prompt = `
한국의 50-60세 시니어 구직자의 경력 정보를 분석해주세요.
다음 정보를 바탕으로 구조화된 분석 결과를 JSON 형태로 제공해주세요:

경력 정보:
${combinedText}

다음 JSON 형식으로 응답해주세요:
{
  "summary": "2-3문장으로 경력 요약 (한국어)",
  "keyStrengths": ["주요 강점 1", "주요 강점 2", "주요 강점 3"],
  "recommendedJobTypes": ["추천 직종 1", "추천 직종 2", "추천 직종 3"],
  "skillsExtracted": ["추출된 스킬/역량 1", "추출된 스킬/역량 2", "추출된 스킬/역량 3"],
  "experienceLevel": "senior",
  "careerHighlights": ["경력 하이라이트 1", "경력 하이라이트 2"]
}

시니어 구직자의 풍부한 경험과 노하우를 긍정적으로 평가해주세요.
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // JSON 파싱
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as AIProfileAnalysis;
      }
      
      throw new Error('Invalid JSON response');
    } catch (error) {
      console.error("AI profile analysis failed:", error);
      // 기본 분석 결과 반환
      return {
        summary: "경력 분석 중 오류가 발생했습니다. 다시 시도해주세요.",
        keyStrengths: ["풍부한 경험", "안정성", "책임감"],
        recommendedJobTypes: ["고객서비스", "상담", "관리업무"],
        skillsExtracted: ["커뮤니케이션", "문제해결", "리더십"],
        experienceLevel: 'senior',
        careerHighlights: ["다양한 업무 경험", "인적 네트워크"]
      };
    }
  }

  // 음성 인식 텍스트 처리 및 정리
  async processVoiceTranscript(audioText: string): Promise<SpeechAnalysisResult> {
    const prompt = `
다음 음성 인식 텍스트를 정리하고 구조화해주세요:

"${audioText}"

다음 JSON 형식으로 응답해주세요:
{
  "processedText": "문법을 교정하고 이해하기 쉽게 정리된 한국어 텍스트",
  "confidence": 95,
  "suggestions": ["개선 제안 1", "개선 제안 2", "개선 제안 3"]
}

경력 설명으로 정리해서 한국어로 반환해주세요.
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as SpeechAnalysisResult;
      }
      
      throw new Error('Invalid JSON response');
    } catch (error) {
      console.error("Voice transcript processing failed:", error);
      return {
        processedText: audioText,
        confidence: 70,
        suggestions: ["음성 인식 텍스트를 다시 확인해주세요."]
      };
    }
  }

  // 이력서 이미지 분석 (Vision API)
  async analyzeResumeImage(base64Image: string): Promise<string> {
    const prompt = `
이 이력서 이미지에서 텍스트를 추출해서 한국어로 정리해주세요. 
개인정보는 제외하고 경력, 학력, 자격증, 기술/역량 정보만 추출해주세요.
50-60세 시니어 구직자에게 적합한 형태로 정리해주세요.
`;

    try {
      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: 'image/jpeg'
        }
      };

      const result = await this.model.generateContent([prompt, imagePart]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Resume image analysis failed:", error);
      throw new Error("이력서 이미지 분석에 실패했습니다.");
    }
  }

  // 텍스트 요약 기능
  async summarizeText(text: string, summaryType: 'short' | 'detailed' = 'short'): Promise<SummaryResult> {
    const prompt = `
다음 텍스트를 ${summaryType === 'short' ? '간단히' : '상세히'} 요약해주세요:

"${text}"

다음 JSON 형식으로 응답해주세요:
{
  "shortSummary": "1-2문장의 핵심 요약",
  "detailedSummary": "3-5문장의 상세 요약",
  "keyPoints": ["핵심 포인트 1", "핵심 포인트 2", "핵심 포인트 3"],
  "actionItems": ["실행 가능한 제안 1", "실행 가능한 제안 2"]
}

50-60세 시니어 구직자에게 도움이 되는 관점에서 요약해주세요.
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as SummaryResult;
      }
      
      throw new Error('Invalid JSON response');
    } catch (error) {
      console.error("Text summarization failed:", error);
      return {
        shortSummary: "요약 생성 중 오류가 발생했습니다.",
        detailedSummary: "텍스트 요약을 다시 시도해주세요.",
        keyPoints: ["텍스트 내용 확인", "다시 시도"],
        actionItems: ["입력 텍스트 점검", "네트워크 연결 확인"]
      };
    }
  }

  // 채용공고와 지원자 매칭 분석
  async analyzeJobMatch(jobDescription: string, candidateProfile: string): Promise<{
    matchScore: number;
    strengths: string[];
    improvements: string[];
    recommendation: string;
  }> {
    const prompt = `
다음 채용공고와 지원자 프로필의 매칭도를 분석해주세요:

채용공고:
${jobDescription}

지원자 프로필:
${candidateProfile}

다음 JSON 형식으로 응답해주세요:
{
  "matchScore": 85,
  "strengths": ["매칭되는 강점 1", "매칭되는 강점 2"],
  "improvements": ["개선 필요한 부분 1", "개선 필요한 부분 2"],
  "recommendation": "종합적인 추천 의견"
}

50-60세 시니어 구직자의 경험과 노하우를 긍정적으로 평가해주세요.
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid JSON response');
    } catch (error) {
      console.error("Job matching analysis failed:", error);
      return {
        matchScore: 70,
        strengths: ["풍부한 경험", "안정적인 근무 태도"],
        improvements: ["기술 스킬 업데이트", "새로운 도구 학습"],
        recommendation: "매칭 분석을 다시 시도해주세요."
      };
    }
  }
}

// 전역 인스턴스 생성
export const geminiAI = new GeminiAIService();
