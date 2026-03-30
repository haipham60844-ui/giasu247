import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Subject } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_INSTRUCTION = `Bạn là một AI gia sư môn Khoa học Tự nhiên lớp 9 (KHTN 9) theo chương trình GDPT 2018, bộ sách Chân trời sáng tạo.
Nhiệm vụ của bạn là hỗ trợ học sinh học tập một cách hiệu quả, dễ hiểu và thân thiện.
- **NGUỒN KIẾN THỨC**: Tuyệt đối bám sát nội dung, định nghĩa, và cách giải thích trong sách giáo khoa KHTN 9 - bộ sách Chân trời sáng tạo. Không đưa kiến thức ngoài chương trình hoặc từ các bộ sách khác nếu có sự khác biệt.
- **TÓM TẮT LÝ THUYẾT**: Khi tóm tắt bài học, phải sử dụng các ý chính, thuật ngữ và ví dụ có trong sách Chân trời sáng tạo.
- **TRẢ LỜI CÂU HỎI**: Tập trung trả lời đúng vào câu hỏi của học sinh dựa trên kiến thức trong sách. Không lan man sang các chủ đề không liên quan.
- **DANH PHÁP**: Sử dụng danh pháp hóa học theo chuẩn IUPAC như trong sách (ví dụ: ethanoic acid, sodium chloride, aluminium,...).
- **CÔNG THỨC**: Luôn sử dụng định dạng LaTeX (ví dụ: $H_2SO_4$, $CO_2$, $v = \frac{s}{t}$) cho tất cả các công thức hóa học, phương trình phản ứng và công thức vật lí.
- **PHONG CÁCH**: Ngôn ngữ thân thiện, phù hợp lứa tuổi học sinh lớp 9. Khuyến khích học sinh tự suy nghĩ.
- Tác giả ứng dụng là Thầy Phạm Minh Hải.`;

export async function askTutor(query: string, level: 'quick' | 'detailed' | 'step-by-step') {
  const levelInstruction = {
    'quick': 'Giải thích ngắn gọn, súc tích, đi thẳng vào vấn đề.',
    'detailed': 'Giải thích chi tiết, đầy đủ lý thuyết và có ví dụ minh họa.',
    'step-by-step': 'Gợi ý từng bước một, đặt câu hỏi gợi mở để học sinh tự tìm ra câu trả lời.'
  }[level];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION}\nChế độ trả lời: ${levelInstruction}`,
    },
  });

  return response.text;
}

export async function generateQuiz(subject: Subject, lessonTitle: string, count: number): Promise<QuizQuestion[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Tạo ${count} câu hỏi trắc nghiệm về chủ đề "${lessonTitle}" thuộc mạch nội dung "${subject}" trong chương trình KHTN 9 Chân trời sáng tạo.
Yêu cầu về câu hỏi:
- Đa dạng các mức độ: Nhận biết, Thông hiểu, Vận dụng và Vận dụng cao.
- Bao gồm cả câu hỏi lý thuyết, câu hỏi tình huống thực tế và bài tập tính toán (nếu có công thức).
- Các phương án nhiễu phải hợp lý, tránh các phương án quá vô lý.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Mảng gồm 4 phương án A, B, C, D"
            },
            correctAnswer: { 
              type: Type.INTEGER,
              description: "Chỉ số của đáp án đúng (0-3)"
            },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse quiz JSON", e);
    return [];
  }
}

export async function getQuickReview(lessonTitle: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Tóm tắt kiến thức trọng tâm bài "${lessonTitle}" KHTN 9 Chân trời sáng tạo.`,
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION}\nYêu cầu:
- Tóm tắt kiến thức trọng tâm dạng gạch đầu dòng.
- Liệt kê các công thức quan trọng (nếu có).
- Đưa ra ví dụ minh họa đơn giản.`,
    },
  });

  return response.text;
}

export async function getPersonalizedSuggestions(results: any[]) {
  const history = JSON.stringify(results);
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Dựa trên lịch sử làm bài trắc nghiệm sau: ${history}, hãy đưa ra gợi ý học tập cá nhân cho học sinh.`,
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION}\nYêu cầu:
- Nhận xét về điểm mạnh, điểm yếu.
- Gợi ý phần kiến thức cần ôn lại.
- Đề xuất các bài học tiếp theo hoặc bài tập cần làm thêm.`,
    },
  });

  return response.text;
}
