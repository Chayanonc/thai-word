export class WordSpeechService {
  isSupported() {
    return (
      typeof window !== "undefined" &&
      typeof window.speechSynthesis !== "undefined" &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  }

  speak(word: string) {
    if (!this.isSupported()) return false;

    const utterance = new SpeechSynthesisUtterance(`${word}`);
    const thaiVoice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.lang.toLowerCase().startsWith("th"));

    utterance.lang = "th-TH";
    utterance.rate = 0.78;
    utterance.pitch = 1;
    if (thaiVoice) utterance.voice = thaiVoice;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }

  stop() {
    if (this.isSupported()) window.speechSynthesis.cancel();
  }
}
