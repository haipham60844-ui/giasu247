export type Subject = 'Vật lí' | 'Hóa học' | 'Sinh học';

export interface Lesson {
  id: string;
  title: string;
  subject: Subject;
}

export const CURRICULUM: Lesson[] = [
  // Vật lí (Năng lượng, Ánh sáng, Điện, Điện từ)
  { id: 'v1', title: 'Công và công suất', subject: 'Vật lí' },
  { id: 'v2', title: 'Cơ năng', subject: 'Vật lí' },
  { id: 'v3', title: 'Khúc xạ ánh sáng', subject: 'Vật lí' },
  { id: 'v4', title: 'Phản xạ toàn phần', subject: 'Vật lí' },
  { id: 'v5', title: 'Thấu kính', subject: 'Vật lí' },
  { id: 'v6', title: 'Kính lúp. Bài tập thấu kính', subject: 'Vật lí' },
  { id: 'v7', title: 'Điện trở. Định luật Ohm', subject: 'Vật lí' },
  { id: 'v8', title: 'Đoạn mạch nối tiếp và đoạn mạch song song', subject: 'Vật lí' },
  { id: 'v9', title: 'Năng lượng điện và công suất điện', subject: 'Vật lí' },
  { id: 'v10', title: 'Cảm ứng điện từ. Dòng điện xoay chiều', subject: 'Vật lí' },

  // Hóa học (Kim loại, Hợp chất hữu cơ)
  { id: 'h1', title: 'Tính chất chung của kim loại', subject: 'Hóa học' },
  { id: 'h2', title: 'Dãy hoạt động hóa học của kim loại', subject: 'Hóa học' },
  { id: 'h3', title: 'Tách kim loại và việc sử dụng hợp kim', subject: 'Hóa học' },
  { id: 'h4', title: 'Sơ lược về hóa học vỏ Trái Đất và khai thác tài nguyên', subject: 'Hóa học' },
  { id: 'h5', title: 'Alkane', subject: 'Hóa học' },
  { id: 'h6', title: 'Alkene', subject: 'Hóa học' },
  { id: 'h7', title: 'Nguồn nhiên liệu hóa thạch. Ethylic alcohol', subject: 'Hóa học' },
  { id: 'h8', title: 'Ethanoic acid', subject: 'Hóa học' },
  { id: 'h9', title: 'Lipid - Chất béo', subject: 'Hóa học' },
  { id: 'h10', title: 'Glucose và Saccharose', subject: 'Hóa học' },
  { id: 'h11', title: 'Tinh bột và Cellulose', subject: 'Hóa học' },
  { id: 'h12', title: 'Protein', subject: 'Hóa học' },
  { id: 'h13', title: 'Polymer', subject: 'Hóa học' },
  
  // Sinh học (Di truyền, Biến dị, Tiến hóa, Hệ sinh thái)
  { id: 's1', title: 'Di truyền học Mendel', subject: 'Sinh học' },
  { id: 's2', title: 'Cơ sở phân tử của hiện tượng di truyền', subject: 'Sinh học' },
  { id: 's3', title: 'Nhiễm sắc thể và bộ nhiễm sắc thể', subject: 'Sinh học' },
  { id: 's4', title: 'Đột biến gene', subject: 'Sinh học' },
  { id: 's5', title: 'Đột biến nhiễm sắc thể', subject: 'Sinh học' },
  { id: 's6', title: 'Di truyền học người', subject: 'Sinh học' },
  { id: 's7', title: 'Ứng dụng di truyền học vào chọn giống', subject: 'Sinh học' },
  { id: 's8', title: 'Tiến hóa', subject: 'Sinh học' },
  { id: 's9', title: 'Môi trường và các nhân tố sinh thái', subject: 'Sinh học' },
  { id: 's10', title: 'Hệ sinh thái', subject: 'Sinh học' },
  { id: 's11', title: 'Trao đổi chất và chuyển hóa năng lượng trong hệ sinh thái', subject: 'Sinh học' },
];

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  date: string;
  subject: Subject;
  lessonTitle: string;
}
