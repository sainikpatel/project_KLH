from gtts import gTTS
import os
import uuid

AUDIO_FOLDER = "backend/data/audio"
os.makedirs(AUDIO_FOLDER, exist_ok=True)

def generate_audio(text: str, language: str = "en"):
    filename = f"{uuid.uuid4()}.mp3"
    filepath = os.path.join(AUDIO_FOLDER, filename)

    tts = gTTS(text=text, lang=language)
    tts.save(filepath)

    return filepath