import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import {
  encryptText,
  decryptText,
  encryptFile,
  decryptFile,
} from "./utils/crypto";

function App() {
  const [tab, setTab] = useState("text");

  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const [file, setFile] = useState(null);
  const [filePassword, setFilePassword] = useState("");
  const [fileOutput, setFileOutput] = useState("");
  const [fileLoading, setFileLoading] = useState(false);

  /* ================= CYBER BACKGROUND ================= */
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const chars = "01AES256KEYCRYPTSECURETOKENLOGIN";
    const fontSize = 14;
    const columns = Math.floor(w / fontSize);

    const drops = Array(columns).fill(1);

    function draw() {
      ctx.fillStyle = "rgba(2, 6, 23, 0.08)";
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(0, 255, 200, 0.6)";
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > h && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    }

    const interval = setInterval(draw, 33);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", resize);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /* ================= TEXT ================= */

  const handleEncrypt = async () => {
    if (!message || !password) return toast.error("Missing fields");

    try {
      setLoading(true);
      const res = await encryptText(message, password);
      setOutput(res);
      toast.success("Encrypted 🔐");
    } catch {
      toast.error("Encryption failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!message || !password) return toast.error("Missing fields");

    try {
      setLoading(true);
      const res = await decryptText(message, password);
      setOutput(res);
      toast.success("Decrypted 🔓");
    } catch {
      toast.error("Invalid data");
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILE ================= */

  const handleFileEncrypt = async () => {
    if (!file || !filePassword) return toast.error("Missing file/password");

    try {
      setFileLoading(true);

      const blob = await encryptFile(file, filePassword);

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name + ".secure";
      a.click();

      setFileOutput("Encrypted file ready");
      toast.success("File encrypted 🔐");
    } catch {
      toast.error("File encryption failed");
    } finally {
      setFileLoading(false);
    }
  };

  const handleFileDecrypt = async () => {
    if (!file || !filePassword) return toast.error("Missing file/password");

    try {
      setFileLoading(true);

      const blob = await decryptFile(file, filePassword);

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "decrypted_" + file.name.replace(".secure", "");
      a.click();

      setFileOutput("Decrypted file ready");
      toast.success("File decrypted 🔓");
    } catch {
      toast.error("Decryption failed");
    } finally {
      setFileLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white px-6 py-8 relative overflow-hidden">

      {/* 🌌 CYBER BACKGROUND */}
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-full h-full -z-10 opacity-40"
      />

      {/* HEADER */}
      <div className="glass p-6 rounded-2xl text-center mb-8">
        <h1 className="text-4xl font-bold neon">🔐 SecureCrypt</h1>
        <p className="text-slate-400 mt-2">
          Cyber-grade encryption workspace
        </p>
      </div>

      {/* TABS */}
      <div className="flex justify-center gap-4 mb-8">
        {["text", "files"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-xl transition ${
              tab === t
                ? "bg-cyan-500 text-black font-bold"
                : "glass hover:scale-105"
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* TEXT CENTERED */}
      {tab === "text" && (
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="glass p-6 rounded-2xl space-y-4 w-full max-w-lg">

            <h2 className="text-xl font-bold neon text-center">
              TEXT ENCRYPTION
            </h2>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-32 p-3 bg-slate-900 rounded-xl border border-slate-700"
              placeholder="Enter payload..."
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-slate-900 rounded-xl border border-slate-700"
              placeholder="key..."
            />

            <div className="flex gap-3">
              <button
                onClick={handleEncrypt}
                className="flex-1 bg-cyan-500 text-black py-2 rounded-xl font-bold"
              >
                ENCRYPT
              </button>

              <button
                onClick={handleDecrypt}
                className="flex-1 bg-emerald-500 text-black py-2 rounded-xl font-bold"
              >
                DECRYPT
              </button>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 min-h-[100px]">
              {output}
            </div>
          </div>
        </div>
      )}

      {/* FILE */}
      {tab === "files" && (
        <div className="glass p-6 rounded-2xl space-y-4 max-w-lg mx-auto">

          <h2 className="text-xl font-bold neon text-center">
            FILE VAULT
          </h2>

          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full p-3 bg-slate-900 rounded-xl border border-slate-700"
          />

          <input
            type="password"
            value={filePassword}
            onChange={(e) => setFilePassword(e.target.value)}
            className="w-full p-3 bg-slate-900 rounded-xl border border-slate-700"
            placeholder="key..."
          />

          <div className="flex gap-3">
            <button className="flex-1 bg-cyan-500 text-black py-2 rounded-xl font-bold">
              ENCRYPT FILE
            </button>

            <button className="flex-1 bg-emerald-500 text-black py-2 rounded-xl font-bold">
              DECRYPT FILE
            </button>
          </div>

          <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 min-h-[60px]">
            {fileOutput}
          </div>
        </div>
      )}

    </div>
  );
}

export default App;