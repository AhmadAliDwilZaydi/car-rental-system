"use client";

import { useState, useCallback, useRef } from "react";
import { Bot, X, Minimize2, RefreshCw, Wifi, WifiOff } from "lucide-react";
import AiChatMessages, { Message } from "./AiChatMessages";
import AiChatInput from "./AiChatInput";
import { SYSTEM_PROMPT, QUICK_REPLIES, WELCOME_MESSAGE } from "./systemPrompt";

// ─── Konfigurasi Ollama ───────────────────────────────────────────────────────
const OLLAMA_BASE_URL = "https://ollama.if.unismuh.ac.id";
const OLLAMA_MODEL = "llama3.2"; // Ganti jika model berbeda di server kampus

// ─── Keyframes CSS (diinjeksi sekali ke <head>) ────────────────────────────────
const CSS_KEYFRAMES = `
@keyframes aiPulseRing {
  0%   { transform: scale(1);   opacity: 0.6; }
  70%  { transform: scale(1.45); opacity: 0; }
  100% { transform: scale(1.45); opacity: 0; }
}
@keyframes aiSlideUp {
  from { opacity: 0; transform: translateY(20px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}
@keyframes aiMsgFadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes aiTypingDot {
  0%, 60%, 100% { transform: translateY(0);    opacity: 0.4; }
  30%           { transform: translateY(-5px); opacity: 1;   }
}
@keyframes aiFabSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
`;

function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("ai-chat-keyframes")) return;
  const style = document.createElement("style");
  style.id = "ai-chat-keyframes";
  style.textContent = CSS_KEYFRAMES;
  document.head.appendChild(style);
}

// ─── Helper ────────────────────────────────────────────────────────────────────
function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function makeWelcome(): Message {
  return {
    id: makeId(),
    role: "assistant",
    content: WELCOME_MESSAGE,
    timestamp: new Date(),
  };
}

