import { kv } from "@vercel/kv";

export default async function handler(req, res) {
  // CORS Headers (in case of multi-origin development)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Use a fixed key because there is only one user (KT)
  const KV_KEY = "neon_doodle_tracker_state";

  if (req.method === "GET") {
    try {
      const state = await kv.get(KV_KEY);
      return res.status(200).json(state || {});
    } catch (err) {
      console.error("Vercel KV GET error:", err);
      return res.status(500).json({ error: "Failed to read data from server" });
    }
  } else if (req.method === "POST") {
    try {
      const { state } = req.body;
      if (!state) {
        return res.status(400).json({ error: "Missing state payload" });
      }
      await kv.set(KV_KEY, state);
      return res.status(200).json({ success: true });
    } catch (err) {
      console.error("Vercel KV SET error:", err);
      return res.status(500).json({ error: "Failed to save data to server" });
    }
  } else {
    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}
