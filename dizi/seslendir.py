# Kullanım: python3 seslendir.py <metin.txt> <cikti.wav> [ses]  (pip install supertonic)
import sys
from supertonic import TTS
t=open(sys.argv[1],encoding="utf-8").read().strip(); tts=TTS(auto_download=True)
wav,_=tts.synthesize(t,voice_style=tts.get_voice_style(voice_name=sys.argv[3] if len(sys.argv)>3 else "M5"),lang="tr",total_steps=16,speed=1.05)
tts.save_audio(wav,sys.argv[2])