// ─── Komponen Utama ────────────────────────────────────────────────────────────
export default function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([makeWelcome()]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [hasNewMsg, setHasNewMsg] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Inject CSS keyframes sekali
  if (typeof window !== "undefined") injectStyles();

  const open = () => {
    setIsOpen(true);
    setHasNewMsg(false);
  };
  const close = () => {
    setIsOpen(false);
    // Batalkan streaming jika sedang berjalan
    abortRef.current?.abort();
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([makeWelcome()]);
    setIsLoading(false);
    setIsOnline(true);
  };

  // ─── Kirim pesan & streaming response ─────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string) => {
      if (isLoading) return;

      // Tambahkan pesan user
      const userMsg: Message = {
        id: makeId(),
        role: "user",
        content: text,
        timestamp: new Date(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setIsLoading(true);
      setIsOnline(true);

      // Siapkan placeholder pesan AI (akan diisi streaming)
      const assistantId = makeId();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
        },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const history = updatedMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            model: OLLAMA_MODEL,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...history,
            ],
            stream: true,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader");

        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          // Ollama streaming: setiap baris adalah JSON object
          const lines = chunk.split("\n").filter((l) => l.trim());

          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              const delta = parsed?.message?.content || "";
              fullContent += delta;

              // Update pesan AI secara real-time
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: fullContent } : m
                )
              );
            } catch {
              // Abaikan baris yang bukan JSON valid
            }
          }
        }

        setIsOnline(true);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          // User membatalkan, tidak perlu error
          return;
        }

        setIsOnline(false);

        // Update placeholder dengan pesan error
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    "⚠️ Maaf, saya tidak dapat terhubung ke server saat ini. Silakan coba lagi beberapa saat, atau hubungi admin langsung untuk bantuan.",
                }
              : m
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading]
  );

  const handleQuickReply = (text: string) => {
    // Hapus emoji prefix sebelum dikirim
    const clean = text.replace(/^[^\w\u00C0-\u024F\u4E00-\u9FFF]+/, "").trim();
    sendMessage(clean);
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Floating Action Button ── */}
      <div
        style={{
          position: "fixed",
          bottom: "28px",
          right: "28px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "12px",
        }}
      >
        {/* Tooltip label */}
        {!isOpen && (
          <div
            style={{
              background: "rgba(15,23,42,0.85)",
              color: "white",
              fontSize: "12px",
              fontWeight: 600,
              padding: "6px 12px",
              borderRadius: "20px",
              backdropFilter: "blur(8px)",
              whiteSpace: "nowrap",
              boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
              animation: "aiMsgFadeIn 0.3s ease-out",
              letterSpacing: "0.02em",
            }}
          >
            💬 Tanya Kira — AI CS
          </div>
        )}

        {/* FAB button */}
        <div style={{ position: "relative" }}>
          {/* Pulse ring */}
          {!isOpen && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                background: "rgba(59,130,246,0.4)",
                animation: "aiPulseRing 2s ease-out infinite",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Badge pesan baru */}
          {hasNewMsg && !isOpen && (
            <div
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                background: "#ef4444",
                border: "2px solid white",
                zIndex: 1,
              }}
            />
          )}

          <button
            onClick={isOpen ? close : open}
            title={isOpen ? "Tutup chat" : "Buka chat AI"}
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "50%",
              border: "none",
              cursor: "pointer",
              background: isOpen
                ? "linear-gradient(135deg, #475569, #334155)"
                : "linear-gradient(135deg, #3b82f6, #06b6d4)",
              boxShadow: isOpen
                ? "0 4px 20px rgba(71,85,105,0.5)"
                : "0 6px 24px rgba(59,130,246,0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              transform: isOpen ? "rotate(0deg) scale(1)" : "rotate(0deg) scale(1)",
              position: "relative",
              zIndex: 1,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            }}
          >
            {isOpen ? (
              <X size={22} color="white" strokeWidth={2.5} />
            ) : (
              <Bot size={24} color="white" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* ── Chat Panel ── */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "100px",
            right: "28px",
            width: "min(400px, calc(100vw - 40px))",
            height: "min(560px, calc(100vh - 140px))",
            zIndex: 9998,
            display: "flex",
            flexDirection: "column",
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow:
              "0 25px 60px rgba(0,0,0,0.18), 0 8px 24px rgba(59,130,246,0.12)",
            animation: "aiSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
            background: "rgba(241,246,255,0.85)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.7)",
          }}
        >
          {/* ── Header ── */}
          <div
            style={{
              background: "linear-gradient(135deg, #1d4ed8, #0891b2)",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexShrink: 0,
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Bot size={20} color="white" />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  color: "white",
                  fontWeight: 700,
                  fontSize: "14px",
                  letterSpacing: "0.01em",
                }}
              >
                Kira — AI Customer Service
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  marginTop: "2px",
                }}
              >
                {isOnline ? (
                  <Wifi size={10} color="rgba(255,255,255,0.8)" />
                ) : (
                  <WifiOff size={10} color="#fca5a5" />
                )}
                <span
                  style={{
                    color: isOnline ? "rgba(255,255,255,0.8)" : "#fca5a5",
                    fontSize: "11px",
                  }}
                >
                  {isLoading
                    ? "Sedang mengetik..."
                    : isOnline
                    ? "Online • Siap membantu"
                    : "Koneksi terputus"}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                onClick={reset}
                title="Reset percakapan"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  border: "none",
                  background: "rgba(255,255,255,0.15)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.25)")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.15)")
                }
              >
                <RefreshCw size={13} color="white" />
              </button>
              <button
                onClick={close}
                title="Tutup"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  border: "none",
                  background: "rgba(255,255,255,0.15)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.25)")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.15)")
                }
              >
                <Minimize2 size={13} color="white" />
              </button>
            </div>
          </div>

          {/* ── Messages ── */}
          <AiChatMessages messages={messages} isLoading={isLoading} />

          {/* ── Quick Replies (tampil hanya setelah welcome, belum ada user msg) ── */}
          {messages.length === 1 && (
            <div
              style={{
                padding: "8px 16px 4px",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
                flexShrink: 0,
                borderTop: "1px solid rgba(226,232,240,0.5)",
              }}
            >
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => handleQuickReply(qr)}
                  style={{
                    padding: "5px 11px",
                    borderRadius: "20px",
                    border: "1.5px solid rgba(59,130,246,0.35)",
                    background: "rgba(239,246,255,0.9)",
                    color: "#2563eb",
                    fontSize: "11.5px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                    whiteSpace: "nowrap",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement;
                    btn.style.background = "#dbeafe";
                    btn.style.borderColor = "rgba(59,130,246,0.6)";
                    btn.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    const btn = e.currentTarget as HTMLButtonElement;
                    btn.style.background = "rgba(239,246,255,0.9)";
                    btn.style.borderColor = "rgba(59,130,246,0.35)";
                    btn.style.transform = "translateY(0)";
                  }}
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          {/* ── Input ── */}
          <AiChatInput onSend={sendMessage} isLoading={isLoading} />
        </div>
      )}
    </>
  );
}
