import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.resolve(__dirname, "..", "firebase-applet-config.json");

const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const databaseId = firebaseConfig.firestoreDatabaseId;

if (!databaseId) {
  throw new Error("Missing firestoreDatabaseId in firebase-applet-config.json");
}

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        projectId: firebaseConfig.projectId
      });

export const adminAuth = getAuth(adminApp);
export const adminDb = getFirestore(adminApp, databaseId);
export const projectId = firebaseConfig.projectId;
export const firestoreDatabaseId = databaseId;
