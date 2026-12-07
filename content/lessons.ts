import type { Lesson } from "./types.ts";
import { STAGE0 } from "./lessons-stage0.ts";
import { STAGE1, STAGE2 } from "./lessons-stage1-2.ts";
import { STAGE3, STAGE4 } from "./lessons-stage3-4.ts";
import { STAGE5 } from "./lessons-stage5.ts";
import { STAGE6, STAGE7 } from "./lessons-stage6-7.ts";
import { EXTRA } from "./lessons-extra.ts";
import { EXTRA2 } from "./lessons-extra2.ts";
import { MORE_S0 } from "./lessons-more-s0.ts";
import { MORE_S1 } from "./lessons-more-s1.ts";
import { MORE_S2 } from "./lessons-more-s2.ts";
import { MORE_S3 } from "./lessons-more-s3.ts";
import { MORE_S4 } from "./lessons-more-s4.ts";
import { MORE_S5 } from "./lessons-more-s5.ts";
import { MORE_S6 } from "./lessons-more-s6.ts";
import { MORE_S7 } from "./lessons-more-s7.ts";

// Sắp theo chặng (sort ổn định nên giữ thứ tự bài trong cùng chặng; bài thêm sau nằm cuối chặng).
export const LESSONS: Lesson[] = [...STAGE0, ...STAGE1, ...STAGE2, ...STAGE3, ...STAGE4, ...STAGE5, ...STAGE6, ...STAGE7, ...EXTRA, ...EXTRA2, ...MORE_S0, ...MORE_S1, ...MORE_S2, ...MORE_S3, ...MORE_S4, ...MORE_S5, ...MORE_S6, ...MORE_S7]
  .sort((a, b) => a.stage - b.stage);

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsOfStage = (stage: number) => LESSONS.filter((l) => l.stage === stage);
