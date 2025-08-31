
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartSummary = async (memo: string): Promise<string> => {
  try {
    const prompt = `동행매니저가 작성한 아래 메모를 바탕으로, 보호자나 다른 의료진에게 전달하기 좋도록 핵심 내용을 구조화하여 요약하고 정리해주세요. 중요한 정보(환자 상태, 증상, 의사 소견, 약 처방 변경 등)는 절대 빠뜨리지 마세요.

--- 메모 ---
${memo}
---

위 내용을 바탕으로 아래와 같은 형식으로 요약해주세요:
1.  **환자 상태:** (환자의 주관적인 느낌이나 객관적인 상태)
2.  **의료진 소견:** (의사나 간호사의 진단, 권고 사항)
3.  **주요 변경사항:** (약물 변경, 추가 검사 등)
4.  **특이사항:** (기타 주목할 만한 내용)`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating smart summary:", error);
    return "요약 생성에 실패했습니다. 네트워크 연결을 확인하거나 나중에 다시 시도해주세요.";
  }
};