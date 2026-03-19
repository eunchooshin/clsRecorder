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

    // Build multipart/form-data
    const boundary = "----FormBoundary" + Date.now().toString(36);

    const beforeFile = Buffer.from(
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="file"; filename="audio.${ext}"\r\n` +
      `Content-Type: ${mimeType || "audio/webm"}\r\n\r\n`
    );

    const afterFile = Buffer.from(
      `\r\n--${boundary}\r\n` +
      `Content-Disposition: form-data; name="model"\r\n\r\n` +
      `whisper-large-v3\r\n` +
      `--${boundary}--\r\n`
    );

    const formBody = Buffer.concat([beforeFile, audioBuffer, afterFile]);

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
      },
      body: formBody,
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

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ text: result.text || "" }),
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
