// ── DATA ──────────────────────────────────────────────────────────────────────
const KEY = "aqr3";
function defData() {
  return {
    users: [
      {
        id: "u1",
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Administrator",
        status: "active",
      },
      {
        id: "u2",
        username: "prof.santos",
        password: "faculty123",
        role: "faculty",
        name: "Prof. Maria Santos",
        subjectIds: [],
        status: "active",
      },
      {
        id: "u3",
        username: "prof.reyes",
        password: "faculty123",
        role: "faculty",
        name: "Prof. Juan Reyes",
        subjectIds: [],
        status: "active",
      },
      {
        id: "u4",
        username: "john.doe",
        password: "student123",
        role: "student",
        name: "John Doe",
        studentId: "2021-001",
        subjectIds: ["s1", "s3"],
        status: "active",
      },
      {
        id: "u5",
        username: "jane.smith",
        password: "student123",
        role: "student",
        name: "Jane Smith",
        studentId: "2021-002",
        subjectIds: ["s1", "s2"],
        status: "active",
      },
      {
        id: "u6",
        username: "bob.jones",
        password: "student123",
        role: "student",
        name: "Bob Jones",
        studentId: "2021-003",
        subjectIds: ["s2", "s3"],
        status: "active",
      },
    ],
    subjects: [
      {
        id: "s1",
        code: "CS101",
        name: "Intro to Computing",
        room: "Room 201",
        schedule: "MWF 8:00–9:00 AM",
        facultyId: "u2",
      },
      {
        id: "s2",
        code: "CS201",
        name: "Data Structures",
        room: "Room 305",
        schedule: "TTH 10:00–11:30 AM",
        facultyId: "u2",
      },
      {
        id: "s3",
        code: "MATH101",
        name: "Calculus I",
        room: "Room 102",
        schedule: "MWF 1:00–2:00 PM",
        facultyId: "u3",
      },
    ],
    attendance: [
      {
        id: "a1",
        subjectId: "s1",
        studentId: "u4",
        date: "2025-03-10",
        status: "present",
        method: "qr",
        timestamp: "2025-03-10T08:02:00",
      },
      {
        id: "a2",
        subjectId: "s1",
        studentId: "u5",
        date: "2025-03-10",
        status: "present",
        method: "qr",
        timestamp: "2025-03-10T08:03:00",
      },
      {
        id: "a3",
        subjectId: "s1",
        studentId: "u4",
        date: "2025-03-12",
        status: "absent",
        method: "manual",
        timestamp: "2025-03-12T08:00:00",
      },
      {
        id: "a4",
        subjectId: "s2",
        studentId: "u5",
        date: "2025-03-11",
        status: "present",
        method: "qr",
        timestamp: "2025-03-11T10:01:00",
      },
      {
        id: "a5",
        subjectId: "s2",
        studentId: "u6",
        date: "2025-03-11",
        status: "present",
        method: "manual",
        timestamp: "2025-03-11T10:05:00",
      },
      {
        id: "a6",
        subjectId: "s3",
        studentId: "u4",
        date: "2025-03-10",
        status: "present",
        method: "qr",
        timestamp: "2025-03-10T13:02:00",
      },
      {
        id: "a7",
        subjectId: "s3",
        studentId: "u6",
        date: "2025-03-10",
        status: "late",
        method: "qr",
        timestamp: "2025-03-10T13:15:00",
      },
    ],
  };
}
let DB = (() => {
  try {
    const r = sessionStorage.getItem(KEY);
    return r ? JSON.parse(r) : defData();
  } catch {
    return defData();
  }
})();
const sDB = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(DB));
  } catch {}
};
const uid = () => "id" + Math.random().toString(36).slice(2, 9);
const tod = () => new Date().toISOString().slice(0, 10);
const fmtD = (d) =>
  new Date(d).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
const fmtT = (d) =>
  new Date(d).toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
  });
let S = null; // session

// ── AUTH ──────────────────────────────────────────────────────────────────────
function swAuth(t) {
  ["login", "signup"].forEach((x) => {
    document
      .getElementById(x[0] + "form")
      .classList.toggle("on", x === t || x.startsWith(t));
    document
      .querySelectorAll(".auth-tab")
      .forEach((b, i) =>
        b.classList.toggle(
          "on",
          (t === "login" && i === 0) || (t === "signup" && i === 1),
        ),
      );
  });
  // fix: simpler toggle
  document.getElementById("lform").className =
    "aform" + (t === "login" ? " on" : "");
  document.getElementById("sform").className =
    "aform" + (t === "signup" ? " on" : "");
  document
    .querySelectorAll(".auth-tab")
    .forEach((b, i) =>
      b.classList.toggle(
        "on",
        (t === "login" && i === 0) || (t === "signup" && i === 1),
      ),
    );
}
document.querySelectorAll('input[name="srole"]').forEach((r) =>
  r.addEventListener("change", () => {
    document.getElementById("sid-wrap").style.display =
      r.value === "student" && r.checked ? "block" : "none";
  }),
);
function showErr(id, msg) {
  const e = document.getElementById(id);
  e.textContent = msg;
  e.style.display = "block";
  setTimeout(() => (e.style.display = "none"), 4000);
}

