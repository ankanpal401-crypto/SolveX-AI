const API_URL = "http://127.0.0.1:5000/api";

export async function createVoiceSession(token) {
    const response = await fetch(`${API_URL}/voice/session`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to start voice chat.");
    }

    return data.client_secret;
}