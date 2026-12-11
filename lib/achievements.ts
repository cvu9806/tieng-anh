export type Stats = {
  lessons: number; streak: number; cards: number; matureCards: number; mistakesFixed: number;
  stageUps: number; writings: number; speakings: number; activeDays: number;
  outputs?: number; // số tuần đã có Bài nộp tuần
};

export const ACHIEVEMENTS: { code: string; icon: string; title: string; desc: string; test: (s: Stats) => boolean }[] = [
  { code: "first_lesson", icon: "🌱", title: "Bước đầu tiên", desc: "Xong bài học đầu tiên", test: (s) => s.lessons >= 1 },
  { code: "streak_3", icon: "🔥", title: "Ba ngày liền", desc: "Chuỗi 3 ngày", test: (s) => s.streak >= 3 },
  { code: "streak_7", icon: "🗓️", title: "Trọn một tuần", desc: "Chuỗi 7 ngày, được thêm thẻ đóng băng", test: (s) => s.streak >= 7 },
  { code: "streak_30", icon: "🏅", title: "Một tháng bền bỉ", desc: "Chuỗi 30 ngày", test: (s) => s.streak >= 30 },
  { code: "lessons_10", icon: "📚", title: "Mười bài", desc: "Xong 10 bài học", test: (s) => s.lessons >= 10 },
  { code: "cards_50", icon: "🧠", title: "50 từ trong đầu", desc: "Có 50 thẻ từ vựng", test: (s) => s.cards >= 50 },
  { code: "mature_20", icon: "💎", title: "Nhớ lâu", desc: "20 từ nhớ được trên một tuần", test: (s) => s.matureCards >= 20 },
  { code: "fixer_10", icon: "🛠️", title: "Thợ sửa lỗi", desc: "Sửa xong 10 lỗi trong Sổ lỗi", test: (s) => s.mistakesFixed >= 10 },
  { code: "stage_up", icon: "🚀", title: "Lên chặng", desc: "Qua bài kiểm tra cuối chặng", test: (s) => s.stageUps >= 1 },
  { code: "writer", icon: "✍️", title: "Cây bút", desc: "Nộp bài Viết đầu tiên", test: (s) => s.writings >= 1 },
  { code: "speaker_20", icon: "🎙️", title: "Dám nói", desc: "20 lượt luyện Nói", test: (s) => s.speakings >= 20 },
  { code: "output_1", icon: "📮", title: "Sản phẩm đầu tay", desc: "Nộp Bài nộp tuần đầu tiên", test: (s) => (s.outputs ?? 0) >= 1 },
  { code: "output_4", icon: "🏁", title: "Bốn tuần có sản phẩm", desc: "Có Bài nộp tuần ở 4 tuần", test: (s) => (s.outputs ?? 0) >= 4 },
  { code: "days_30", icon: "⭐", title: "30 ngày học", desc: "Học tổng cộng 30 ngày", test: (s) => s.activeDays >= 30 },
];

export function earned(s: Stats): string[] {
  return ACHIEVEMENTS.filter((a) => a.test(s)).map((a) => a.code);
}
