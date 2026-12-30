import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  runTransaction,
} from "firebase/firestore";
let auth, db;
export function init(config) {
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
}
const online = () => {
  if (!navigator.onLine) throw { code: "auth/network-request-failed" };
};
export const logout = () => signOut(auth);
export const reset = async (email) => {
  online();
  auth.languageCode = document.documentElement.lang;
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (e) {
    if (e.code !== "auth/user-not-found") throw e;
  }
};
export const verify = async () => {
  online();
  auth.languageCode = document.documentElement.lang;
  await sendEmailVerification(auth.currentUser);
};
export async function change(password, next) {
  online();
  let u = auth.currentUser;
  await reauthenticateWithCredential(
    u,
    EmailAuthProvider.credential(u.email, password),
  );
  await updatePassword(u, next);
  await logout();
}
export async function refresh() {
  online();
  let u = auth.currentUser;
  await u.reload();
  if (!u.emailVerified) throw { code: "unverified" };
  await u.getIdToken(true);
  location.replace("#portal");
  location.reload();
}
export const complete = (name, grade) => {
  online();
  const u = auth.currentUser;
  return setDoc(doc(db, "students", u.uid), {
    name: name.trim(),
    grade: +grade,
    email: u.email,
  });
};
export async function login(o, signup) {
  online();
  await setPersistence(
    auth,
    o.remember ? browserLocalPersistence : browserSessionPersistence,
  );
  const email = o.email.trim();
  if (!signup) {
    await signInWithEmailAndPassword(auth, email, o.password);
    return;
  }
  await createUserWithEmailAndPassword(auth, email, o.password);
  const result = await Promise.allSettled([
    complete(o.name, o.grade),
    verify(),
  ]);
  if (result[1].status === "rejected") throw result[1].reason;
  if (result[0].status === "rejected") throw { code: "profile" };
}
export function watch(content, account, error) {
  let stopRole,
    stopRecords,
    seq = 0;
  const pub = onSnapshot(
    doc(db, "public", "site"),
    { includeMetadataChanges: true },
    (s) => {
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
      const raw = s.data() || {};
      content(
        Object.fromEntries(
          ["links", "teachers", "resources"].map((k) => [
            k,
            Array.isArray(raw[k]) ? raw[k] : [],
          ]),
        ),
      );
    },
    () => error("public"),
  );
  const listener = onAuthStateChanged(auth, (u) => {
    stopRole?.();
    stopRecords?.();
    const current = ++seq;
    const fail = () => {
      if (current === seq) account({ problem: true });
    };
    if (!u) return account(null);
    if (!u.emailVerified) return account({ pending: true, email: u.email });
    account({ loading: true });
    stopRole = onSnapshot(
      doc(db, "owners", u.uid),
      { includeMetadataChanges: true },
      (role) => {
        if (current !== seq || role.metadata.fromCache) return;
        stopRecords?.();
        const admin = role.data()?.enabled === true;
        account({ loading: true });
        stopRecords = onSnapshot(
          admin ? collection(db, "students") : doc(db, "students", u.uid),
          { includeMetadataChanges: true },
          (s) => {
            if (
              current !== seq ||
              s.metadata.fromCache ||
              s.metadata.hasPendingWrites
            )
              return;
            const students = admin
              ? Object.fromEntries(
                  s.docs
                    .filter((d) => d.id !== u.uid)
                    .map((d) => [d.id, d.data()]),
                )
              : s.exists()
                ? { [u.uid]: s.data() }
                : {};
            account({ admin, students, email: u.email, uid: u.uid });
          },
          fail,
        );
      },
      fail,
    );
  });
  return () => {
    seq++;
    listener();
    pub();
    stopRole?.();
    stopRecords?.();
  };
}
export async function save(id, data, before) {
  online();
  const ref = id ? doc(db, "students", id) : doc(db, "public", "site");
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const old = snap.data() || {};
    const differs = Object.keys(before).some(
      (k) =>
        JSON.stringify(old[k] ?? (id ? null : [])) !==
        JSON.stringify(before[k]),
    );
    if (differs || (id && !snap.exists())) throw { code: "conflict" };
    tx.set(ref, data);
  });
}