function doLogin() {
  const u = document.getElementById("lu").value.trim(),
    p = document.getElementById("lp").value;
  if (!u || !p) {
    showErr("lerr", "Fill in all fields.");
    return;
  }
  const found = DB.users.find(
    (x) => x.username === u && x.password === p && x.status === "active",
  );
  if (!found) {
    showErr("lerr", "Invalid username or password.");
    return;
  }
  S = found;
  boot();
}

function doSignup() {
  const role =
    document.querySelector('input[name="srole"]:checked')?.value || "faculty";
  const name = document.getElementById("sn").value.trim();
  const user = document.getElementById("su").value.trim();
  const pass = document.getElementById("sp").value;
  const pass2 = document.getElementById("sp2").value;
  if (!name || !user || !pass) {
    showErr("serr", "All fields required.");
    return;
  }
  if (pass !== pass2) {
    showErr("serr", "Passwords do not match.");
    return;
  }
  if (pass.length < 6) {
    showErr("serr", "Password min 6 characters.");
    return;
  }
  if (DB.users.find((x) => x.username === user)) {
    showErr("serr", "Username already taken.");
    return;
  }
  const nu = {
    id: uid(),
    name,
    username: user,
    password: pass,
    role,
    subjectIds: [],
    status: "active",
  };
  if (role === "student")
    nu.studentId = document.getElementById("sid").value.trim() || "—";
  DB.users.push(nu);
  sDB();
  S = nu;
  boot();
  toast("Welcome, " + name + "! ", "ok");
}

// ── BOOT ──────────────────────────────────────────────────────────────────────
const NAVS = {
  admin: [
    { id: "dashboard", e: "⬡", l: "Dashboard" },
    { id: "faculty", e: "", l: "Faculty" },
    { id: "students", e: "", l: "Students" },
    { id: "subjects", e: "", l: "Subjects" },
    { id: "qr", e: "", l: "Generate QR" },
    { id: "scan", e: "", l: "Scan / Enter QR" },
    { id: "attendance", e: "", l: "Attendance" },
    { id: "reports", e: "", l: "Reports" },
  ],
  faculty: [
    { id: "dashboard", e: "⬡", l: "Dashboard" },
    { id: "scan", e: "", l: "Scan / Enter QR" },
    { id: "attendance", e: "☑", l: "Attendance" },
  ],
  student: [
    { id: "dashboard", e: "⬡", l: "Dashboard" },
    { id: "profile", e: "", l: "My Profile" },
    { id: "attendance", e: "☑", l: "My Attendance" },
  ],
};
const TITLES = {
  dashboard: "Dashboard",
  faculty: "Faculty",
  students: "Students",
  subjects: "Subjects",
  qr: "Generate QR",
  scan: "Scan / Enter QR",
  attendance: "Attendance Records",
  reports: "Reports",
  profile: "My Profile",
};

