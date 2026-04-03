import { useState } from 'react';
import './App.css';

// SVG Icons
const SparklesIcon = ({ className }) => (
  <svg className={`icon ${className || ''}`} viewBox="0 0 24 24">
    <path d="M12 3v18M3 12h18" stroke="transparent" />
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
  </svg>
);

const ImageIcon = ({ className }) => (
  <svg className={`icon ${className || ''}`} viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

async function query(data) {
  const response = await fetch(
    "https://router.huggingface.co/nscale/v1/images/generations",
    {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_HF_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  if (!response.ok) {
    throw new Error(`API returned an error: ${response.statusText}`);
  }
  const result = await response.json();
  if (result && result.data && result.data.length > 0 && result.data[0].b64_json) {
    return `data:image/jpeg;base64,${result.data[0].b64_json}`;
  }
  throw new Error("Invalid format returned from API.");
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setImageUrl('');

    try {
      const generatedUrl = await query({
        response_format: "b64_json",
        prompt: prompt.trim(),
        model: "stabilityai/stable-diffusion-xl-base-1.0",
      });
      setImageUrl(generatedUrl);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to generate image. See console for details.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <div className="generator-card">

        <header className="header">
          <h1>Visionary AI</h1>
          <p>Transform your imagination into stunning visuals</p>
        </header>

        <form className="input-section" onSubmit={handleGenerate}>
          <input
            type="text"
            className="prompt-input"
            placeholder="Describe what you want to see..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            autoFocus
          />
          <button
            type="submit"
            className="generate-btn"
            disabled={!prompt.trim() || isGenerating}
          >
            <SparklesIcon className="btn-icon sparkle-icon" />
            <span>Generate</span>
          </button>
        </form>

        <div className={`image-section ${imageUrl ? 'has-image' : ''}`}>
          {isGenerating ? (
            <div className="loading-content">
              <div className="spinner"></div>
              <div className="loading-text">Crafting your vision...</div>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={`Generated: ${prompt}`}
              className="generated-image"
              onLoad={(e) => e.target.classList.add('loaded')}
            />
          ) : (
            <div className="placeholder-content">
              <ImageIcon className="icon-large" />
              <p>Your creation will appear here</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
