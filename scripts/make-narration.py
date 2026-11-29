#!/workspace/53days/tools/tts-venv/bin/python
"""Generate Scenes 1 and 2 narration with Kokoro and ffmpeg."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

SITE = Path(__file__).resolve().parents[1]
# The legacy Piper voice and respelling map remain available as a manual fallback.
SAMPLE_RATE = 24000
DIPHTHONGS = {"ɔɪ": "Y", "eɪ": "A", "aɪ": "I", "oʊ": "O", "aʊ": "W"}
CONSONANTS = str.maketrans({"χ": "kh", "x": "kh", "r": "ɹ", "g": "ɡ"})
VOWELS = frozenset("AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻ")


def normalize_stress(ipa):
    result = []
    pending = []
    for char in ipa:
        if char in "ˈˌ":
            pending.append(char)
            continue
        if char in VOWELS:
            result.extend(pending)
            pending.clear()
        result.append(char)
    return "".join(result)


def scene_lines():
    # Evaluate the same data modules as the game, including JS escapes and constants.
    extract = """
    import {readFileSync} from 'node:fs';
    const lines = [];
    for (const file of process.argv.slice(1)) {
      const src = readFileSync(file).toString('base64');
      const {default: scene} = await import('data:text/javascript;base64,' + src);
      scene.steps.forEach((step, index) => {
        const words = [step.narration, step.dialogue].filter(x => typeof x === 'string' && x.trim());
        if (words.length !== 1) throw Error(file + ' invalid line ' + (index + 1));
        lines.push([scene.id, index + 1, words[0]]);
      });
    }
    console.log(JSON.stringify(lines));
    """
    files = [SITE / "js/scenes" / f"{n:02}.js" for n in (1, 2)]
    data = subprocess.check_output(["node", "--input-type=module", "-e", extract, *files])
    return json.loads(data)


def pronunciation(mapping):
    from misaki.en import US_VOCAB

    overrides = {}
    for phrase, ipa in mapping.items():
        for original, phoneme in DIPHTHONGS.items():
            ipa = ipa.replace(original, phoneme)
        ipa = normalize_stress(ipa.translate(CONSONANTS))
        unsupported = set(ipa) - US_VOCAB - {" "}
        if unsupported or not ipa.strip():
            raise ValueError(f"Invalid US phonemes for {phrase!r}: {ipa!r}")
        overrides[phrase.casefold()] = ipa

    if not overrides:
        return lambda line: line
    phrases = sorted(mapping, key=len, reverse=True)
    pattern = re.compile(r"\b(?:" + "|".join(map(re.escape, phrases)) + r")\b", re.I)

    def replace(match):
        phrase = match[0]
        return f"[{phrase}](/{overrides[phrase.casefold()]}/)"

    return lambda line: pattern.sub(replace, line)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--voice", default="am_michael")
    parser.add_argument("--device", default="cpu")
    parser.add_argument("--map", type=Path, default=SITE / "narration-ipa.json")
    parser.add_argument("--out-dir", type=Path, default=SITE / "audio/narration")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--bitrate", default="48k")
    args = parser.parse_args()
    out = args.out_dir.resolve()
    if not out.is_relative_to(SITE):
        parser.error("--out-dir must be inside the site")
    lines = scene_lines()
    pronounce = pronunciation(json.loads(args.map.read_text(encoding="utf-8")))
    from kokoro import KPipeline
    import numpy as np

    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device=args.device)
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as temp:
        work = Path(temp)
        for scene, number, line in lines:
            dest = out / f"s{scene:02}-line{number:02}.mp3"
            chunks = [audio for _, _, audio in pipeline(pronounce(line), voice=args.voice)]
            if not chunks:
                raise ValueError(f"No audio generated for {dest.name}")
            pcm = np.concatenate(chunks).astype("<f4", copy=False)
            mp3 = work / "line.mp3"
            subprocess.run([args.ffmpeg, "-nostdin", "-loglevel", "error", "-y",
                            "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
                            "-ac", "1", "-codec:a", "libmp3lame", "-b:a", args.bitrate, mp3],
                           input=pcm.tobytes(), check=True)
            mp3.replace(dest)
            print(dest, flush=True)


if __name__ == "__main__":
    main()