function boot() {
  document.getElementById("auth").style.display = "none";
  document.getElementById("app").style.display = "flex";
  const av = document.getElementById("sb-av");
  av.textContent = S.name[0];
  av.className = "av " + S.role;
  document.getElementById("sb-uname").textContent = S.name;
  document.getElementById("sb-urole").textContent = S.role.toUpperCase();
  document.getElementById("tb-date").textContent =
    new Date().toLocaleDateString("en-PH", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  const nav = document.getElementById("sb-nav");
  nav.innerHTML = "";
  (NAVS[S.role] || []).forEach((n) => {
    const b = document.createElement("button");
    b.className = "ni";
    b.dataset.pg = n.id;
    b.innerHTML = `<em>${n.e}</em>${n.l}`;
    b.onclick = () => go(n.id);
    nav.appendChild(b);
  });
  go("dashboard");
}

function doLogout() {
  stopCam();
  S = null;
  document.getElementById("auth").style.display = "flex";
  document.getElementById("app").style.display = "none";
  document.getElementById("lu").value = "";
  document.getElementById("lp").value = "";
}

function go(pg) {
  stopCam();
  document.querySelectorAll(".pg").forEach((p) => p.classList.remove("on"));
  document.querySelectorAll(".ni").forEach((b) => b.classList.remove("on"));
  const p = document.getElementById("pg-" + pg);
  if (p) p.classList.add("on");
  document
    .querySelectorAll(`.ni[data-pg="${pg}"]`)
    .forEach((b) => b.classList.add("on"));
  document.getElementById("tb-title").textContent = TITLES[pg] || "";
  ({
    dashboard: rDash,
    faculty: rFac,
    students: rStu,
    subjects: rSubs,
    qr: iQR,
    scan: iScan,
    attendance: iAtt,
    reports: iRep,
    profile: rProf,
  })[pg]?.();
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function rDash() {
  const el = document.getElementById("dash");
  const stus = DB.users.filter((u) => u.role === "student");
  const facs = DB.users.filter((u) => u.role === "faculty");
  const tAtt = DB.attendance.filter((a) => a.date === tod());

  if (S.role === "admin") {
    el.innerHTML = `<div class="sg">
      <div class="sc blue"><div class="sc-icon"></div><div class="sc-val">${facs.length}</div><div class="sc-lbl">Faculty</div></div>
      <div class="sc green"><div class="sc-icon"></div><div class="sc-val">${stus.length}</div><div class="sc-lbl">Students</div></div>
      <div class="sc yellow"><div class="sc-icon"></div><div class="sc-val">${DB.subjects.length}</div><div class="sc-lbl">Subjects</div></div>
      <div class="sc cyan"><div class="sc-icon"></div><div class="sc-val">${tAtt.filter((a) => a.status === "present").length}</div><div class="sc-lbl">Present Today</div></div>
    </div>
    <div style="font-size:15px;font-weight:900;margin-bottom:10px;"> Today's Attendance</div>
    <div class="tw"><table><thead><tr><th>Student</th><th>Subject</th><th>Status</th><th>Method</th><th>Time</th></tr></thead><tbody>${
      tAtt.length
        ? tAtt
            .map((a) => {
              const st = DB.users.find((u) => u.id === a.studentId),
                sb = DB.subjects.find((s) => s.id === a.subjectId);
              return `<tr><td>${st?.name || "—"}</td><td>${sb?.code || "—"}</td><td><span class="b ${a.status}">${a.status}</span></td><td>${a.method}</td><td>${fmtT(a.timestamp)}</td></tr>`;
            })
            .join("")
        : `<tr><td colspan="5" class="empty">No attendance yet today </td></tr>`
    }</tbody></table></div>`;
  } else if (S.role === "faculty") {
    const mySubs = DB.subjects.filter((s) => s.facultyId === S.id);
    const myStus = [
      ...new Set(
        DB.users
          .filter(
            (u) =>
              u.role === "student" &&
              u.subjectIds?.some((si) => mySubs.map((s) => s.id).includes(si)),
          )
          .map((u) => u.id),
      ),
    ];
    el.innerHTML = `<div class="sg">
      <div class="sc blue"><div class="sc-icon"></div><div class="sc-val">${mySubs.length}</div><div class="sc-lbl">My Subjects</div></div>
      <div class="sc green"><div class="sc-icon"></div><div class="sc-val">${myStus.length}</div><div class="sc-lbl">My Students</div></div>
      <div class="sc yellow"><div class="sc-icon">☑</div><div class="sc-val">${tAtt.filter((a) => mySubs.some((s) => s.id === a.subjectId)).length}</div><div class="sc-lbl">Today's Records</div></div>
    </div>
    <div style="font-size:15px;font-weight:900;margin-bottom:10px;"> My Subjects</div>
    <div class="sg2">${
      mySubs
        .map((s) => {
          const en = DB.users.filter(
            (u) => u.role === "student" && (u.subjectIds || []).includes(s.id),
          );
          return `<div class="scard"><div class="scode">${s.code}</div><div class="sname">${s.name}</div><div class="smeta"> ${s.schedule}<br> ${s.room}<br>👥 ${en.length} students</div><button class="btn btn-p btn-sm" style="margin-top:10px;" onclick="go('scan')">Take Attendance →</button></div>`;
        })
        .join("") ||
      '<div style="color:#94a3b8;font-weight:700;padding:20px;">No subjects assigned yet.</div>'
    }</div>`;
  } else {
    const mySubs = DB.subjects.filter((s) =>
      (S.subjectIds || []).includes(s.id),
    );
    const myA = DB.attendance.filter((a) => a.studentId === S.id);
    el.innerHTML = `<div class="sg">
      <div class="sc blue"><div class="sc-icon"></div><div class="sc-val">${mySubs.length}</div><div class="sc-lbl">Subjects</div></div>
      <div class="sc green"><div class="sc-icon"></div><div class="sc-val">${myA.filter((a) => a.status === "present").length}</div><div class="sc-lbl">Present</div></div>
      <div class="sc red"><div class="sc-icon"></div><div class="sc-val">${myA.filter((a) => a.status === "absent").length}</div><div class="sc-lbl">Absent</div></div>
      <div class="sc yellow"><div class="sc-icon"></div><div class="sc-val">${myA.filter((a) => a.status === "late").length}</div><div class="sc-lbl">Late</div></div>
    </div>
    <div style="font-size:15px;font-weight:900;margin-bottom:10px;"> My Subjects</div>
    <div class="sg2">${
      mySubs
        .map((s) => {
          const f = DB.users.find((u) => u.id === s.facultyId);
          return `<div class="scard"><div class="scode">${s.code}</div><div class="sname">${s.name}</div><div class="smeta"> ${s.schedule}<br> ${s.room}${f ? `<br>👤 ${f.name}` : ""}</div></div>`;
        })
        .join("") ||
      '<div style="color:#94a3b8;font-weight:700;padding:20px;">No subjects enrolled.</div>'
    }</div>`;
  }
}

// ── FACULTY MGMT ──────────────────────────────────────────────────────────────
function rFac() {
  const facs = DB.users.filter((u) => u.role === "faculty");
  document.getElementById("ftb").innerHTML = facs.length
    ? facs
        .map((f) => {
          const subs =
            DB.subjects
              .filter((s) => s.facultyId === f.id)
              .map((s) => s.code)
              .join(", ") || "—";
          return `<tr><td>${f.name}</td><td>${f.username}</td><td>${subs}</td><td><span class="b ${f.status || "active"}">${f.status || "active"}</span></td><td style="display:flex;gap:6px;"><button class="btn btn-o btn-sm" onclick="openUM('faculty','${f.id}')">Edit</button><button class="btn btn-d btn-sm" onclick="delUser('${f.id}')">Delete</button></td></tr>`;
        })
        .join("")
    : `<tr><td colspan="5" class="empty">No faculty yet 👤</td></tr>`;
}

// ── STUDENT MGMT ─────────────────────────────────────────────────────────────
function rStu() {
  const stus = DB.users.filter((u) => u.role === "student");
  document.getElementById("stb").innerHTML = stus.length
    ? stus
        .map((s) => {
          const subs =
            DB.subjects
              .filter((sb) => (s.subjectIds || []).includes(sb.id))
              .map((sb) => sb.code)
              .join(", ") || "—";
          return `<tr><td>${s.name}</td><td>${s.studentId || "—"}</td><td>${s.username}</td><td>${subs}</td><td style="display:flex;gap:6px;"><button class="btn btn-o btn-sm" onclick="openUM('student','${s.id}')">Edit</button><button class="btn btn-d btn-sm" onclick="delUser('${s.id}')">Delete</button></td></tr>`;
        })
        .join("")
    : `<tr><td colspan="5" class="empty">No students yet 🎓</td></tr>`;
}

// ── SUBJECTS ──────────────────────────────────────────────────────────────────
function rSubs() {
  document.getElementById("subgrid").innerHTML =
    DB.subjects
      .map((s) => {
        const f = DB.users.find((u) => u.id === s.facultyId);
        const en = DB.users.filter(
          (u) => u.role === "student" && (u.subjectIds || []).includes(s.id),
        ).length;
        return `<div class="scard"><div class="scode">${s.code}</div><div class="sname">${s.name}</div><div class="smeta"> ${s.schedule}<br>🚪 ${s.room}<br>👤 ${f?.name || "Unassigned"}<br>🎓 ${en} students</div><div style="display:flex;gap:6px;margin-top:10px;"><button class="btn btn-o btn-sm" onclick="openSM('${s.id}')">Edit</button><button class="btn btn-d btn-sm" onclick="delSub('${s.id}')">Delete</button></div></div>`;
      })
      .join("") ||
    '<div style="color:#94a3b8;font-weight:700;padding:20px;">No subjects yet </div>';
}

// ── QR ────────────────────────────────────────────────────────────────────────
function iQR() {
  document.getElementById("qr-date").textContent = fmtD(tod());
  const sel = document.getElementById("qr-sub");
  sel.innerHTML = '<option value="">— Select —</option>';
  (S.role === "admin"
    ? DB.subjects
    : DB.subjects.filter((s) => s.facultyId === S.id)
  ).forEach(
    (s) =>
      (sel.innerHTML += `<option value="${s.id}">${s.code} – ${s.name}</option>`),
  );
  document.getElementById("qr-prev").innerHTML =
    '<div style="color:#94a3b8;text-align:center;padding:32px 16px;font-weight:700;">Configure and generate</div>';
}
function qrSubCh() {
  const sid = document.getElementById("qr-sub").value,
    w = document.getElementById("qr-stu-wrap"),
    sel = document.getElementById("qr-stu");
  w.style.display = sid ? "block" : "none";
  sel.innerHTML = '<option value="">All Students</option>';
  if (sid)
    DB.users
      .filter((u) => u.role === "student" && (u.subjectIds || []).includes(sid))
      .forEach(
        (u) => (sel.innerHTML += `<option value="${u.id}">${u.name}</option>`),
      );
}
function genQR() {
  const subjectId = document.getElementById("qr-sub").value,
    studentId = document.getElementById("qr-stu").value || null;
  if (!subjectId) {
    toast("Select a subject first", "err");
    return;
  }
  const sb = DB.subjects.find((s) => s.id === subjectId),
    token = {
      subjectId,
      date: tod(),
      studentId,
      code: Math.random().toString(36).slice(2, 8).toUpperCase(),
      ts: Date.now(),
    };
  const stu = studentId ? DB.users.find((u) => u.id === studentId) : null;
  document.getElementById("qr-prev").innerHTML =
    `<div class="qr-wrap" id="qr-render"></div><div class="qr-info"><b> Subject:</b> ${sb.code} — ${sb.name}<br><b> Date:</b> ${fmtD(token.date)}<br><b> Code:</b> <span class="qr-chip">${token.code}</span><br>${stu ? `<b>🎓 Student:</b> ${stu.name}` : "<b>Type:</b> Class QR"}</div><p style="font-size:11px;color:#94a3b8;font-weight:700;text-align:center;margin-top:8px;">Students scan or enter this code</p>`;
  setTimeout(() => {
    if (window.QRCode)
      new QRCode(document.getElementById("qr-render"), {
        text: JSON.stringify(token),
        width: 180,
        height: 180,
        colorDark: "#1e293b",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H,
      });
  }, 40);
  toast("QR Code generated! ", "ok");
}

// ── SCAN ──────────────────────────────────────────────────────────────────────
let camStream = null,
  scanInt = null;
function iScan() {
  document.getElementById("ms-date").textContent = fmtD(tod());
  const mySubs =
    S.role === "admin"
      ? DB.subjects
      : DB.subjects.filter((s) => s.facultyId === S.id);
  const sel = document.getElementById("ms");
  sel.innerHTML = '<option value="">— Select —</option>';
  mySubs.forEach(
    (s) =>
      (sel.innerHTML += `<option value="${s.id}">${s.code} – ${s.name}</option>`),
  );
}
function swScan(t) {
  ["manual", "cam"].forEach(
    (x) =>
      (document.getElementById("st-" + x).style.display =
        x === t ? "block" : "none"),
  );
  document
    .querySelectorAll("#pg-scan .tab")
    .forEach((b, i) => b.classList.toggle("on", ["manual", "cam"][i] === t));
  if (t !== "cam") stopCam();
}
function msCh() {
  const sid = document.getElementById("ms").value,
    sel = document.getElementById("mst");
  sel.innerHTML = '<option value="">— Select —</option>';
  if (sid)
    DB.users
      .filter((u) => u.role === "student" && (u.subjectIds || []).includes(sid))
      .forEach(
        (u) =>
          (sel.innerHTML += `<option value="${u.id}">${u.name} (${u.studentId || "—"})</option>`),
      );
}
function subManual() {
  const s = document.getElementById("ms").value,
    st = document.getElementById("mst").value,
    stat = document.getElementById("mstat").value;
  if (!s || !st) {
    toast("Select subject and student", "err");
    return;
  }
  recAtt(s, st, tod(), stat, "manual");
}
function procQR(raw) {
  try {
    const d = JSON.parse(raw);
    if (!d.subjectId || !d.date || !d.code) {
      toast("Invalid QR structure", "err");
      return;
    }
    const sb = DB.subjects.find((s) => s.id === d.subjectId);
    if (!sb) {
      toast("Unknown subject", "err");
      return;
    }
    if (d.studentId) {
      recAtt(d.subjectId, d.studentId, d.date, "present", "qr");
    } else {
      const stus = DB.users.filter(
        (u) =>
          u.role === "student" && (u.subjectIds || []).includes(d.subjectId),
      );
      stus.forEach((u) => recAtt(d.subjectId, u.id, d.date, "present", "qr"));
      showBanner(`Marked ${stus.length} students present for ${sb.code}`, true);
    }
  } catch {
    toast("Invalid QR data", "err");
  }
}
function recAtt(subjectId, studentId, date, status, method) {
  const ex = DB.attendance.find(
    (a) =>
      a.subjectId === subjectId && a.studentId === studentId && a.date === date,
  );
  const st = DB.users.find((u) => u.id === studentId);
  if (ex) {
    ex.status = status;
    ex.method = method;
    ex.timestamp = new Date().toISOString();
    toast(`Updated: ${st?.name} → ${status}`, "inf");
  } else {
    DB.attendance.push({
      id: uid(),
      subjectId,
      studentId,
      date,
      status,
      method,
      timestamp: new Date().toISOString(),
    });
    toast(`Recorded: ${st?.name} → ${status} `, "ok");
  }
  sDB();
  showBanner(`${st?.name || studentId} marked as ${status}`, true);
}
function showBanner(msg, ok) {
  const el = document.getElementById("rbanner");
  el.style.display = "flex";
  el.style.background = ok ? "#d1fae5" : "#fee2e2";
  el.style.border = `2px solid ${ok ? "#6ee7b7" : "#fca5a5"}`;
  el.style.color = ok ? "#059669" : "#dc2626";
  el.innerHTML = `<span>${ok ? "" : ""} ${msg}</span><span onclick="this.parentElement.style.display='none'" style="cursor:pointer;font-size:18px;">×</span>`;
  setTimeout(() => (el.style.display = "none"), 5000);
}
async function startCam() {
  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });
    const v = document.getElementById("camvid");
    v.srcObject = camStream;
    v.style.display = "block";
    v.play();
    document.getElementById("btn-startcam").style.display = "none";
    document.getElementById("btn-stopcam").style.display = "inline-flex";
    document.getElementById("scanline").style.display = "block";
    document.querySelector("#cambox div") &&
      (document.querySelector("#cambox div").style.display = "none");
    scanInt = setInterval(() => {
      const v = document.getElementById("camvid"),
        c = document.getElementById("camcan");
      if (!v || !c || v.readyState < 2) return;
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      const ctx = c.getContext("2d");
      ctx.drawImage(v, 0, 0);
      const img = ctx.getImageData(0, 0, c.width, c.height);
      if (window.jsQR) {
        const qr = jsQR(img.data, img.width, img.height);
        if (qr) {
          stopCam();
          procQR(qr.data);
        }
      }
    }, 200);
  } catch {
    toast("Camera access denied", "err");
  }
}
function stopCam() {
  if (camStream) {
    camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
  }
  clearInterval(scanInt);
  scanInt = null;
  const v = document.getElementById("camvid");
  if (v) v.style.display = "none";
  const sl = document.getElementById("scanline");
  if (sl) sl.style.display = "none";
  const bs = document.getElementById("btn-startcam");
  if (bs) bs.style.display = "inline-flex";
  const bst = document.getElementById("btn-stopcam");
  if (bst) bst.style.display = "none";
}

