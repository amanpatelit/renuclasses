{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const primary = ["English", "Hindi", "Maths"];
  const junior = [...primary, "Environmental Studies"];
  const middle = ["Maths", "Science", "Social Science", "English", "Hindi", "Sanskrit"];
  const secondary = ["Maths", "Science", "Social Science", "English", "Hindi"];
  const streams = {
    Science: ["Physics", "Chemistry", "Maths", "Biology", "English"],
    Commerce: ["Accountancy", "Business Studies", "Economics", "Maths", "English"],
    Arts: ["History", "Political Science", "Geography", "Economics", "English"],
  };
  const classes = {
    1: [primary, "First words, first sums", "Letters and sounds, reading short words aloud, counting, and simple adding and taking away."],
    2: [primary, "Reading whole sentences", "Reading with confidence, neat handwriting, place value, and adding and subtracting bigger numbers."],
    3: [junior, "Times tables that stick", "Multiplication and division, short paragraphs, and a first look at plants, animals, food and family."],
    4: [junior, "From sums to word problems", "Fractions, measurement, multi-step word problems, grammar basics and writing in their own words."],
    5: [junior, "Ready for middle school", "Decimals, area, factors and multiples, longer comprehension, and the study habits Class 6 expects."],
    6: [middle, "Science becomes its own subject", "Integers, ratio, early algebra, separate science and social science lessons, and written answers."],
    7: [middle, "Algebra begins in earnest", "Simple equations, rational numbers, lines and angles, heat, acids and bases, and map work."],
    8: [middle, "Foundations for Class 9", "Linear equations, squares and cubes, force and pressure, cells, and structured long answers."],
    9: [secondary, "The step up to board level", "Polynomials, coordinate geometry, motion, atoms and molecules, and answering in exam format."],
    10: [secondary, "The first board exam", "Quadratic equations, trigonometry, electricity, chemical reactions, then revision and full-length practice papers."],
    11: [streams, "A new stream, from the basics", {
      Science: "Sets and functions, mechanics, chemical bonding and cell biology, starting from Class 10 level.",
      Commerce: "Journal entries and ledgers, forms of business, statistics and introductory microeconomics.",
      Arts: "World history, political theory, physical geography, and writing longer, argued answers." }],
    12: [streams, "The board exam year", {
      Science: "Calculus, electromagnetism, organic chemistry and genetics, then revision and practice papers.",
      Commerce: "Partnership and company accounts, principles of management, macroeconomics, then practice papers.",
      Arts: "Indian history, contemporary politics, human geography, then practice in board-style long answers." }],
  };

  let cls = 7, mode = "offline", stream = "Science";

  $("grid").innerHTML = Object.keys(classes).map(n =>
    `<button type="button" id="class-${n}" data-n="${n}" aria-label="Class ${n}">${n}</button>`).join("");
  $("f-class").innerHTML = Object.keys(classes).map(n => `<option value="${n}">Class ${n}</option>`).join("");

  function draw() {
    const [subjects, title, about] = classes[cls];
    const senior = cls > 10;
    const t = SITE.timings.find(t => cls >= t.from && cls <= t.to);
    for (const b of $("grid").children) b.setAttribute("aria-pressed", +b.dataset.n === cls);
    for (const b of $("modes").children) b.setAttribute("aria-pressed", b.dataset.m === mode);
    $("streams").hidden = !senior;
    for (const b of $("streams").children) b.setAttribute("aria-pressed", b.dataset.s === stream);
    $("c-name").textContent = `Class ${cls}${senior ? ", " + stream : ""}`;
    $("c-title").textContent = title;
    $("c-about").textContent = senior ? about[stream] : about;
    $("c-subjects").innerHTML = (senior ? subjects[stream] : subjects).map(s => `<li>${s}</li>`).join("");
    $("c-time").textContent = t ? `${t.days}, ${t[mode]}${SITE.timingsConfirmed ? "" : " (sample timing)"}` : "Ask us for the current batch";
    $("c-fee").textContent = t ? `Fee: ${t.fee} per student` : "";
    $("c-place").textContent = mode === "offline" ? "At our centre, in the classroom" : "Live at home, on a phone, tablet or laptop";
    $("c-ask").textContent = `Ask about Class ${cls} ${mode}`;
  }
  $("grid").onclick = e => { const n = e.target.dataset.n; if (n) { cls = +n; draw(); } };
  $("modes").onclick = e => { const m = e.target.dataset.m; if (m) { mode = m; draw(); } };
  $("streams").onclick = e => { const s = e.target.dataset.s; if (s) { stream = s; draw(); } };
  $("c-ask").onclick = () => {
    $("f-class").value = cls;
    $("f-" + mode).checked = true;
    if (cls > 10) $("f-note").value = `Stream: ${stream}. `;
  };
  draw();

  $("times").innerHTML = SITE.timings.map(t =>
    `<tr><th scope="row">Class ${esc(t.classes)}</th><td data-l="Days">${esc(t.days)}</td><td data-l="Offline">${esc(t.offline)}</td><td data-l="Online">${esc(t.online)}</td><td data-l="Fee per student">${esc(t.fee)}</td></tr>`).join("");
  $("times-note").hidden = SITE.timingsConfirmed;

  const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
  const todo = "<span>To be added</span>";
  const wa = SITE.whatsapp.replace(/\D/g, "");
  $("contact").innerHTML = [
    ["Phone", SITE.phone && link("tel:" + SITE.phone.replace(/[^\d+]/g, ""), SITE.phone)],
    ["WhatsApp", wa && link("https://wa.me/" + wa, wa.replace(/^91(\d{5})(\d{5})$/, "+91 $1 $2"))],
    ["Email", SITE.email && link("mailto:" + SITE.email, SITE.email)],
    ["Centre", SITE.address && esc(SITE.address) + (SITE.mapLink ? "<br>" + link(SITE.mapLink, "Open in Maps") : "")],
  ].map(([k, v]) => `<dt>${k}</dt><dd>${v || todo}</dd>`).join("");

  $("form").onsubmit = e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const text = [
      "Hello Renu Classes, I would like to enquire about admission.",
      `Student: ${d.get("name").trim()}`,
      `Class: ${d.get("class")}`,
      `Mode: ${d.get("mode")}`,
      d.get("note").trim() && `Note: ${d.get("note").trim()}`,
    ].filter(Boolean).join("\n");
    if (!wa) {
      $("status").textContent = "Enquiries are not open yet: our WhatsApp number has not been added to this site.";
      return;
    }
    $("status").textContent = "Opening WhatsApp. Press send there to reach us.";
    location.href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  };

  $("fee").textContent = "Fee per student: " + SITE.timings.map(t => `Class ${t.classes}, ${t.fee}`).join("; ") + ".";

  if (SITE.teacherName) $("t-name").textContent = SITE.teacherName;
  if (SITE.teacherAbout) $("t-about").textContent = SITE.teacherAbout;

  $("year").textContent = new Date().getFullYear();
}
