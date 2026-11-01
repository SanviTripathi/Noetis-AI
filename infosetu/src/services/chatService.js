const API_BASE = "http://localhost:5000/api";

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.errorCode = data.errorCode;
    throw error;
  }

  return data;
}

export async function sendChatMessage(message, language = "en") {
  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, language }),
  });

  const data = await parseResponse(response);

  return {
    reply: data.reply || "",
    sourceType: data.sourceType || "general_knowledge",
    verificationStatus: data.verificationStatus || "unverified",
    citations: data.citations || [],
    officialSources: data.officialSources || [],
    activeDocument: data.activeDocument || null,
  };
}

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  return parseResponse(response);
}

export async function getDocumentStatus() {
  const response = await fetch(`${API_BASE}/upload/status`);
  return parseResponse(response);
}

export async function clearActiveDocument() {
  const response = await fetch(`${API_BASE}/upload`, {
    method: "DELETE",
  });
  return parseResponse(response);
}
