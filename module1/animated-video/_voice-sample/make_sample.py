"""Voice sample: one scene in the new narration style, at the new pace (+0%) and the old one (-10%)."""
import asyncio, subprocess, sys
from pathlib import Path
SK = Path(__file__).resolve().parents[3] / "module-animator"
sys.path.insert(0, str(SK / "scripts"))
import edge_tts
from narrationrules import scan_craft

TEXT = ("Suppose we ask an assistant why order eight eight one two missed its delivery date. "
        "A chat model answers at once, in fluent sentences, and the answer may be invented, because it never looked anything up. "
        "So what would it take to get a real answer? The model has to be able to look. "
        "The plainest attempt gives it one tool, a lookup for orders. "
        "The model reasons that it needs the order, calls the lookup, and reads what comes back. Then it decides again. "
        "The supplier is late, so it asks for the supplier's estimate, reads that, and now it has enough to answer. "
        "That cycle of reasoning, calling a tool, reading the result and deciding the next step is what we call the agent loop. "
        "Does it always end well? It ends well only when we give it a rule for stopping. "
        "Without one, the same loop can keep calling the lookup, and every call costs us money. "
        "Remember the order lookup? A loop is only useful when we also say when it is finished, and that is where we go next.")
print("craft findings:", scan_craft(TEXT) or "none")
print(len(TEXT.split()), "words")
ff = subprocess.check_output(["where", "ffmpeg"], text=True).split()[0] if sys.platform == "win32" else "ffmpeg"
for rate, tag in (("-10%", "old_minus10"),):
    raw = Path(__file__).with_name(f"_{tag}.mp3")
    for attempt in range(8):
        try:
            raw.unlink(missing_ok=True)
            asyncio.run(edge_tts.Communicate(TEXT, "en-US-AndrewMultilingualNeural", rate=rate).save(str(raw)))
            if raw.stat().st_size > 50000: break
        except Exception as e:
            print("retry", e); __import__("time").sleep(4)
    out = Path(__file__).with_name(f"agent-loop-scene_{tag}.mp3")
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "24000", "-ac", "1", "-b:a", "64k", str(out)], check=True)
    raw.unlink()
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], text=True))
    print(f"{out.name}: {d:.1f} s, {len(TEXT.split()) / d * 60:.0f} wpm")
