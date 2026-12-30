import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  MapPin,
  Phone,
  BookOpen,
  GraduationCap,
  House,
  ChartNoAxesCombined,
  Menu,
  X,
  Moon,
  Sun,
  Languages,
  MessageCircle,
  Download,
  UserRound,
  ClipboardCheck,
  Clock,
  NotebookPen,
  School,
  Calculator,
} from "lucide-react";
import "@fontsource-variable/nunito-sans";
import "@fontsource-variable/baloo-2";
import "./style.css";
import { lessons, pdf } from "./lessons";
import { connect, backend, initial } from "./data";
import Portal from "./portal";
const wa = "https://wa.me/916392504376?text=",
  tel = "tel:+916392504376";
const grades = lessons.map((_, i) => i + 1);
const safe = (url) => /^https:\/\//i.test(url);
function App() {
  const [hi, H] = state(localStorage.lang === "hi"),
    [dark, D] = state(localStorage.theme === "dark"),
    [route, R] = state(location.hash),
    [menu, M] = state(false),
    [account, A] = state(null),
    [content, C] = state(initial),
    [ready, setReady] = state("loading");
  const t = (a, b) => (hi ? b : a),
    [page = "home", id] = route.slice(1).split("/"),
    n = grades.includes(+id) ? +id : 1;
  const nav = {
    home: t("Home", "होम"),
    services: t("Services", "सेवाएँ"),
    notes: t("Free Notes", "फ्री नोट्स"),
    faculty: t("Faculty", "शिक्षक"),
    contact: t("Contact", "संपर्क"),
  };
  useEffect(() => {
    let stop;
    const change = () => {
      R(location.hash);
      M(false);
      window.scrollTo(0, 0);
    };
    window.onhashchange = change;
    connect()
      .then((ok) => {
        if (!ok) {
          setReady("missing");
          return;
        }
        stop = backend.watch(
          (data) => {
            C(data);
            setReady("ready");
          },
          A,
          () => setReady("error"),
        );
      })
      .catch(() => setReady("error"));
    return () => {
      stop?.();
      window.onhashchange = null;
    };
  }, []);
  useEffect(() => {
    localStorage.lang = document.documentElement.lang = hi ? "hi" : "en";
    localStorage.theme = document.documentElement.dataset.theme = dark
      ? "dark"
      : "light";
  }, [hi, dark]);
  const cl = (i) => t("Class ", "कक्षा ") + i;
  const brand = (
    <a className="brand" href="#home">
      <span className="logo" />
      <strong>
        {t("Shiksha Sarthi", "शिक्षा सार्थी")}
        <small>{t("Home Tuition", "होम ट्यूशन")}</small>
      </strong>
    </a>
  );
  const signup = t("Sign up", "साइन अप"),
    login = t("Log in", "लॉग इन"),
    contact = t("Enquire now", "संपर्क करें");
  const actions = (
    <div className="row actions">
      <a className="btn red" href="#contact">
        <Phone size={19} />
        {contact}
      </a>
      <a className="btn outline" href="#notes">
        <BookOpen size={21} />
        {nav.notes}
      </a>
    </div>
  );
  const features = [
    [
      House,
      t("Home tuition", "घर पर ट्यूशन"),
      t("At your doorstep", "आपके घर पर"),
    ],
    [
      GraduationCap,
      t("Classes 1–12", "कक्षा 1–12"),
      t("All subjects", "सभी विषय"),
    ],
    [
      School,
      t("Board support", "बोर्ड की तैयारी"),
      t("CBSE, ICSE & UP Board", "CBSE, ICSE और UP बोर्ड"),
    ],
    [
      ChartNoAxesCombined,
      t("Progress tracking", "प्रगति की जानकारी"),
      t("Regular tests & feedback", "नियमित टेस्ट और सुझाव"),
    ],
  ];
  const grid = (
    <div className="grades">
      {grades.map((i) => (
        <a className="card" key={i} href={"#services/" + i}>
          {cl(i)}
        </a>
      ))}
    </div>
  );
  const picker = (
    <div className="picker">
      {grades.map((i) => (
        <a
          key={i}
          className={i === n ? "btn" : "btn soft"}
          href={"#" + page + "/" + i}
        >
          {cl(i)}
        </a>
      ))}
    </div>
  );
  const boards = t("CBSE, ICSE and UP Board", "CBSE, ICSE और UP बोर्ड");
  const resources = content.resources.filter(
    (r) => +r.grade === n && safe(r.url),
  );
  const papers = (
    <section className="card">
      <ClipboardCheck />
      <h3>{t("Previous year question bank", "पिछले वर्षों के प्रश्नपत्र")}</h3>
      {resources.some((r) => r.kind === "Paper") ? (
        resources
          .filter((r) => r.kind === "Paper")
          .map((r, i) => (
            <p key={i}>
              <a className="link" href={r.url}>
                {r.title}
              </a>
            </p>
          ))
      ) : (
        <>
          <p>
            {t(
              "No past papers published yet for this class. Tell us your board and subject to request a paper.",
              "इस कक्षा के प्रश्नपत्र अभी अपलोड नहीं हुए हैं। अपना बोर्ड और विषय बताकर पेपर माँगें।",
            )}
          </p>
          <a
            className="link"
            href={
              wa +
              encodeURIComponent(
                "Please share " +
                  cl(n) +
                  " previous year papers. My board and subject are ",
              )
            }
          >
            {t("Request on WhatsApp", "WhatsApp पर माँगें")}
          </a>
        </>
      )}
    </section>
  );
  const intro = t(
    "Shiksha Sarthi Home Tuition connects families in Naini, Prayagraj with local tutors for one-to-one lessons at home. We cover all subjects from Class 1 to 12, following your child’s school syllabus.",
    "शिक्षा सार्थी होम ट्यूशन नैनी, प्रयागराज में बच्चों के लिए घर पर व्यक्तिगत पढ़ाई की सुविधा देता है। कक्षा 1 से 12 तक सभी विषय स्कूल के पाठ्यक्रम के अनुसार पढ़ाए जाते हैं।",
  );
  const call = (
    <a className="btn red" href={tel}>
      <Phone size={18} />
      63925 04376
    </a>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          {brand}
          <nav className={menu ? "open" : ""}>
            {Object.entries(nav).map(([k, v]) => (
              <a
                key={k}
                onClick={() => M(false)}
                className={(page || "home") === k ? "active" : ""}
                href={"#" + k}
              >
                {v}
              </a>
            ))}
            {!account && (
              <a className="mobile" href="#signup">
                {signup}
              </a>
            )}
          </nav>
          <div className="row tools">
            <button onClick={() => H(!hi)} aria-label="English / हिन्दी">
              <Languages size={19} />
              {hi ? "EN" : "हिन्दी"}
            </button>
            <button
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={() => D(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            {account ? (
              <a className="btn" href="#portal">
                {t("Dashboard", "डैशबोर्ड")}
              </a>
            ) : (
              <>
                <a className="login" href="#login">
                  {login}
                </a>
                <a className="btn signup" href="#signup">
                  {signup}
                </a>
              </>
            )}
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => M(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main key={page}>
        {!page || page === "home" ? (
          <>
            <div className="wrap hero">
              <div>
                <span className="tag">
                  <MapPin size={17} />
                  {t("Naini, Prayagraj", "नैनी, प्रयागराज")}
                </span>
                <h1>
                  {hi ? (
                    <>
                      आपके बच्चे की <em>सफलता</em>
                      <br />
                      हमारा लक्ष्य है।
                    </>
                  ) : (
                    <>
                      Your child’s <em>success</em>
                      <br />
                      is our mission.
                    </>
                  )}
                </h1>
                <p>
                  {t(
                    "Personalised home tuition for Classes 1–12 in Naini, Prayagraj. Learn at your own pace with experienced local teachers.",
                    "नैनी, प्रयागराज में कक्षा 1 से 12 तक व्यक्तिगत होम ट्यूशन। अनुभवी स्थानीय शिक्षकों के साथ अपनी गति से सीखें।",
                  )}
                </p>
                {actions}
              </div>
              <video
                className="introVideo"
                aria-label={t(
                  "Shiksha Sarthi Home Tuition introduction",
                  "शिक्षा सार्थी होम ट्यूशन का परिचय",
                )}
                src="/shiksha-sarthi.mp4"
                poster="/tuition-cover.jpg"
                width="1280"
                height="720"
                autoPlay
                muted
                playsInline
                controls
              >
                <a href="/shiksha-sarthi.mp4">
                  {t("Watch video", "वीडियो देखें")}
                </a>
              </video>
            </div>
            <div className="band">
              <div className="wrap features">
                {features.map(([Icon, a, b]) => (
                  <div key={a}>
                    <Icon />
                    <div>
                      <strong>{a}</strong>
                      <small>{b}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <section className="wrap center">
              <span className="label">{t("OUR SERVICES", "हमारी सेवाएँ")}</span>
              <h2>{t("Explore by class", "अपनी कक्षा चुनें")}</h2>
              {grid}
            </section>
            <section className="soft">
              <div className="wrap split">
                <div>
                  <h2>
                    {t("About Shiksha Sarthi", "शिक्षा सार्थी के बारे में")}
                  </h2>
                  <img
                    className="aboutTutor"
                    src="/tutor.png"
                    loading="lazy"
                    alt={t(
                      "A teacher guiding a student at home",
                      "घर पर छात्रा को पढ़ाती शिक्षिका",
                    )}
                  />
                  <p>{intro}</p>
                  <p>
                    {t(
                      "Choose a male or female teacher and discuss timings and fees directly with us. Lessons can focus on difficult concepts, daily homework, board exams or competitive exam practice.",
                      "अपनी पसंद के शिक्षक या शिक्षिका, समय और फीस के लिए हमसे बात करें। कठिन अवधारणाओं, होमवर्क, बोर्ड या प्रतियोगी परीक्षाओं पर विशेष ध्यान दिया जाता है।",
                    )}
                  </p>
                  {call}
                </div>
                <div>
                  {[
                    [
                      Clock,
                      t("Flexible timings", "सुविधानुसार समय"),
                      t(
                        "Plan lessons around school and family routines.",
                        "स्कूल और घर की दिनचर्या के हिसाब से समय तय करें।",
                      ),
                    ],
                    [
                      NotebookPen,
                      t("Personalised practice", "व्यक्तिगत अभ्यास"),
                      t(
                        "Work through examples and revisit mistakes with your tutor.",
                        "शिक्षक के साथ उदाहरण हल करें और गलतियाँ सुधारें।",
                      ),
                    ],
                    [
                      ClipboardCheck,
                      t("Regular feedback", "नियमित प्रतिक्रिया"),
                      t(
                        "Use test results to decide what to revise next.",
                        "टेस्ट के परिणाम से तय करें कि क्या दोहराना है।",
                      ),
                    ],
                  ].map(([I, a, b]) => (
                    <article key={a}>
                      <I />
                      <div>
                        <h3>{a}</h3>
                        <p>{b}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="wrap inner">
            {page === "services" || page === "notes" ? (
              <>
                <h2>
                  {page === "services"
                    ? t("Home tuition by class", "कक्षा के अनुसार होम ट्यूशन")
                    : t("Free study notes", "मुफ़्त अध्ययन सामग्री")}
                </h2>
                {picker}
                <div className="split">
                  <section className="card">
                    {page === "services" ? (
                      <>
                        <GraduationCap />
                        <h3>
                          {cl(n)} · {boards}
                        </h3>
                        <p>
                          {n <= 5
                            ? t(
                                "Reading, writing, English, Hindi, maths and environmental studies.",
                                "पठन, लेखन, अंग्रेज़ी, हिंदी, गणित और पर्यावरण अध्ययन।",
                              )
                            : n <= 10
                              ? t(
                                  "Mathematics, science, social science, English and Hindi.",
                                  "गणित, विज्ञान, सामाजिक विज्ञान, अंग्रेज़ी और हिंदी।",
                                )
                              : t(
                                  "Science, commerce and humanities subjects. Contact us for your combination.",
                                  "विज्ञान, वाणिज्य और कला के विषय। अपने विषयों के लिए संपर्क करें।",
                                )}
                        </p>
                        <p>
                          {hi
                            ? [
                                "गिनती और ध्वनियाँ",
                                "स्थानीय मान और वाक्य",
                                "गुणा और पठन",
                                "भिन्न और अनुच्छेद लेखन",
                                "दशमलव और अपठित गद्यांश",
                                "पूर्णांक और विज्ञान",
                                "समीकरण और तर्क",
                                "बीजगणित और वैज्ञानिक चित्र",
                                "ज्यामिति और उत्तर लेखन",
                                "बोर्ड परीक्षा का अभ्यास",
                                "विषय की नींव और प्रश्न अभ्यास",
                                "बोर्ड और प्रतियोगी परीक्षा की तैयारी",
                              ][n - 1]
                            : [
                                "Counting and phonics",
                                "Place value and sentences",
                                "Multiplication and reading",
                                "Fractions and paragraph writing",
                                "Decimals and comprehension",
                                "Integers and basic science",
                                "Equations and reasoning",
                                "Algebra and scientific diagrams",
                                "Geometry and exam writing",
                                "Board revision and timed papers",
                                "Stream fundamentals and problem solving",
                                "Board papers and competitive exam practice",
                              ][n - 1]}
                        </p>
                        <div className="row">
                          <a className="btn red" href={"#contact/" + n}>
                            {contact}
                          </a>
                          <a className="btn outline" href={"#notes/" + n}>
                            {nav.notes}
                          </a>
                        </div>
                      </>
                    ) : (
                      <>
                        <Calculator />
                        <h3>
                          {cl(n)} · {t("Mathematics", "गणित")}
                        </h3>
                        <h3>{lessons[n - 1][0]}</h3>
                        <p>{lessons[n - 1][1]}</p>
                        <div className="example">{lessons[n - 1][2]}</div>
                        <button className="btn" onClick={() => pdf(n)}>
                          <Download size={19} />
                          {t("Download PDF", "PDF डाउनलोड करें")} · English
                        </button>
                        {resources
                          .filter((r) => r.kind !== "Paper")
                          .map((r, i) => (
                            <p key={i}>
                              <a className="link" href={r.url}>
                                {r.kind} · {r.title}
                              </a>
                            </p>
                          ))}
                      </>
                    )}
                  </section>
                  {papers}
                </div>
              </>
            ) : page === "faculty" ? (
              <>
                <h2>{t("Our teachers", "हमारे शिक्षक")}</h2>
                <p>{intro}</p>
                <div className="split">
                  {content.teachers.map((v, i) => (
                    <div className="card" key={i}>
                      <UserRound />
                      <h3>{v.name}</h3>
                      {v.subject} · {v.years}{" "}
                      {t("years of experience", "वर्ष का अनुभव")}
                    </div>
                  ))}
                </div>
                {!content.teachers.length && (
                  <p>
                    {t(
                      "Teacher profiles are coming soon. Ask about available male or female teachers, their subjects and experience.",
                      "शिक्षकों की प्रोफ़ाइल जल्द उपलब्ध होगी। उपलब्ध शिक्षक या शिक्षिका, उनके विषय और अनुभव जानने के लिए संपर्क करें।",
                    )}
                  </p>
                )}
                {actions}
              </>
            ) : page === "contact" ? (
              <>
                <h2>{t("Get in touch", "हमसे जुड़ें")}</h2>
                <div className="split">
                  <div>
                    <h3>Shiksha Sarthi Home Tuition</h3>
                    <p>
                      {t(
                        "Naini, Prayagraj, Uttar Pradesh",
                        "नैनी, प्रयागराज, उत्तर प्रदेश",
                      )}
                    </p>
                    <p>
                      {t(
                        "Call to discuss subjects, tutor availability, timings and fees.",
                        "विषय, शिक्षक की उपलब्धता, समय और फीस के लिए कॉल करें।",
                      )}
                    </p>
                    {call}
                  </div>
                  <form
                    className="card"
                    onSubmit={(e) => {
                      e.preventDefault();
                      let f = new FormData(e.target);
                      location.href =
                        wa +
                        encodeURIComponent(
                          t(
                            "Hello, I need home tuition for ",
                            "नमस्ते, होम ट्यूशन चाहिए। ",
                          ) +
                            cl(f.get("grade")) +
                            " · " +
                            f.get("board") +
                            " · " +
                            f.get("subject"),
                        );
                    }}
                  >
                    <h3>{t("WhatsApp enquiry", "WhatsApp पर पूछें")}</h3>
                    <label>
                      {t("Class", "कक्षा")}
                      <select name="grade" defaultValue={n}>
                        {grades.map((i) => (
                          <option key={i} value={i}>
                            {cl(i)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t("Board", "बोर्ड")}
                      <select name="board">
                        <option>CBSE</option>
                        <option>ICSE</option>
                        <option>UP Board</option>
                        <option>{t("Other", "अन्य")}</option>
                      </select>
                    </label>
                    <label>
                      {t("Subjects or questions", "विषय या सवाल")}
                      <input name="subject" required />
                    </label>
                    <button className="btn">
                      <MessageCircle />{" "}
                      {t("Continue to WhatsApp", "WhatsApp खोलें")}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <Portal
                key={account?.uid || page}
                {...{ page, t, account, ready, content, cl }}
              />
            )}
          </section>
        )}
      </main>
      <footer>
        <div className="wrap bar">
          {brand}
          <a href={tel}>+91 63925 04376</a>
          <div className="row">
            <a href={wa + "Hello"}>WhatsApp</a>
            {content.links
              .filter((r) => safe(r.url))
              .map((r, i) => (
                <a href={r.url} key={i}>
                  {r.title}
                </a>
              ))}
            <a
              href={
                "https://www.facebook.com/sharer/sharer.php?u=" +
                encodeURIComponent(location.origin)
              }
            >
              {t("Share on Facebook", "Facebook पर शेयर करें")}
            </a>
          </div>
          <a href="#owner">{t("Owner login", "मालिक लॉग इन")}</a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
