import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleSpeak = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      });

      if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
          const data = await response.json();
          if (data?.error) message = data.error;
        } catch {
          // Ignore non-JSON error body
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const nextUrl = URL.createObjectURL(blob);

      setAudioUrl((prevUrl) => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return nextUrl;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Browser may block autoplay if user gesture expired; controls remain available
      });
    }
  }, [audioUrl]);

  const handleReplay = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  return (
    <main className="container">
      <section className="card">
        <header className="header">
          <h1>Voice Engine POC</h1>
          <p className="subtitle">Text-to-Speech powered by Deepgram Aura 2</p>
        </header>

        <form onSubmit={handleSpeak} className="form">
          <label htmlFor="tts-input" className="label">
            Text to speak
          </label>
          <textarea
            id="tts-input"
            className="textarea"
            rows={5}
            placeholder="Enter text here and click Speak..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
          />

          <div className="actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !text.trim()}
            >
              {isLoading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                'Speak'
              )}
            </button>

            {audioUrl && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReplay}
                disabled={isLoading}
              >
                Replay
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {audioUrl && (
          <div className="player">
            <audio ref={audioRef} controls src={audioUrl} className="audio" />
          </div>
        )}
      </section>
    </main>
  );
}

