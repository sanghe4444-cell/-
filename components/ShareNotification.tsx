
import React, { useState } from 'react';
import { CheckCircleIcon, ShareIcon } from './icons';

interface ShareNotificationProps {
  patientName: string;
}

const ShareNotification: React.FC<ShareNotificationProps> = ({ patientName }) => {
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  const templates = [
    { title: '병원 출발', message: `보호자님, ${patientName}님과 함께 병원으로 출발했습니다. 안전하게 이동하겠습니다.` },
    { title: '병원 도착', message: `보호자님, ${patientName}님과 함께 병원에 안전하게 도착했습니다.` },
    { title: '진료 대기', message: `현재 ${patientName}님과 함께 진료를 기다리고 있습니다. 특이사항 발생 시 바로 연락드리겠습니다.` },
    { title: '진료 완료', message: `진료가 모두 끝났습니다. 곧 자세한 내용을 전달드리겠습니다.` },
    { title: '귀가 출발', message: `보호자님, ${patientName}님과 함께 자택으로 출발했습니다. 예상 도착 시간은 잠시 후에 안내해드리겠습니다.` },
  ];

  const handleCopy = (message: string) => {
    navigator.clipboard.writeText(message);
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
    setShowCopySuccess(true);
    setTimeout(() => setShowCopySuccess(false), 2000);
  };

  const handleShare = async (message: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          text: message,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      alert('이 브라우저에서는 공유 기능을 지원하지 않습니다.');
    }
  };

  const canShare = typeof navigator.share === 'function';

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-800">보호자에게 알림 보내기</h2>
      <p className="text-gray-600">템플릿을 눌러 메시지를 복사하거나, 공유 버튼으로 바로 전송하세요.</p>

      <div className="space-y-3">
        {templates.map(template => (
          <div key={template.title} className="bg-white p-4 rounded-xl shadow-md flex items-center justify-between">
            <div onClick={() => handleCopy(template.message)} className="flex-grow cursor-pointer pr-4">
              <h3 className="font-bold text-blue-700">{template.title}</h3>
              <p className="text-gray-700 mt-1">{template.message}</p>
            </div>
            {canShare && (
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent the copy action from firing
                  handleShare(template.message);
                }}
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600 transition-colors flex-shrink-0"
                aria-label="Share message"
              >
                <ShareIcon className="w-6 h-6" />
              </button>
            )}
          </div>
        ))}
      </div>

      {showCopySuccess && (
        <div 
          className="fixed left-1/2 -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-lg flex items-center space-x-2 animate-fade-in-up"
          style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
        >
          <CheckCircleIcon className="w-6 h-6 text-green-400" />
          <span>메시지가 복사되었습니다.</span>
        </div>
      )}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translate(-50%, 20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ShareNotification;