import React, { useState, useEffect } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { backend } from "./data";
export function message(code, t) {
  const text = {
    "auth/email-already-in-use": t(
      "Email already registered. Log in or reset your password.",
      "ईमेल पहले से पंजीकृत है। लॉग इन करें या पासवर्ड बदलें।",
    ),
    "auth/invalid-email": t("Enter a valid email.", "सही ईमेल भरें।"),
    "auth/weak-password": t(
      "Choose a stronger password.",
      "मज़बूत पासवर्ड चुनें।",
    ),
    "auth/password-does-not-meet-requirements": t(
      "Choose a longer password with uppercase, lowercase, a number and a symbol.",
      "बड़े और छोटे अक्षर, अंक और चिह्न वाला लंबा पासवर्ड चुनें।",
    ),
    "auth/too-many-requests": t(
      "Too many attempts. Wait and try again later.",
      "कई प्रयास हो चुके हैं। थोड़ी देर बाद कोशिश करें।",
    ),
    "auth/network-request-failed": t(
      "Check your internet connection and try again.",
      "इंटरनेट जाँचकर दोबारा प्रयास करें।",
    ),
    "auth/user-disabled": t(
      "Account disabled. Please contact us.",
      "खाता बंद है। हमसे संपर्क करें।",
    ),
    "auth/operation-not-allowed": t(
      "Email login is unavailable. Contact us.",
      "ईमेल लॉग इन उपलब्ध नहीं है। संपर्क करें।",
    ),
    "auth/web-storage-unsupported": t(
      "Allow browser storage to sign in.",
      "लॉग इन के लिए ब्राउज़र स्टोरेज की अनुमति दें।",
    ),
    "auth/user-token-expired": t(
      "Session expired. Log in again.",
      "सत्र समाप्त हुआ। फिर लॉग इन करें।",
    ),
    mismatch: t("Passwords do not match.", "दोनों पासवर्ड एक जैसे नहीं हैं।"),
    name: t("Enter your full name.", "पूरा नाम भरें।"),
    unverified: t(
      "Email is not verified yet. Open the latest link in your inbox.",
      "ईमेल सत्यापित नहीं हुआ। ईमेल में नया लिंक खोलें।",
    ),
    conflict: t(
      "The record changed. Reload before editing again.",
      "रिकॉर्ड बदल गया है। पेज फिर खोलें।",
    ),
    profile: t(
      "Account created. Complete your profile after verification.",
      "खाता बन गया है। सत्यापन के बाद प्रोफ़ाइल पूरी करें।",
    ),
    "permission-denied": t(
      "Access denied. Check your account or contact us.",
      "अनुमति नहीं मिली। हमसे संपर्क करें।",
    ),
  };
  if (
    [
      "auth/invalid-credential",
      "auth/user-not-found",
      "auth/wrong-password",
      "auth/invalid-login-credentials",
    ].includes(code)
  )
    return t("Incorrect email or password.", "ईमेल या पासवर्ड गलत है।");
  return (
    text[code] ||
    t(
      "Could not finish. Check your connection or contact us.",
      "काम पूरा नहीं हुआ। इंटरनेट जाँचें या हमसे संपर्क करें।",
    )
  );
}
export function Password({ t, label, id = "password", fresh = false }) {
  const [show, set] = useState(false);
  return (
    <label>
      {label}
      <span className="secret">
        <input
          required
          type={show ? "text" : "password"}
          minLength={fresh ? 8 : 1}
          maxLength={4096}
          name={id}
          autoComplete={fresh ? "new-password" : "current-password"}
        />
        <button
          type="button"
          aria-label={
            show
              ? t("Hide password", "पासवर्ड छिपाएँ")
              : t("Show password", "पासवर्ड दिखाएँ")
          }
          onClick={() => set(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </label>
  );
}
export function Auth({ page, t, account, ready, select, field }) {
  const [busy, W] = useState(false),
    [msg, S] = useState(""),
    [cool, K] = useState(0),
    [slow, L] = useState(false);
  useEffect(() => {
    let timer = setTimeout(() => L(true), 12000);
    return () => clearTimeout(timer);
  }, [account?.loading]);
  useEffect(() => {
    if (cool) {
      const id = setTimeout(() => K(cool - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [cool]);
  const signup = page === "signup",
    owner = page === "owner",
    reset = page === "reset";
  const login = t("Log in", "लॉग इन"),
    join = t("Sign up", "साइन अप"),
    forgot = t("Forgot password?", "पासवर्ड भूल गए?"),
    admin = t("Owner login", "मालिक लॉग इन");
  const title = owner
    ? admin
    : reset
      ? t("Reset password", "पासवर्ड बदलें")
      : signup
        ? t("Create student account", "छात्र खाता बनाएँ")
        : t("Student login", "छात्र लॉग इन");
  const exit = async () => {
    await backend.logout();
    location.hash = "login";
  };
  const act = (fn) => async (e) => {
    e.preventDefault();
    if (busy) return;
    W(true);
    S("");
    try {
      await fn(e.currentTarget);
    } catch (err) {
      S(message(err.code, t));
    } finally {
      W(false);
    }
  };
  const notice = (
    <p role="status">
      {busy ? t("Please wait…", "कृपया प्रतीक्षा करें…") : msg}
    </p>
  );
  const retry = (
    <button className="btn" onClick={() => location.reload()}>
      {t("Retry", "फिर कोशिश करें")}
    </button>
  );
  const logout = (
    <button className="link" onClick={act(exit)}>
      {t("Log out", "लॉग आउट")}
    </button>
  );
  if (account?.loading || account?.problem)
    return (
      <div className="card access">
        <h3>
          {account.problem || slow
            ? t("Could not load your records", "रिकॉर्ड नहीं मिले")
            : t("Loading your account…", "खाता खुल रहा है…")}
        </h3>
        {(account.problem || slow) && (
          <div className="row">
            {retry}
            {logout}
          </div>
        )}
      </div>
    );
  if (account?.pending)
    return (
      <div className="card access">
        <h2>{t("Verify your email", "ईमेल सत्यापित करें")}</h2>
        <p>{account.email}</p>
        <p>
          {t(
            "Open the verification link in your inbox or spam folder, then return here. If you need a new link, request one below.",
            "ईमेल या स्पैम फ़ोल्डर में सत्यापन लिंक खोलें, फिर यहाँ लौटें। ज़रूरत हो तो नया लिंक माँगें।",
          )}
        </p>
        {notice}
        <button
          className="btn"
          disabled={busy}
          onClick={act(() => backend.refresh())}
        >
          {t("I verified my email", "मैंने सत्यापन कर लिया")}
        </button>
        <div className="row">
          <button
            className="link"
            disabled={busy || cool > 0}
            onClick={act(async () => {
              await backend.verify();
              K(60);
              S(t("Verification email sent.", "ईमेल भेजा गया।"));
            })}
          >
            {t("Resend link", "लिंक फिर भेजें")} {cool || ""}
          </button>
          {logout}
        </div>
      </div>
    );
  if (account)
    return (
      <form
        className="card access"
        onSubmit={act(async (f) => {
          const o = Object.fromEntries(new FormData(f));
          if (!o.name.trim()) throw { code: "name" };
          await backend.complete(o.name, o.grade);
        })}
      >
        <h2>{t("Complete your profile", "प्रोफ़ाइल पूरी करें")}</h2>
        {field("name", t("Full name", "पूरा नाम"))}
        {select(1)}
        {notice}
        <button className="btn" disabled={busy}>
          {t("Save", "सेव करें")}
        </button>
        {logout}
      </form>
    );
  const available = ready === "ready";
  return (
    <div className="card access">
      <LockKeyhole />
      <h2>{title}</h2>
      {!available && (
        <div className="warn">
          {ready === "loading" ? (
            t("Connecting…", "कनेक्ट हो रहा है…")
          ) : (
            <>
              {" "}
              {t(
                  "Online accounts are temporarily unavailable. Please contact us for enrolment.",
                  "ऑनलाइन खाते फ़िलहाल उपलब्ध नहीं हैं। प्रवेश के लिए संपर्क करें।",
              )}{" "}
              <a href="#contact" className="link">
                {t("Contact", "संपर्क")}
              </a>{" "}
              <button onClick={() => location.reload()} className="link">
                {t("Retry", "फिर कोशिश करें")}
              </button>
            </>
          )}
        </div>
      )}
      <form
        onSubmit={act(async (f) => {
          if (!available) return;
          const o = Object.fromEntries(new FormData(f));
          if (reset) {
            await backend.reset(o.email.trim());
            S(
              t(
                "If this account exists, check your inbox and spam for a reset link.",
                "खाता दर्ज है तो ईमेल और स्पैम में लिंक देखें।",
              ),
            );
            K(60);
            return;
          }
          if (signup && !o.name.trim()) throw { code: "name" };
          if (signup && o.password !== o.confirm) throw { code: "mismatch" };
          await backend.login(o, signup);
          if (!owner) location.hash = "portal";
        })}
      >
        <fieldset disabled={!available || busy}>
          {signup && (
            <>
              {field("name", t("Full name", "पूरा नाम"), "text", "", {
                autoComplete: "name",
              })}
              {select(1)}
            </>
          )}
          {field("email", t("Email address", "ईमेल पता"), "email", "", {
            autoComplete: "username",
            maxLength: 254,
          })}
          {!reset && (
            <>
              <Password t={t} label={t("Password", "पासवर्ड")} fresh={signup} />
              {signup && (
                <>
                  <small>
                    {t("At least 8 characters", "कम से कम 8 अक्षर")}
                  </small>
                  <Password
                    t={t}
                    id="confirm"
                    label={t("Confirm password", "पासवर्ड दोहराएँ")}
                    fresh
                  />
                </>
              )}
              <label className="check">
                <input type="checkbox" name="remember" />
                {t(
                  "Keep me signed in on this device",
                  "इस डिवाइस पर लॉग इन रखें",
                )}
              </label>
            </>
          )}
          <button className="btn" disabled={cool > 0}>
            {signup ? join : reset ? t("Send reset link", "लिंक भेजें") : login}{" "}
            {cool || ""}
          </button>
        </fieldset>
        {notice}
      </form>
      <div className="row">
        <a href={signup || owner || reset ? "#login" : "#signup"}>
          {signup || owner || reset ? login : join}
        </a>
        {!reset && <a href="#reset">{forgot}</a>}
        {!owner && <a href="#owner">{admin}</a>}
      </div>
    </div>
  );
}
