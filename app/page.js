"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [stramResponse, setStramResponse] = useState("");

  const [loading, setLoading] = useState(false);
    const [stramLoading, setStramLoading] = useState(false);


  // Normal (non-stream) chat
  const handleChat = async () => {
    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      setResponse(data.response);
    } catch (error) {
      setResponse("Error: " + error.message);
    }

    setLoading(false);
  };

  // STREAMING chat (SSE)
  const handleStreamChat = async () => {
    setStramLoading(true);
    setStramResponse("");

    try {
      const res = await fetch("/api/chat-stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      if (!res.body) {
        setStramResponse("No response body received");
        setStramLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      // Read incoming stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.substring(6));
              console.log("data...............",data)
              setStramResponse((prev) => prev + data);
            } catch {
              // ignore malformed lines
            }
          }
        }
      }
    } catch (error) {
      setStramResponse("Error: " + error.message);
    }

    setStramLoading(false);
  };

  return (
    <div className={styles.page}>
      <h1 style={{ color: "white" }}>Get Started with Next.js + AI</h1>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Enter your message"
        rows={4}
        style={{
          width: "100%",
          marginBottom: "10px",
          padding: "10px",
        }}
      />

      <div>
        <button onClick={handleChat}>
          {loading ? "Loading..." : "Chat"}
        </button>

        <button
          onClick={handleStreamChat}
          style={{ marginLeft: "10px", marginBottom: "10px" }}
        >
          {stramLoading ? "Loading..." : "Stream Chat"}
        </button>
      </div>
      <h2 style={{ color: "white", marginTop: "20px", whiteSpace: "pre-wrap" }}>
        {response}
      </h2>
      {/* Response Area */}
      <h2 style={{ color: "white", marginTop: "20px", whiteSpace: "pre-wrap" }}>
        {stramResponse}
      </h2>
    </div>
  );
}
