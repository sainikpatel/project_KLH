export default function AudioPlayer({ text }) {
  const handlePlay = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
  };

  return (
    <button onClick={handlePlay} style={{
      marginTop: "10px",
      padding: "8px 12px",
      borderRadius: "6px",
      border: "none",
      background: "#28a745",
      color: "white"
    }}>
      🔊 Play Audio
    </button>
  );
}