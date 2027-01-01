"""Presque II. One live local synthesis model, two voice states, no clip bank."""
import json, sys
from pathlib import Path
import numpy as np
import os
ROOT=Path(__file__).resolve().parent
HOME=Path(os.environ.get("PRESQUE_HOME",ROOT))
CFG=json.loads((ROOT/'config.json').read_text())
ASR=HOME/'reconnaissance'

class Voix:
    def __init__(self):
        from pocket_tts import TTSModel
        self.model=TTSModel.load_model(language=CFG['language'])
        self.states={w:self.model.get_state_for_audio_prompt(CFG[w]) for w in "AB"}

if __name__=="__main__":
    if sys.argv[1]=="micro":
        from huggingface_hub import snapshot_download
        snapshot_download("mlx-community/whisper-small-mlx",local_dir=str(ASR))
        from room import transcribe
        transcribe(np.zeros(64000,dtype=np.float32))
