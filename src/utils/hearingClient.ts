// src/utils/hearingClient.ts
export async function sendHearingMessage(baseUrl: string, token: string, message: string) {
    const res = await fetch(`${baseUrl}/webhook/hearing-message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, message }),
    });
  
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`hearing-message failed: ${res.status} ${text}`);
    }
  
    return (await res.json()) as { token: string; assistant: string };
  }
  