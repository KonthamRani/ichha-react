import type { IchhaSiteData } from "@/content/ichha";

/**
 * Firebase Web App configuration.
 * Environment variables (VITE_FIREBASE_*) override these defaults if set in `.env` or Vercel.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBj47Kt4AEBJYV804GOmMjrlSDTcrdNGgc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ichha-b42eb.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ichha-b42eb",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ichha-b42eb.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "499699294285",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:499699294285:web:62436357a900a35a26fc04",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-VECMT9DNZX",
};

/**
 * Firestore collection & document path used to store all ICHHA text and image URLs.
 * If the collection is empty, the app will automatically seed it with all default content.
 */
export const FIREBASE_COLLECTION = import.meta.env.VITE_FIREBASE_COLLECTION || "ichha_content";
export const FIREBASE_DOC_ID = import.meta.env.VITE_FIREBASE_DOC_ID || "site_data";

/**
 * Admin PIN used to unlock edit mode after clicking "ICHHA" 5 times.
 * Set VITE_ADMIN_PIN in `.env` / Vercel to override the default ("1234").
 */
export const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || "1234";

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      !firebaseConfig.apiKey.startsWith("YOUR_") &&
      firebaseConfig.projectId &&
      !firebaseConfig.projectId.startsWith("YOUR_") &&
      firebaseConfig.appId &&
      !firebaseConfig.appId.startsWith("YOUR_"),
  );
}

let analyticsInitialized = false;

/**
 * Dynamically initializes Firebase (Firestore + Analytics) only on the client
 * so SSR never touches browser-only SDKs.
 */
async function getFirestoreContext() {
  if (typeof window === "undefined" || !isFirebaseConfigured()) {
    return null;
  }

  const [{ initializeApp, getApps, getApp }, firestore] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore"),
  ]);

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  if (!analyticsInitialized && firebaseConfig.measurementId) {
    analyticsInitialized = true;
    void import("firebase/analytics")
      .then(async ({ isSupported, getAnalytics }) => {
        if (await isSupported()) {
          getAnalytics(app);
        }
      })
      .catch(() => {
        // Ignore analytics init errors in unsupported environments (e.g. adblockers, jsdom)
      });
  }

  const db = firestore.getFirestore(app);
  return { db, ...firestore };
}

/**
 * Recursively removes `undefined` values because Firestore rejects `undefined` fields.
 */
function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Deep-merges fetched Firestore data with default data so missing keys/arrays always fall back cleanly.
 */
export function mergeWithDefaults<T>(defaults: T, incoming: unknown): T {
  if (incoming === null || incoming === undefined) {
    return defaults;
  }
  if (Array.isArray(defaults)) {
    if (!Array.isArray(incoming)) return defaults;
    return incoming.map((item, idx) =>
      idx < defaults.length ? mergeWithDefaults(defaults[idx], item) : item,
    ) as unknown as T;
  }
  if (typeof defaults === "object" && defaults !== null) {
    if (typeof incoming !== "object" || Array.isArray(incoming)) return defaults;
    const result: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
    const incObj = incoming as Record<string, unknown>;
    for (const key of Object.keys(incObj)) {
      if (key in result) {
        result[key] = mergeWithDefaults(result[key], incObj[key]);
      } else {
        result[key] = incObj[key];
      }
    }
    return result as T;
  }
  return incoming as T;
}

export type FirebaseSyncResult = {
  status: "unconfigured" | "loaded" | "seeded" | "error";
  data: IchhaSiteData | null;
  docId: string;
  error?: string;
};

/**
 * Loads site content from Firestore.
 * - Looks up `FIREBASE_COLLECTION / FIREBASE_DOC_ID`.
 * - If not found, checks if the collection has any document and loads the first one.
 * - If the collection is completely empty (no path/doc exists yet), automatically creates
 *   the document with all default text and image URLs.
 */
export async function loadOrSeedFirebaseContent(
  defaults: IchhaSiteData,
): Promise<FirebaseSyncResult> {
  try {
    const ctx = await getFirestoreContext();
    if (!ctx) {
      return { status: "unconfigured", data: null, docId: FIREBASE_DOC_ID };
    }

    const { db, doc, getDoc, getDocs, collection, setDoc } = ctx;
    const primaryRef = doc(db, FIREBASE_COLLECTION, FIREBASE_DOC_ID);
    const primarySnap = await getDoc(primaryRef);

    if (primarySnap.exists()) {
      const merged = mergeWithDefaults(defaults, primarySnap.data());
      return { status: "loaded", data: merged, docId: FIREBASE_DOC_ID };
    }

    // Collection might use an arbitrary doc ID or be completely empty
    const colSnap = await getDocs(collection(db, FIREBASE_COLLECTION));
    if (!colSnap.empty) {
      const firstDoc = colSnap.docs[0]!;
      const merged = mergeWithDefaults(defaults, firstDoc.data());
      return { status: "loaded", data: merged, docId: firstDoc.id };
    }

    // Empty collection: seed all default content + image URLs
    const payload = sanitizeForFirestore({
      ...defaults,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(primaryRef, payload, { merge: true });
    return { status: "seeded", data: defaults, docId: FIREBASE_DOC_ID };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: "error", data: null, docId: FIREBASE_DOC_ID, error: message };
  }
}

/**
 * Saves the full site content (text + image URLs) to Firestore.
 * Creates the collection/document automatically if it does not exist yet.
 */
export async function saveFirebaseContent(
  data: IchhaSiteData,
  docId = FIREBASE_DOC_ID,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const ctx = await getFirestoreContext();
    if (!ctx) {
      return { ok: false, error: "Firebase is not configured yet (using placeholder config)." };
    }

    const { db, doc, setDoc } = ctx;
    const targetRef = doc(db, FIREBASE_COLLECTION, docId || FIREBASE_DOC_ID);
    const payload = sanitizeForFirestore({
      ...data,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(targetRef, payload, { merge: true });
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
}
