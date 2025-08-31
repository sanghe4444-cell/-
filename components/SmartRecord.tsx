import React, { useState, useRef, useEffect } from 'react';
import { getSmartSummary } from '../services/geminiService';

// Fallback for browsers that might not have SpeechRecognition on the window object directly.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const SmartRecord: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any | null>(null); // Using 'any' as SpeechRecognition type is not standard across browsers
  const finalTranscriptRef = useRef(''); // Holds the final, stable transcript across speech recognition events

  useEffect(() => {
    if (!SpeechRecognition) {
      setError("이 브라우저에서는 음성 인식을 지원하지 않습니다. Chrome 브라우저 사용을 권장합니다.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true; // Keep listening even after a pause
    recognition.interimResults = true; // Get results as the user speaks
    recognition.lang = 'ko-KR';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      // We start processing from the resultIndex, which is the first result that has changed.
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptChunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          // Final results are appended to our ref, which holds the complete, stable transcript.
          finalTranscriptRef.current += transcriptChunk;
        } else {
          // Interim results are temporary and will be replaced.
          interimTranscript += transcriptChunk;
        }
      }
      // The displayed transcript is the combination of all final results plus the current interim result.
      setTranscript(finalTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      let errorMessage = '음성 인식 중 오류가 발생했습니다.';
      if (event.error === 'no-speech') {
        errorMessage = '음성이 감지되지 않았습니다. 다시 시도해주세요.';
      } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        errorMessage = '마이크 접근 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해주세요.';
      }
      setError(errorMessage);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    // Cleanup on component unmount
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleToggleRecording = async () => {
    if (!recognitionRef.current) {
      setError("음성 인식 기능을 초기화할 수 없습니다.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      // Explicitly check for microphone permissions to provide a better error message.
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // We only needed to trigger the permission prompt. We can stop the tracks immediately.
        stream.getTracks().forEach(track => track.stop());

        // Clear previous state for a new recording session
        finalTranscriptRef.current = ''; // Reset the final transcript for a new session
        setTranscript('');
        setSummary('');
        setError(null);
        
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Error accessing microphone:", err);
        setError("마이크에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.");
      }
    }
  };

  const handleSummarize = async () => {
    if (!transcript.trim()) {
      setError("요약할 내용이 없습니다.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSummary('');
    try {
      const result = await getSmartSummary(transcript);
      setSummary(result);
    } catch (err) {
      setError("요약 생성 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-800">스마트 기록</h2>
      <div className="bg-white p-4 rounded-xl shadow-md text-center">
        <button
          onClick={handleToggleRecording}
          disabled={!SpeechRecognition}
          className={`relative w-24 h-24 rounded-full transition-all duration-300 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-600'} text-white flex items-center justify-center mx-auto shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed`}
        >
          {isRecording ? (
            <span>녹음중</span>
          ) : (
            '녹음 시작'
          )}
        </button>
        <p className="text-sm text-gray-500 mt-3">동행 중 메모를 음성으로 남기세요.</p>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-md space-y-3">
        <h3 className="text-lg font-bold text-gray-800">메모 내용</h3>
        <textarea
          className="w-full h-40 p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-gray-800"
          placeholder="이곳에 녹음된 내용이 실시간으로 표시됩니다."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />
        <button
          onClick={handleSummarize}
          disabled={isLoading || !transcript.trim()}
          className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '요약 중...' : '스마트 요약'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
          <p>{error}</p>
        </div>
      )}

      {summary && (
        <div className="bg-white p-4 rounded-xl shadow-md space-y-3">
          <h3 className="text-lg font-bold text-gray-800">요약 결과</h3>
          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">{summary}</div>
        </div>
      )}
    </div>
  );
};

export default SmartRecord;