import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.resolve(__dirname, "..", "firebase-applet-config.json");

const fileConfig = fs.existsSync(configPath)
  ? JSON.parse(fs.readFileSync(configPath, "utf8"))
  : {};

const resolvedProjectId =
  process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || fileConfig.projectId;
const databaseId = process.env.FIRESTORE_DATABASE_ID || fileConfig.firestoreDatabaseId;

if (!resolvedProjectId) {
  throw new Error(
    "Missing Firebase project ID. Set FIREBASE_PROJECT_ID or provide firebase-applet-config.json."
  );
}

if (!databaseId) {
  throw new Error(
    "Missing Firestore database ID. Set FIRESTORE_DATABASE_ID or provide firebase-applet-config.json."
  );
}

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        projectId: resolvedProjectId
      });

export const adminAuth = getAuth(adminApp);
export const adminDb = getFirestore(adminApp, databaseId);
export const projectId = resolvedProjectId;
export const firestoreDatabaseId = databaseId;
