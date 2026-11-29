#!/usr/bin/env python3
"""Generate Scenes 1 and 2 narration with local Node.js, Piper and ffmpeg."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

SITE = Path(__file__).resolve().parents[1]
TOOLS = SITE.parent / "tools"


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
    phrases = sorted(mapping, key=len, reverse=True)
    pattern = re.compile(r"\b(?:" + "|".join(map(re.escape, phrases)) + r")\b", re.I)
    replacements = {key.casefold(): value for key, value in mapping.items()}
    return lambda line: pattern.sub(lambda m: replacements[m[0].casefold()], line)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--piper", default=str(TOOLS / "piper-venv/bin/piper"))
    parser.add_argument("--model", type=Path, default=TOOLS / "piper-voices/en_US-ryan-high.onnx")
    parser.add_argument("--map", type=Path, default=SITE / "narration-pronounce.json")
    parser.add_argument("--out-dir", type=Path, default=SITE / "audio/narration")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--bitrate", default="48k")
    args = parser.parse_args()
    out = args.out_dir.resolve()
    if not out.is_relative_to(SITE):
        parser.error("--out-dir must be inside the site")
    lines = scene_lines()
    pronounce = pronunciation(json.loads(args.map.read_text(encoding="utf-8")))
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as temp:
        work = Path(temp)
        env = dict(os.environ, TMPDIR=temp, PYTHONDONTWRITEBYTECODE="1", XDG_CACHE_HOME=temp)
        for scene, number, line in lines:
            dest = out / f"s{scene:02}-line{number:02}.mp3"
            wav = work / "line.wav"
            subprocess.run([args.piper, "--model", args.model, "--output_file", wav],
                           input=pronounce(line) + "\n", encoding="utf-8", check=True, env=env)
            mp3 = work / "line.mp3"
            subprocess.run([args.ffmpeg, "-nostdin", "-loglevel", "error", "-y", "-i", wav,
                            "-ac", "1", "-codec:a", "libmp3lame", "-b:a", args.bitrate, mp3],
                           check=True, env=env)
            mp3.replace(dest)
            print(dest, flush=True)


if __name__ == "__main__":
    main()
