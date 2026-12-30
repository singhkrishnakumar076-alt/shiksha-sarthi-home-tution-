import React, { useState } from "react";
import { backend } from "./data";
import { Auth, Password, message } from "./auth";
const today = new Date();
function months(start) {
  if (!start) return "—";
  let d = new Date(start + "T00:00:00");
  return Math.max(
    0,
    (today.getFullYear() - d.getFullYear()) * 12 +
      today.getMonth() -
      d.getMonth() -
      (today.getDate() < d.getDate() ? 1 : 0),
  );
}
export default function Portal({ page, t, account, ready, content, cl }) {
  const [msg, S] = useState(""),
    [chosen, B] = useState(""),
    [busy, W] = useState(false);
  const owner = page === "owner";
  const grade = t("Class", "कक्षा"),
    name = t("Full name", "पूरा नाम"),
    enter = t("Log in", "लॉग इन"),
    join = t("Sign up", "साइन अप"),
    save = t("Save", "सेव करें"),
    email = t("Email", "ईमेल");
  const select = (v) => (
    <label>
      {grade}
      <select name="grade" defaultValue={v}>
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i} value={i + 1}>
            {cl(i + 1)}
          </option>
        ))}
      </select>
    </label>
  );
  const field = (id, label, type = "text", value = "", props = {}) => (
    <label key={id}>
      {label}
      <input
        required
        name={id}
        type={type}
        defaultValue={value}
        maxLength={100}
        {...(type === "number"
          ? { min: 0 }
          : type === "url"
            ? { pattern: "https://.*", maxLength: 2000 }
            : {})}
        {...props}
      />
    </label>
  );
  const handle = (fn) => async (e) => {
    e.preventDefault();
    let f = e.currentTarget,
      o = Object.fromEntries(new FormData(f));
    S("");
    W(true);
    try {
      await fn(o, f);
    } catch (err) {
      S(message(err.code, t));
    } finally {
      W(false);
    }
  };
  const notice = <p role="status">{msg}</p>;
  if (
    !account ||
    account.pending ||
    account.problem ||
    account.loading ||
    (!account.admin && !Object.keys(account.students).length)
  )
    return <Auth {...{ t, page, account, ready, field, select }} />;
  if (owner && !account.admin)
    return (
      <div className="card access">
        <h2>{t("Owner access required", "मालिक की अनुमति आवश्यक है")}</h2>
        <a className="link" href="#portal">
          {t("Student dashboard", "छात्र डैशबोर्ड")}
        </a>
        <button className="btn" onClick={() => backend.logout()}>
          {t("Log out", "लॉग आउट")}
        </button>
      </div>
    );
  const { admin, students } = account,
    id = students[chosen] ? chosen : Object.keys(students)[0],
    s = students[id];
  const amount = (v) =>
    v == null ? "—" : "₹" + Number(v).toLocaleString("en-IN");
  const fees = t("Total fees", "कुल फीस"),
    paid = t("Paid", "जमा राशि"),
    score = t("Latest test (%)", "पिछला टेस्ट (%)"),
    comment = t("Teacher feedback", "शिक्षक के सुझाव");
  async function persist(key, data) {
    await backend.save(key, data, key ? s : content);
    S(t("Saved", "सेव हो गया"));
  }
  function editor(key, title, fields) {
    const list = content[key];
    return (
      <div className="card" key={key}>
        <h3>{title}</h3>
        {list.map((v, i) => (
          <div key={i} className="row">
            <span>
              {v.name || v.title} {v.grade && cl(v.grade)}
            </span>
            <button className="link" onClick={handleRemove(i)}>
              {t("Remove", "हटाएँ")}
            </button>
          </div>
        ))}
        <form
          onSubmit={handle(async (o, f) => {
            await persist(null, { ...content, [key]: [...list, o] });
            f.reset();
          })}
        >
          {fields}
          <button disabled={busy} className="btn">
            {t("Add", "जोड़ें")}
          </button>
        </form>
      </div>
    );
    function handleRemove(i) {
      return async () => {
        if (confirm(t("Remove this entry?", "यह जानकारी हटाएँ?")))
          try {
            await persist(null, {
              ...content,
              [key]: list.filter((_, j) => i !== j),
            });
          } catch {
            S(t("Unable to remove", "हटाया नहीं जा सका"));
          }
      };
    }
  }
  return (
    <>
      <div className="bar">
        <h2>{admin ? t("Owner dashboard", "मालिक डैशबोर्ड") : s?.name}</h2>
        <button
          className="btn outline"
          onClick={async () => {
            await backend.logout();
            location.hash = "home";
          }}
        >
          {t("Log out", "लॉग आउट")}
        </button>
      </div>
      <p>{account.email}</p>
      <details>
        <summary>{t("Change password", "पासवर्ड बदलें")}</summary>
        <form
          className="card access"
          onSubmit={handle(async (o) => {
            if (o.next !== o.confirm) return S(message("mismatch", t));
            await backend.change(o.password, o.next);
            location.hash = "login";
          })}
        >
          <Password t={t} label={t("Current password", "वर्तमान पासवर्ड")} />
          <Password
            t={t}
            fresh
            id="next"
            label={t("New password", "नया पासवर्ड")}
          />
          <Password
            t={t}
            fresh
            id="confirm"
            label={t("Confirm password", "पासवर्ड दोहराएँ")}
          />
          <button className="btn" disabled={busy}>
            {save}
          </button>
        </form>
      </details>
      {notice}
      {admin ? (
        <div className="split">
          <div className="card">
            <h3>{t("Student records", "छात्र विवरण")}</h3>
            {s ? (
              <>
                <select
                  aria-label={name}
                  value={id}
                  onChange={(e) => B(e.target.value)}
                >
                  {Object.entries(students).map(([k, r]) => (
                    <option key={k} value={k}>
                      {r.email}
                    </option>
                  ))}
                </select>
                <form
                  key={JSON.stringify([id, s])}
                  onSubmit={handle(async (o) => {
                    if (!o.name.trim()) return S(message("name", t));
                    if (+o.paid > +o.fees)
                      return S(
                        t("Paid exceeds fees", "जमा राशि कुल फीस से अधिक है"),
                      );
                    await persist(id, {
                      ...s,
                      ...o,
                      grade: +o.grade,
                      fees: +o.fees,
                      paid: +o.paid,
                      score: o.score ? +o.score : null,
                    });
                  })}
                >
                  {field("name", name, "text", s.name)}
                  {select(s.grade)}
                  {field(
                    "start",
                    t("Start date", "प्रवेश की तारीख"),
                    "date",
                    s.start,
                    { max: new Date().toLocaleDateString("sv-SE") },
                  )}
                  {field("fees", fees, "number", s.fees)}
                  {field("paid", paid, "number", s.paid)}
                  {field("score", score, "number", s.score ?? "", {
                    max: 100,
                    required: false,
                  })}
                  {field("comment", comment, "text", s.comment, {
                    required: false,
                    maxLength: 600,
                  })}
                  <button className="btn" disabled={busy}>
                    {save}
                  </button>
                </form>
              </>
            ) : (
              <p>{t("No students yet", "कोई छात्र नहीं")}</p>
            )}
          </div>
          <div className="stack">
            {editor(
              "teachers",
              t("Teachers", "शिक्षक"),
              <>
                {field("name", name)}
                {field("subject", t("Subjects", "विषय"))}
                {field(
                  "years",
                  t("Years of experience", "अनुभव (वर्ष)"),
                  "number",
                )}
              </>,
            )}
            {editor(
              "resources",
              t("Study material", "अध्ययन सामग्री"),
              <>
                {select(1)}
                <label>
                  {t("Type", "प्रकार")}
                  <select name="kind">
                    <option value="Notes">{t("Notes", "नोट्स")}</option>
                    <option value="Graphic">{t("Graphic", "चित्र")}</option>
                    <option value="Paper">
                      {t("Past paper", "प्रश्नपत्र")}
                    </option>
                  </select>
                </label>
                {field(
                  "title",
                  t("Subject and chapter or year", "विषय और अध्याय या वर्ष"),
                )}
                {field("url", "PDF / Image URL", "url")}
              </>,
            )}
            {editor(
              "links",
              t("Social media", "सोशल मीडिया"),
              <>
                {field("title", t("Platform", "प्लेटफ़ॉर्म"))}
                {field("url", "URL", "url")}
              </>,
            )}
          </div>
        </div>
      ) : (
        s && (
          <>
            <p>
              {s.email} · {cl(s.grade)} · {months(s.start)}{" "}
              {t("months enrolled", "महीने से अध्ययनरत")}
            </p>
            <div className="split">
              <div className="card">
                <h3>
                  {score} · {s.score ?? "—"}
                </h3>
                {s.score != null && <progress max="100" value={s.score} />}
                <p>
                  {comment} · {s.comment || "—"}
                </p>
                <a className="link" href={"#notes/" + s.grade}>
                  {t("My notes", "मेरे नोट्स")}
                </a>
              </div>
              <div className="card">
                <h3>
                  {t("Balance due", "बकाया")} ·{" "}
                  {amount(s.fees == null ? null : s.fees - s.paid)}
                </h3>
                <progress max={s.fees || 1} value={s.paid || 0} />
                <p>
                  {paid} {amount(s.paid)} · {fees} {amount(s.fees)}
                </p>
                <a className="link" href="#contact">
                  {t("Contact us", "संपर्क करें")}
                </a>
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
