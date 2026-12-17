import React, { createContext, useContext, useState, useEffect } from 'react';

const VoiceContext = createContext();

export const useVoice = () => useContext(VoiceContext);

export const VoiceProvider = ({ children }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [synth, setSynth] = useState(null);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSynth(window.speechSynthesis);
    }
  }, []);

  const toggleMute = () => {
    setIsMuted(prev => {
      const nextState = !prev;
      if (nextState && synth) {
        synth.cancel();
      }
      return nextState;
    });
  };

  const speak = (text) => {
    if (isMuted || !synth || !text) return;

    // Cancel ongoing speech
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick a natural English voice if available
    const voices = synth.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB') || v.lang.includes('en-IN'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    synth.speak(utterance);
  };

  return (
    <VoiceContext.Provider value={{ isMuted, toggleMute, speak }}>
      {children}
    </VoiceContext.Provider>
  );
};
