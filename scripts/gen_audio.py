#!/usr/bin/env python3
"""Tạo file audio thật (giọng đọc thần kinh Kokoro, giấy phép Apache 2.0) cho mọi đoạn nghe.

Cách chạy (chỉ cần khi thêm hoặc sửa nội dung):
  python3 -m venv .venv-tts && .venv-tts/bin/pip install kokoro-onnx soundfile
  # tải 2 file mô hình (khoảng 120 MB) về scripts/tts/:
  #   https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
  #   https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
  node --experimental-strip-types scripts/audio-texts.ts > /tmp/audio-texts.json
  .venv-tts/bin/python scripts/gen_audio.py /tmp/audio-texts.json
Cần ffmpeg để nén mp3. File đã có thì bỏ qua; thêm --prune để xóa file không còn dùng.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")
MODEL = os.environ.get("KOKORO_MODEL", os.path.join(ROOT, "scripts", "tts", "kokoro-v1.0.int8.onnx"))
VOICES = os.environ.get("KOKORO_VOICES", os.path.join(ROOT, "scripts", "tts", "voices-v1.0.bin"))

# Giọng đơn: xen kẽ Mỹ và Anh như đề IELTS. Hội thoại: giữ một giọng cho mỗi người nói.
SOLO = ["af_heart", "bm_george", "af_bella", "bf_emma", "am_michael", "bm_lewis", "af_sarah", "bf_isabella"]
FEMALE = {"af": ["af_heart", "af_bella", "af_sarah", "af_nicole"], "bf": ["bf_emma", "bf_isabella", "bf_alice"]}
MALE = {"am": ["am_michael", "am_adam", "am_eric"], "bm": ["bm_george", "bm_lewis", "bm_daniel"]}
FEMALE_NAMES = {"anna", "linh", "lan", "hoa", "mai", "emma", "sarah", "lisa", "kate", "anne", "jane", "mary", "amy", "lucy", "nga", "thu", "ha", "receptionist"}


def fnv1a(s: str, seed: int) -> int:
    h = seed
    b = s.encode("utf-16-le")  # giống charCodeAt của JavaScript (đơn vị UTF-16)
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def key_of(text: str) -> str:
    t = " ".join(text.split())
    return f"{fnv1a(t, 0x811c9dc5):08x}{fnv1a(t, 0x1b873593):08x}"


def lang_of(voice: str) -> str:
    return "en-gb" if voice.startswith("b") else "en-us"


def voices_for(item) -> list:
    turns = item["turns"]
    h = int(item["key"][:8], 16)
    if len(turns) == 1:
        return [SOLO[h % len(SOLO)]]
    accent = "b" if h % 2 else "a"
    names, f_i, m_i, pick = [], 0, 0, {}
    for t in turns:
        n = t["speaker"] or "_"
        if n in pick:
            continue
        if n.lower() in FEMALE_NAMES:
            pick[n] = FEMALE[accent + "f"][f_i % len(FEMALE[accent + "f"])]; f_i += 1
        else:
            pick[n] = MALE[accent + "m"][m_i % len(MALE[accent + "m"])]; m_i += 1
    return [pick[t["speaker"] or "_"] for t in turns]


def main():
    items = json.load(open(sys.argv[1]))
    os.makedirs(OUT, exist_ok=True)
    k = Kokoro(MODEL, VOICES)
    made = 0
    for i, it in enumerate(items):
        # Kiểm tra cách băm khớp với lib/audioKey.ts.
        if key_of(it["text"]) != it["key"]:
            sys.exit(f"Băm không khớp với lib/audioKey.ts: {it['text'][:60]}")
        dst = os.path.join(OUT, it["key"] + ".mp3")
        if os.path.exists(dst):
            continue
        parts = []
        for t, v in zip(it["turns"], voices_for(it)):
            samples, sr = k.create(t["text"], voice=v, speed=0.95 if it["kind"] in ("listen", "mock") else 0.9, lang=lang_of(v))
            parts.append(samples)
            parts.append(np.zeros(int(sr * 0.35), dtype=samples.dtype))
        audio = np.concatenate(parts[:-1]) if parts else np.zeros(1)
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            sf.write(tmp.name, audio, sr)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-ac", "1", "-ar", "24000", "-b:a", "40k", dst], check=True)
        made += 1
        if made % 50 == 0:
            print(f"{made} file...", flush=True)
    keys = {it["key"] for it in items}
    if "--prune" in sys.argv:
        for f in os.listdir(OUT):
            if f.endswith(".mp3") and f[:-4] not in keys:
                os.remove(os.path.join(OUT, f))
    print(f"Xong: tạo mới {made}, tổng {len(items)} đoạn.")


if __name__ == "__main__":
    main()
