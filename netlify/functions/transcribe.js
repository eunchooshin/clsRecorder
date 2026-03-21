exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: "Method Not Allowed" };
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "서버에 GROQ_API_KEY가 설정되지 않았습니다." }),
    };
  }

  try {
    const { audioBase64, mimeType } = JSON.parse(event.body);

    if (!audioBase64) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "오디오 데이터가 없습니다." }),
      };
    }

    const audioBuffer = Buffer.from(audioBase64, "base64");

    const ext = mimeType === "audio/webm" ? "webm"
              : mimeType === "audio/ogg" ? "ogg"
              : mimeType === "audio/mp4" ? "m4a"
              : "webm";

    // Use native FormData (Node.js 18+)
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: mimeType || "audio/webm" });
    formData.append("file", audioBlob, `audio.${ext}`);
    formData.append("model", "whisper-large-v3");
    formData.append("response_format", "verbose_json");
    formData.append("temperature", "0");

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Groq Whisper API error:", response.status, errorText);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: `음성 인식 API 오류: ${response.status}` }),
      };
    }

    const result = await response.json();
    console.log("Whisper detected language:", result.language, "text:", result.text);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ text: result.text || "", language: result.language || "" }),
    };
  } catch (err) {
    console.error("Transcription error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "음성 인식 처리 중 오류가 발생했습니다." }),
    };
  }
};
