import express from 'express';
import { GeminiAIService } from '../geminiService';

const router = express.Router();
const geminiAI = new GeminiAIService();

// 음성 인식 텍스트 처리
router.post('/process-speech', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await geminiAI.processVoiceTranscript(text);
    res.json(result);
  } catch (error) {
    console.error('Speech processing error:', error);
    res.status(500).json({ error: 'Failed to process speech' });
  }
});

// 텍스트 요약
router.post('/summarize', async (req, res) => {
  try {
    const { text, summaryType = 'short' } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await geminiAI.summarizeText(text, summaryType);
    res.json(result);
  } catch (error) {
    console.error('Text summarization error:', error);
    res.status(500).json({ error: 'Failed to summarize text' });
  }
});

// 경력 프로필 분석
router.post('/analyze-career', async (req, res) => {
  try {
    const { careerText, resumeText } = req.body;
    
    if (!careerText || typeof careerText !== 'string') {
      return res.status(400).json({ error: 'Career text is required' });
    }

    const result = await geminiAI.analyzeCareerProfile(careerText, resumeText);
    res.json(result);
  } catch (error) {
    console.error('Career analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze career profile' });
  }
});

// 이력서 이미지 분석
router.post('/analyze-resume-image', async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Base64 image is required' });
    }

    // base64 헤더 제거
    const base64Image = image.replace(/^data:image\/[a-z]+;base64,/, '');
    
    const result = await geminiAI.analyzeResumeImage(base64Image);
    res.json({ extractedText: result });
  } catch (error) {
    console.error('Resume image analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze resume image' });
  }
});

// 채용공고-지원자 매칭 분석
router.post('/analyze-job-match', async (req, res) => {
  try {
    const { jobDescription, candidateProfile } = req.body;
    
    if (!jobDescription || !candidateProfile) {
      return res.status(400).json({ error: 'Job description and candidate profile are required' });
    }

    const result = await geminiAI.analyzeJobMatch(jobDescription, candidateProfile);
    res.json(result);
  } catch (error) {
    console.error('Job matching analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze job match' });
  }
});

export default router;
