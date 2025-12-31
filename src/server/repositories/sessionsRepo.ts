import { db } from "@/lib/db";
import crypto from "node:crypto";

export async function createSession() {
  const id = crypto.randomUUID();
  const { rows } = await db.query(
    `INSERT INTO "ChatSession"(id) VALUES($1) RETURNING id, created_at`,
    [id]
  );
  return rows[0];
}

export async function getSessionWithMessages(sessionId: string) {
  const sess = await db.query(
    `SELECT id, profile_json, is_deleted FROM "ChatSession" WHERE id=$1`,
    [sessionId]
  );
  if (!sess.rows[0] || sess.rows[0].is_deleted) return null;

  const msgs = await db.query(
    `SELECT role, content, created_at FROM "ChatMessage" WHERE session_id=$1 ORDER BY created_at ASC`,
    [sessionId]
  );

  return {
    profile_json: sess.rows[0].profile_json,
    messages: msgs.rows
  };
}

export async function getRecentMessages(sessionId: string, limit = 10) {
  const { rows } = await db.query(
    `SELECT role, content FROM "ChatMessage" WHERE session_id=$1 ORDER BY created_at DESC LIMIT $2`,
    [sessionId, limit]
  );
  return rows.reverse();
}

export async function appendMessage(sessionId: string, role: "user"|"assistant"|"system", content: string) {
  await db.query(
    `INSERT INTO "ChatMessage"(session_id, role, content) VALUES($1,$2,$3)`,
    [sessionId, role, content]
  );
}

export async function updateProfile(sessionId: string, profile: unknown) {
  await db.query(
    `UPDATE "ChatSession" SET profile_json=$2 WHERE id=$1`,
    [sessionId, profile]
  );
}

export async function markSessionDeleted(sessionId: string) {
  await db.query(`UPDATE "ChatSession" SET is_deleted=TRUE WHERE id=$1`, [sessionId]);
}
