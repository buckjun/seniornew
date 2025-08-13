import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { FileText, Sparkles, Copy, Check } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

interface AISummaryProps {
  initialText?: string;
  placeholder?: string;
  title?: string;
  onSummaryGenerated?: (summary: any) => void;
}

interface SummaryResult {
  shortSummary: string;
  detailedSummary: string;
  keyPoints: string[];
  actionItems: string[];
}

export function AISummary({ 
  initialText = '', 
  placeholder = "요약할 텍스트를 입력하세요...",
  title = "AI 텍스트 요약",
  onSummaryGenerated 
}: AISummaryProps) {
  const [inputText, setInputText] = useState(initialText);
  const [summaryResult, setSummaryResult] = useState<SummaryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [summaryType, setSummaryType] = useState<'short' | 'detailed'>('short');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const { toast } = useToast();

  // AI 요약 생성
  const generateSummary = async () => {
    if (!inputText.trim()) {
      toast({
        title: "텍스트 입력 필요",
        description: "요약할 텍스트를 먼저 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: inputText,
          summaryType: summaryType 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary');
      }

      const result = await response.json();
      setSummaryResult(result);
      onSummaryGenerated?.(result);
      
      toast({
        title: "요약 완료",
        description: "AI가 텍스트를 성공적으로 요약했습니다.",
      });
    } catch (error) {
      console.error('Summary generation failed:', error);
      toast({
        title: "요약 실패",
        description: "텍스트 요약 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 클립보드에 복사
  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
      
      toast({
        title: "복사 완료",
        description: "클립보드에 복사되었습니다.",
      });
    } catch (error) {
      toast({
        title: "복사 실패",
        description: "클립보드 복사에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  // 텍스트 지우기
  const clearText = () => {
    setInputText('');
    setSummaryResult(null);
  };

  return (
    <div className="space-y-6">
      {/* 입력 영역 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>{title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 텍스트 입력 */}
          <Textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={placeholder}
            className="min-h-[150px] resize-none"
            maxLength={5000}
          />
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {inputText.length}/5000 자
            </div>
            
            <div className="flex items-center space-x-2">
              {/* 요약 유형 선택 */}
              <div className="flex space-x-2">
                <Button
                  variant={summaryType === 'short' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSummaryType('short')}
                >
                  간단 요약
                </Button>
                <Button
                  variant={summaryType === 'detailed' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSummaryType('detailed')}
                >
                  상세 요약
                </Button>
              </div>
              
              <Button onClick={clearText} variant="outline" size="sm">
                지우기
              </Button>
              
              <Button
                onClick={generateSummary}
                disabled={isLoading || !inputText.trim()}
                className="flex items-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>요약 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>AI 요약</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 요약 결과 */}
      {summaryResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-orange-500" />
              <span>요약 결과</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 간단 요약 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">핵심 요약</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(summaryResult.shortSummary, 'short')}
                  className="flex items-center space-x-1"
                >
                  {copiedField === 'short' ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg text-sm">
                {summaryResult.shortSummary}
              </div>
            </div>

            {/* 상세 요약 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">상세 요약</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(summaryResult.detailedSummary, 'detailed')}
                  className="flex items-center space-x-1"
                >
                  {copiedField === 'detailed' ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg text-sm">
                {summaryResult.detailedSummary}
              </div>
            </div>

            {/* 핵심 포인트 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">핵심 포인트</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(summaryResult.keyPoints.join('\n• '), 'keyPoints')}
                  className="flex items-center space-x-1"
                >
                  {copiedField === 'keyPoints' ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {summaryResult.keyPoints.map((point, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {point}
                  </Badge>
                ))}
              </div>
            </div>

            {/* 실행 항목 */}
            {summaryResult.actionItems.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">실행 항목</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(summaryResult.actionItems.join('\n• '), 'actionItems')}
                    className="flex items-center space-x-1"
                  >
                    {copiedField === 'actionItems' ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <div className="space-y-1">
                  {summaryResult.actionItems.map((item, index) => (
                    <div key={index} className="flex items-start space-x-2 text-sm">
                      <span className="text-orange-500 mt-1">•</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 도움말 */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-sm text-gray-600 space-y-2">
            <h4 className="font-medium text-gray-900">AI 요약 기능 안내</h4>
            <ul className="space-y-1 ml-4">
              <li>• 최대 5,000자까지 입력 가능합니다</li>
              <li>• 간단 요약: 핵심 내용을 1-2문장으로 요약</li>
              <li>• 상세 요약: 주요 내용을 3-5문장으로 상세히 요약</li>
              <li>• 결과는 클립보드로 복사하여 활용할 수 있습니다</li>
              <li>• 50-60세 시니어 구직자에게 적합한 관점으로 요약됩니다</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
