"use client";

import { useState } from "react";
import SocialShare from "@/components/SocialShare";

interface GuideActionsProps {
  url: string;
  imageUrl: string;
  description: string;
}

export default function GuideActions({
  url,
  imageUrl,
  description,
}: GuideActionsProps) {
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  }

  const pinterestHref = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(
    url
  )}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(
    description
  )}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied ✓");
    } catch {
      showToast("Copy failed — copy from the address bar");
    }
  }

  return (
    <>
      <div className="guide-actions">
        <a
          className="copybtn pin-btn"
          href={pinterestHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          📌 Save to Pinterest
        </a>
        <button
          type="button"
          className="copybtn"
          onClick={() => window.print()}
        >
          🖨 Print guide
        </button>
        <button type="button" className="copybtn" onClick={handleCopyLink}>
          🔗 Copy link
        </button>
        <SocialShare
          title={description}
          url={url}
          description=""
          onToast={showToast}
        />
      </div>
      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </>
  );
}
