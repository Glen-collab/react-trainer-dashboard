// Keeps an unsent summary in the coach's journal. The client never sees it.
export async function saveDraft(clientEmail, period, body) {
  if (!clientEmail || !body?.trim() || body === '(no response)') return false;
  try {
    const token = (JSON.parse(localStorage.getItem('bsa_dashboard_auth')) || {}).token || '';
    const res = await fetch('https://app.bestrongagain.com/api/coaches/share-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ client_email: clientEmail, period, body, draft: true }),
    });
    return res.ok;
  } catch { return false; }
}
