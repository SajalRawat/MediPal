import { NextResponse } from "next/server";

/**
 * POST /api/tts
 *
 * Accepts { text: string, language?: string }
 * Flow (to be implemented):
 *   1. Call ElevenLabs API with:
 *      - model_id: "eleven_multilingual_v2" (required for Hindi quality)
 *      - The text to convert to speech
 *   2. Collect the audio stream into a Buffer
 *   3. Convert to base64
 *   4. Return { audio: base64string, mimeType: 'audio/mpeg' }
 *
 * NEVER call ElevenLabs from the browser — API key would be exposed.
 */
export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    // TODO: Implement ElevenLabs TTS call
    // const elevenlabs = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });
    // const audioStream = await elevenlabs.textToSpeech.convert("voice_id", {
    //   text,
    //   model_id: "eleven_multilingual_v2",
    // });
    // Collect stream → Buffer → base64

    return NextResponse.json({
      audio: null,
      mimeType: "audio/mpeg",
      message: "TTS stub — connect ElevenLabs API here",
    });
  } catch (error) {
    console.error("TTS error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
