const ELEVEN_LABS_VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2"; // Alice (Engaging Educator)

async function generateElevenLabsSpeech(text, apiKey) {
  return fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVEN_LABS_VOICE_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": apiKey },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.5, similarity_boost: 0.75 }
    })
  });
}

async function generateOpenAISpeech(text, apiKey) {
  return fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { 
      "Content-Type": "application/json", 
      "Authorization": `Bearer ${apiKey}` 
    },
    body: JSON.stringify({
      model: "tts-1",
      voice: "nova", // Reassuring, friendly voice
      input: text
    })
  });
}

async function generateSpeech(text) {
  const elevenKey = process.env.ELEVEN_LABS_API_KEY;
  const openAIKey = process.env.OPENAI_API_KEY;

  // Clean text of markdown and extra whitespace
  const cleanText = text.replace(/\*\*/g, "").replace(/^[•\-]\s/gm, "").replace(/\n/g, " ").trim();

  // 1. Try ElevenLabs
  if (elevenKey) {
    try {
      const response = await generateElevenLabsSpeech(cleanText, elevenKey);
      if (response.ok) {
        console.log("TTS: Used ElevenLabs");
        return response;
      }
      console.warn(`ElevenLabs failed (${response.status}), attempting OpenAI fallback...`);
    } catch (err) {
      console.warn("ElevenLabs connection error:", err.message);
    }
  }

  // 2. Try OpenAI Fallback
  if (openAIKey) {
    try {
      const response = await generateOpenAISpeech(cleanText, openAIKey);
      if (response.ok) {
        console.log("TTS: Used OpenAI Fallback");
        return response;
      }
      const errorText = await response.text();
      console.error(`OpenAI failed (${response.status}): ${errorText}`);
    } catch (err) {
      console.error("OpenAI connection error:", err.message);
    }
  }

  throw new Error("Speech generation failed: Both ElevenLabs and OpenAI services were unavailable or returned errors.");
}

module.exports = { generateSpeech };
