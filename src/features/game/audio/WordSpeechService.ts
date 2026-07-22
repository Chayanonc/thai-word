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
    const isEnglish = /^[A-Z]+$/i.test(word);
    const language = isEnglish ? "en-US" : "th-TH";
    const voicePrefix = isEnglish ? "en" : "th";
    const matchingVoice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.lang.toLowerCase().startsWith(voicePrefix));

    utterance.lang = language;
    utterance.rate = isEnglish ? 0.85 : 0.78;
    utterance.pitch = 1;
    if (matchingVoice) utterance.voice = matchingVoice;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }

  stop() {
    if (this.isSupported()) window.speechSynthesis.cancel();
  }
}