// ── ATTENDANCE ────────────────────────────────────────────────────────────────
function iAtt() {
  const mySubs =
    S.role === "admin"
      ? DB.subjects
      : S.role === "faculty"
        ? DB.subjects.filter((s) => s.facultyId === S.id)
        : DB.subjects.filter((s) => (S.subjectIds || []).includes(s.id));
  const sel = document.getElementById("af-sub");
  sel.innerHTML = '<option value="">All Subjects</option>';
  mySubs.forEach(
    (s) => (sel.innerHTML += `<option value="${s.id}">${s.code}</option>`),
  );
  document.getElementById("att-head").innerHTML =
    S.role === "student"
      ? "<th>Subject</th><th>Date</th><th>Status</th><th>Method</th><th>Time</th>"
      : "<th>Student</th><th>ID</th><th>Subject</th><th>Date</th><th>Status</th><th>Method</th><th>Time</th>";
  renderAtt();
}
function renderAtt() {
  const fs = document.getElementById("af-sub")?.value || "",
    fd = document.getElementById("af-date")?.value || "",
    fst = document.getElementById("af-stat")?.value || "";
  const myIds =
    S.role === "admin"
      ? null
      : S.role === "faculty"
        ? DB.subjects.filter((s) => s.facultyId === S.id).map((s) => s.id)
        : S.subjectIds || [];
  let recs = DB.attendance
    .filter((a) => {
      if (S.role === "student" && a.studentId !== S.id) return false;
      if (myIds && !myIds.includes(a.subjectId)) return false;
      if (fs && a.subjectId !== fs) return false;
      if (fd && a.date !== fd) return false;
      if (fst && a.status !== fst) return false;
      return true;
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  document.getElementById("att-body").innerHTML = recs.length
    ? recs
        .map((a) => {
          const st = DB.users.find((u) => u.id === a.studentId),
            sb = DB.subjects.find((s) => s.id === a.subjectId);
          if (S.role === "student")
            return `<tr><td>${sb?.code || "—"}</td><td>${fmtD(a.date)}</td><td><span class="b ${a.status}">${a.status}</span></td><td>${a.method}</td><td>${fmtT(a.timestamp)}</td></tr>`;
          return `<tr><td>${st?.name || "—"}</td><td>${st?.studentId || "—"}</td><td>${sb?.code || "—"}</td><td>${fmtD(a.date)}</td><td><span class="b ${a.status}">${a.status}</span></td><td>${a.method}</td><td>${fmtT(a.timestamp)}</td></tr>`;
        })
        .join("")
    : `<tr><td colspan="7" class="empty">No records found </td></tr>`;
}
function clrAtt() {
  ["af-sub", "af-date", "af-stat"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  renderAtt();
}

// ── REPORTS ───────────────────────────────────────────────────────────────────
function iRep() {
  const ss = document.getElementById("rf-sub"),
    stu = document.getElementById("rf-stu");
  ss.innerHTML = '<option value="">All Subjects</option>';
  DB.subjects.forEach(
    (s) =>
      (ss.innerHTML += `<option value="${s.id}">${s.code} – ${s.name}</option>`),
  );
  stu.innerHTML = '<option value="">All Students</option>';
  DB.users
    .filter((u) => u.role === "student")
    .forEach(
      (s) => (stu.innerHTML += `<option value="${s.id}">${s.name}</option>`),
    );
  renderRep();
}
function getRepData() {
  const fs = document.getElementById("rf-sub").value,
    fst = document.getElementById("rf-stu").value,
    ff = document.getElementById("rf-from").value,
    ft = document.getElementById("rf-to").value;
  let recs = DB.attendance.filter(
    (a) =>
      (!fs || a.subjectId === fs) &&
      (!fst || a.studentId === fst) &&
      (!ff || a.date >= ff) &&
      (!ft || a.date <= ft),
  );
  return (
    fst
      ? DB.users.filter((u) => u.id === fst)
      : DB.users.filter((u) => u.role === "student")
  )
    .map((s) => {
      const r = recs.filter((a) => a.studentId === s.id);
      const pr = r.filter((a) => a.status === "present").length,
        ab = r.filter((a) => a.status === "absent").length,
        la = r.filter((a) => a.status === "late").length,
        ex = r.filter((a) => a.status === "excused").length,
        tot = r.length;
      return {
        id: s.id,
        name: s.name,
        sid: s.studentId || "—",
        pr,
        ab,
        la,
        ex,
        tot,
        pct: tot ? Math.round((pr / tot) * 100) : 0,
      };
    })
    .filter((r) => r.tot > 0);
}
function renderRep() {
  const data = getRepData();
  document.getElementById("rep-body").innerHTML = data.length
    ? data
        .map((r) => {
          const c =
            r.pct >= 80 ? "#10b981" : r.pct >= 60 ? "#f59e0b" : "#ef4444";
          return `<tr><td>${r.name}</td><td>${r.sid}</td><td style="color:#10b981;font-weight:800;">${r.pr}</td><td style="color:#ef4444;font-weight:800;">${r.ab}</td><td style="color:#f59e0b;font-weight:800;">${r.la}</td><td style="color:#7c3aed;font-weight:800;">${r.ex}</td><td>${r.tot}</td><td><span style="font-weight:900;color:${c};">${r.pct}%</span><div class="bar" style="width:70px;display:inline-block;vertical-align:middle;margin-left:6px;"><div class="bar-fill" style="width:${r.pct}%;background:${c};"></div></div></td></tr>`;
        })
        .join("")
    : `<tr><td colspan="8" class="empty">No data found </td></tr>`;
}
function clrRep() {
  ["rf-sub", "rf-stu", "rf-from", "rf-to"].forEach(
    (id) => (document.getElementById(id).value = ""),
  );
  renderRep();
}
function dl(blob, name) {
  const u = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  URL.revokeObjectURL(u);
}
function expCSV() {
  const d = getRepData(),
    h = [
      "Name",
      "Student ID",
      "Present",
      "Absent",
      "Late",
      "Excused",
      "Total",
      "Attendance %",
    ],
    r = d.map((x) => [
      x.name,
      x.sid,
      x.pr,
      x.ab,
      x.la,
      x.ex,
      x.tot,
      x.pct + "%",
    ]);
  dl(
    new Blob(
      [[h, ...r].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n")],
      { type: "text/csv" },
    ),
    `report-${tod()}.csv`,
  );
  toast("CSV downloaded ⬇", "ok");
}
function expXLSX() {
  const wb = XLSX.utils.book_new(),
    d = getRepData();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([
      ["Name", "ID", "Present", "Absent", "Late", "Excused", "Total", "%"],
      ...d.map((r) => [
        r.name,
        r.sid,
        r.pr,
        r.ab,
        r.la,
        r.ex,
        r.tot,
        r.pct + "%",
      ]),
    ]),
    "Summary",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([
      ["Student", "ID", "Subject", "Date", "Status", "Method", "Timestamp"],
      ...DB.attendance.map((a) => {
        const st = DB.users.find((u) => u.id === a.studentId),
          sb = DB.subjects.find((s) => s.id === a.subjectId);
        return [
          st?.name || "—",
          st?.studentId || "—",
          sb?.code || "—",
          a.date,
          a.status,
          a.method,
          a.timestamp,
        ];
      }),
    ]),
    "Raw",
  );
  XLSX.writeFile(wb, `report-${tod()}.xlsx`);
  toast("Excel downloaded ⬇", "ok");
}
function expJSON() {
  dl(
    new Blob(
      [
        JSON.stringify(
          {
            generated: new Date().toISOString(),
            summary: getRepData(),
            records: DB.attendance,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    ),
    `report-${tod()}.json`,
  );
  toast("JSON downloaded ⬇", "ok");
}

// ── PROFILE ───────────────────────────────────────────────────────────────────
function rProf() {
  const mySubs = DB.subjects.filter((s) => (S.subjectIds || []).includes(s.id));
  const myA = DB.attendance.filter((a) => a.studentId === S.id);
  const pr = myA.filter((a) => a.status === "present").length,
    ab = myA.filter((a) => a.status === "absent").length,
    la = myA.filter((a) => a.status === "late").length,
    ex = myA.filter((a) => a.status === "excused").length;
  document.getElementById("prof-content").innerHTML = `
    <div class="prof-head">
      <div class="prof-av ${S.role}" style="background:linear-gradient(135deg,#f59e0b,#ef4444);">${S.name[0]}</div>
      <div><div style="font-size:18px;font-weight:900;">${S.name}</div><div style="font-size:12px;color:#94a3b8;font-weight:600;">ID: ${S.studentId || "N/A"} · @${S.username}</div></div>
    </div>
    <div class="sg"><div class="sc green"><div class="sc-icon"></div><div class="sc-val">${pr}</div><div class="sc-lbl">Present</div></div><div class="sc red"><div class="sc-icon"></div><div class="sc-val">${ab}</div><div class="sc-lbl">Absent</div></div><div class="sc yellow"><div class="sc-icon"></div><div class="sc-val">${la}</div><div class="sc-lbl">Late</div></div><div class="sc blue"><div class="sc-icon"></div><div class="sc-val">${ex}</div><div class="sc-lbl">Excused</div></div></div>
    <div style="font-size:15px;font-weight:900;margin-bottom:10px;"> My Subjects</div>
    <div class="sg2">${
      mySubs
        .map((s) => {
          const f = DB.users.find((u) => u.id === s.facultyId),
            sa = myA.filter((a) => a.subjectId === s.id),
            sp = sa.filter((a) => a.status === "present").length,
            pct = sa.length ? Math.round((sp / sa.length) * 100) : 0,
            c = pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444";
          return `<div class="scard"><div class="scode">${s.code}</div><div class="sname">${s.name}</div><div class="smeta"> ${s.schedule}<br> ${s.room}${f ? `<br>👤 ${f.name}` : ""}</div><div style="display:flex;justify-content:space-between;margin-top:10px;font-size:13px;font-weight:700;"><span style="color:#10b981;">✓ ${sp} present</span><span style="color:${c};">${pct}%</span></div><div class="bar"><div class="bar-fill" style="width:${pct}%;background:${c};"></div></div></div>`;
        })
        .join("") ||
      '<div style="color:#94a3b8;font-weight:700;padding:20px;">No subjects enrolled.</div>'
    }
    <div style="font-size:15px;font-weight:900;margin:16px 0 10px;"> Recent Attendance</div>
    ${
      myA.length
        ? myA
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
            .slice(0, 8)
            .map((a) => {
              const sb = DB.subjects.find((s) => s.id === a.subjectId);
              return `<div class="att-row"><div><div style="font-weight:800;font-size:13px;">${sb?.code || "—"} — ${sb?.name || ""}</div><div style="color:#94a3b8;font-size:11px;font-weight:600;">${fmtD(a.date)}</div></div><span class="b ${a.status}">${a.status}</span></div>`;
            })
            .join("")
        : '<div style="color:#94a3b8;font-weight:700;">No records yet.</div>'
    }`;
}

// ── MODALS ────────────────────────────────────────────────────────────────────
function openUM(role, id = null) {
  document.getElementById("um-role").value = role;
  document.getElementById("um-id").value = id || "";
  document.getElementById("um-title").textContent =
    (id ? "Edit " : "Add ") + (role === "faculty" ? "Faculty" : "Student");
  document.getElementById("um-sid-wrap").style.display =
    role === "student" ? "flex" : "none";
  document.getElementById("um-subs-wrap").style.display =
    role === "student" ? "block" : "none";
  const u = id ? DB.users.find((x) => x.id === id) : null;
  document.getElementById("um-name").value = u?.name || "";
  document.getElementById("um-user").value = u?.username || "";
  document.getElementById("um-pass").value = u?.password || "";
  if (role === "student") {
    document.getElementById("um-sid").value = u?.studentId || "";
    document.getElementById("um-subs").innerHTML = DB.subjects
      .map(
        (s) =>
          `<div class="chip"><label><input type="checkbox" name="umsub" value="${s.id}" ${(u?.subjectIds || []).includes(s.id) ? "checked" : ""}><span>${s.code}</span></label></div>`,
      )
      .join("");
  }
  openOv("ov-user");
}
function saveUser() {
  const id = document.getElementById("um-id").value,
    role = document.getElementById("um-role").value;
  const name = document.getElementById("um-name").value.trim(),
    user = document.getElementById("um-user").value.trim(),
    pass = document.getElementById("um-pass").value;
  if (!name || !user || !pass) {
    toast("Fill all fields", "err");
    return;
  }
  if (DB.users.filter((u) => u.id !== id).find((u) => u.username === user)) {
    toast("Username taken", "err");
    return;
  }
  const subs = [
    ...document.querySelectorAll('input[name="umsub"]:checked'),
  ].map((c) => c.value);
  if (id) {
    const u = DB.users.find((x) => x.id === id);
    Object.assign(u, {
      name,
      username: user,
      password: pass,
      subjectIds: subs,
    });
    if (role === "student")
      u.studentId = document.getElementById("um-sid").value.trim() || "—";
  } else {
    const nu = {
      id: uid(),
      name,
      username: user,
      password: pass,
      role,
      subjectIds: subs,
      status: "active",
    };
    if (role === "student")
      nu.studentId = document.getElementById("um-sid").value.trim() || "—";
    DB.users.push(nu);
  }
  sDB();
  closeOv("ov-user");
  role === "faculty" ? rFac() : rStu();
  toast(id ? "Updated " : "Added ", "ok");
}
function delUser(id) {
  const u = DB.users.find((x) => x.id === id);
  if (!u) return;
  if (u.role === "faculty" && DB.subjects.some((s) => s.facultyId === id)) {
    toast("Unassign subjects first", "err");
    return;
  }
  DB.users = DB.users.filter((x) => x.id !== id);
  DB.attendance = DB.attendance.filter((a) => a.studentId !== id);
  sDB();
  u.role === "faculty" ? rFac() : rStu();
  toast("Deleted", "inf");
}

function openSM(id = null) {
  document.getElementById("sm-id").value = id || "";
  document.getElementById("sm-title").textContent = id
    ? "Edit Subject"
    : "Add Subject";
  const fsel = document.getElementById("sm-fac");
  fsel.innerHTML = '<option value="">— Unassigned —</option>';
  DB.users
    .filter((u) => u.role === "faculty")
    .forEach(
      (f) => (fsel.innerHTML += `<option value="${f.id}">${f.name}</option>`),
    );
  const s = id ? DB.subjects.find((x) => x.id === id) : null;
  document.getElementById("sm-code").value = s?.code || "";
  document.getElementById("sm-name").value = s?.name || "";
  document.getElementById("sm-room").value = s?.room || "";
  document.getElementById("sm-sched").value = s?.schedule || "";
  document.getElementById("sm-fac").value = s?.facultyId || "";
  openOv("ov-sub");
}
function saveSub() {
  const id = document.getElementById("sm-id").value,
    code = document.getElementById("sm-code").value.trim(),
    name = document.getElementById("sm-name").value.trim();
  if (!code || !name) {
    toast("Code and name required", "err");
    return;
  }
  const data = {
    code,
    name,
    room: document.getElementById("sm-room").value.trim(),
    schedule: document.getElementById("sm-sched").value.trim(),
    facultyId: document.getElementById("sm-fac").value,
  };
  if (id) {
    Object.assign(
      DB.subjects.find((x) => x.id === id),
      data,
    );
  } else {
    DB.subjects.push({ id: uid(), ...data });
  }
  sDB();
  closeOv("ov-sub");
  rSubs();
  toast(id ? "Subject updated " : "Subject added ", "ok");
}
function delSub(id) {
  DB.subjects = DB.subjects.filter((x) => x.id !== id);
  DB.users.forEach((u) => {
    if (u.subjectIds) u.subjectIds = u.subjectIds.filter((s) => s !== id);
  });
  DB.attendance = DB.attendance.filter((a) => a.subjectId !== id);
  sDB();
  rSubs();
  toast("Deleted", "inf");
}

function openOv(id) {
  document.getElementById(id).classList.add("on");
}
function closeOv(id) {
  document.getElementById(id).classList.remove("on");
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
function toast(msg, type = "ok") {
  const w = document.getElementById("toasts"),
    el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${{ ok: "", err: "", inf: "ℹ️" }[type] || "•"}</span>${msg}`;
  w.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(30px)";
    el.style.transition = "all .3s";
    setTimeout(() => el.remove(), 300);
  }, 3000);
}
// ── SHOW PASSWORD ─────────────────────────────────────────────────────────────
function togglePw(id, btn) {
  const inp = document.getElementById(id);
  const show = inp.type === "password";
  inp.type = show ? "text" : "password";
  btn.textContent = show ? "🙈" : "👁️";
}
