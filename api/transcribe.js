import fs from "fs";
import path from "path";
import formidable from "formidable";
import OpenAI from "openai";

export const config = {
  api: {
    bodyParser: false, // We use formidable for file upload
  }
};

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Only POST allowed" });
  }

  const form = new formidable.IncomingForm();
  form.uploadDir = "./"; // or a temp folder
  form.keepExtensions = true;

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "File upload failed" });
    const videoPath = files.video.filepath;
    try {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(videoPath),
        model: "whisper-1",
      });
      res.status(200).json({ transcript: transcription.text });
      // ✅ Optionally delete uploaded file after processing
      fs.unlinkSync(videoPath);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Transcription failed" });
    }
  });
}



// import { useState } from "react";

// export default function TranscribePage() {
//   const [transcript, setTranscript] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const formData = new FormData();
//     formData.append("video", file);

//     setLoading(true);
//     const res = await fetch("/api/transcribe", {
//       method: "POST",
//       body: formData,
//     });

//     const data = await res.json();
//     setTranscript(data.transcript);
//     setLoading(false);
//   };

//   return (
//     <div>
//       <h1>Video Transcription</h1>
//       <input type="file" accept="video/*" onChange={handleUpload} />
//       {loading ? <p>Transcribing...</p> : <p>{transcript}</p>}
//     </div>
//   );
// }
