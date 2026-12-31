// Base d'exercices par Prodige (tu peux modifier/ajouter tes propres exos ici)
const CHAMPIONS = {
  daruk: {
    name: "Daruk (Force)",
    color: "#e05a47",
    image: "images/Daruk.png",
    orbKey: "darukOrb",
    exercises: [
      { name: "Pompes", base: 10, step: 2, unit: "reps" },
      { name: "Pompes diamant", base: 6, step: 1, unit: "reps" },
      { name: "Dips sur chaise", base: 10, step: 2, unit: "reps" }
    ]
  },
  mipha: {
    name: "Mipha (Endurance & Gainage)",
    color: "#38bdf8",
    image: "images/Mipha.png",
    orbKey: "miphaOrb",
    exercises: [
      { name: "Gainage planche", base: 30, step: 5, unit: "sec" },
      { name: "Gainage latéral", base: 20, step: 5, unit: "sec/côté" },
      { name: "Superman hold", base: 25, step: 5, unit: "sec" }
    ]
  },
  revali: {
    name: "Revali (Jambes & Explosivité)",
    color: "#34d399",
    image: "images/Revali.png",
    orbKey: "revaliOrb",
    exercises: [
      { name: "Squats", base: 15, step: 3, unit: "reps" },
      { name: "Fentes alternées", base: 12, step: 2, unit: "reps" },
      { name: "Squats sautés", base: 8, step: 2, unit: "reps" }
    ]
  },
  urbosa: {
    name: "Urbosa (Cardio & Foudre)",
    color: "#facc15",
    image: "images/Urbosa.png",
    orbKey: "urbosaOrb",
    exercises: [
      { name: "Jumping Jacks", base: 30, step: 5, unit: "reps" },
      { name: "Mountain Climbers", base: 20, step: 4, unit: "reps" },
      { name: "Burpees", base: 6, step: 1, unit: "reps" }
    ]
  }
};

function getTodayKey() {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

function defaultState() {
  return {
    totalOrbs: 0,
    masterMode: false,
    lastDate: getTodayKey(),
    inventory: {
      darukOrb: 0,
      miphaOrb: 0,
      revaliOrb: 0,
      urbosaOrb: 0,
      spiritOrb: 0,
      hearts: 0,
      gems: 0,
      artifacts: 0,
      triforcePieces: 0
    },
    dailyTasks: {}
  };
}

let state = defaultState();
let currentUser = null;

// Génération pseudo-aléatoire stable par jour
function seededRandom(seedStr) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  return Math.abs(h);
}

function generateDailyTasks(dateStr) {
  const tasks = {};
  Object.keys(CHAMPIONS).forEach((key) => {
    const list = CHAMPIONS[key].exercises;
    const idx = seededRandom(dateStr + key) % list.length;
    tasks[key] = { idx, done: false };
  });
  return tasks;
}

function getLevel() {
  return Math.floor(state.totalOrbs / 30) + 1;
}

function getTarget(ex) {
  const level = getLevel();
  const baseVal = ex.base + (level - 1) * ex.step;
  return state.masterMode ? Math.ceil(baseVal * 1.5) : baseVal;
}

// Sauvegarde locale + Firebase
async function saveState() {
  localStorage.setItem("botw_upgrader_state", JSON.stringify(state));
  if (currentUser && db) {
    try {
      await db.collection("users").doc(currentUser.uid).set(state, { merge: true });
    } catch (e) {
      console.error("Erreur sauvegarde Firestore:", e);
    }
  }
}

function loadLocalState() {
  const raw = localStorage.getItem("botw_upgrader_state");
  if (raw) {
    state = { ...defaultState(), ...JSON.parse(raw) };
  }
  ensureTodayTasks();
}

function ensureTodayTasks() {
  const today = getTodayKey();
  if (state.lastDate !== today || !state.dailyTasks || Object.keys(state.dailyTasks).length === 0) {
    state.lastDate = today;
    state.dailyTasks = generateDailyTasks(today);
    saveState();
  }
}

// Rendu UI
function render() {
  document.getElementById("today-date").textContent = state.lastDate;
  document.getElementById("player-level").textContent = getLevel();
  document.getElementById("total-orbs").textContent = state.totalOrbs;
  document.getElementById("master-mode").checked = !!state.masterMode;

  // Triforce progression (365 jours par fragment, 1095 pour la complète)
  const pieces = state.inventory.triforcePieces;
  const triforceImg = document.getElementById("triforce-img");
  const yearLabel = document.getElementById("year-label");

  if (pieces >= 3) {
    triforceImg.src = "images/Triforce_Full.png";
    yearLabel.textContent = "Triforce Complète ! Légende d'Hyrule";
  } else if (pieces === 2) {
    triforceImg.src = "images/Triforce_Wisdom.png";
    yearLabel.textContent = "Année 3 : Fragment du Courage";
  } else if (pieces === 1) {
    triforceImg.src = "images/Triforce_Power.png";
    yearLabel.textContent = "Année 2 : Fragment de la Sagesse";
  } else {
    triforceImg.src = "images/Triforce_Empty.png";
    yearLabel.textContent = "Année 1 : Fragment de la Force";
  }

  const daysInCurrentYear = Math.min(365, state.totalOrbs % 365);
  const pct = pieces >= 3 ? 100 : (daysInCurrentYear / 365) * 100;
  document.getElementById("triforce-progress").style.width = `${pct}%`;
  document.getElementById("progress-text").textContent = `${daysInCurrentYear} / 365 jours pour le prochain fragment`;

  // Tasks Grid
  const grid = document.getElementById("tasks-grid");
  grid.innerHTML = "";
  Object.keys(CHAMPIONS).forEach((key) => {
    const champ = CHAMPIONS[key];
    const tState = state.dailyTasks[key];
    const ex = champ.exercises[tState.idx];
    const target = getTarget(ex);

    const card = document.createElement("div");
    card.className = `task-card ${tState.done ? "done" : ""}`;
    card.innerHTML = `
      <img class="task-avatar" src="${champ.image}" alt="${champ.name}" />
      <div class="task-body">
        <div class="task-champion" style="color:${champ.color}">${champ.name}</div>
        <div class="task-name">${ex.name}</div>
        <div class="task-target">Objectif : ${target} ${ex.unit}</div>
      </div>
      <button class="btn-sheikah small" ${tState.done ? "disabled" : ""} data-key="${key}">
        ${tState.done ? "Validé" : "Valider"}
      </button>
    `;
    const btn = card.querySelector("button");
    btn.addEventListener("click", () => completeTask(key));
    grid.appendChild(card);
  });

  // Inventory
  const inv = state.inventory;
  Object.keys(inv).forEach((k) => {
    const el = document.getElementById(`cnt-${k}`);
    if (el) el.textContent = inv[k];
  });

  // Exchange buttons
  document.getElementById("ex-spirit").disabled = !(inv.darukOrb >= 1 && inv.miphaOrb >= 1 && inv.revaliOrb >= 1 && inv.urbosaOrb >= 1);
  document.getElementById("ex-heart").disabled = inv.spiritOrb < 4;
  document.getElementById("ex-gem").disabled = inv.hearts < 7;
  document.getElementById("ex-artifact").disabled = inv.gems < 4;
  document.getElementById("ex-triforce").disabled = inv.artifacts < 3;
}

function completeTask(key) {
  if (state.dailyTasks[key].done) return;
  state.dailyTasks[key].done = true;
  const orbKey = CHAMPIONS[key].orbKey;
  state.inventory[orbKey] += 1;
  saveState();
  render();
}

// Actions d'échange
document.getElementById("ex-spirit").addEventListener("click", () => {
  const inv = state.inventory;
  if (inv.darukOrb >= 1 && inv.miphaOrb >= 1 && inv.revaliOrb >= 1 && inv.urbosaOrb >= 1) {
    inv.darukOrb--; inv.miphaOrb--; inv.revaliOrb--; inv.urbosaOrb--;
    inv.spiritOrb++;
    state.totalOrbs++;
    saveState();
    render();
  }
});

document.getElementById("ex-heart").addEventListener("click", () => {
  if (state.inventory.spiritOrb >= 4) {
    state.inventory.spiritOrb -= 4;
    state.inventory.hearts += 1;
    saveState();
    render();
  }
});

document.getElementById("ex-gem").addEventListener("click", () => {
  if (state.inventory.hearts >= 7) {
    state.inventory.hearts -= 7;
    state.inventory.gems += 1;
    saveState();
    render();
  }
});

document.getElementById("ex-artifact").addEventListener("click", () => {
  if (state.inventory.gems >= 4) {
    state.inventory.gems -= 4;
    state.inventory.artifacts += 1;
    saveState();
    render();
  }
});

document.getElementById("ex-triforce").addEventListener("click", () => {
  if (state.inventory.artifacts >= 3) {
    state.inventory.artifacts -= 3;
    state.inventory.triforcePieces += 1;
    saveState();
    render();
  }
});

document.getElementById("master-mode").addEventListener("change", (e) => {
  state.masterMode = e.target.checked;
  saveState();
  render();
});

// Modal Auth Firebase
const authModal = document.getElementById("auth-modal");
const authBtn = document.getElementById("auth-btn");
const logoutBtn = document.getElementById("logout-btn");
const statusText = document.getElementById("auth-status-text");

authBtn.addEventListener("click", () => authModal.classList.remove("hidden"));
document.getElementById("close-modal").addEventListener("click", () => authModal.classList.add("hidden"));

if (auth) {
  auth.onAuthStateChanged(async (user) => {
    currentUser = user;
    if (user) {
      authBtn.textContent = "Compte";
      statusText.textContent = `Connecté : ${user.email}`;
      logoutBtn.classList.remove("hidden");
      const doc = await db.collection("users").doc(user.uid).get();
      if (doc.exists) {
        state = { ...defaultState(), ...doc.data() };
        ensureTodayTasks();
        render();
      } else {
        saveState();
      }
    } else {
      authBtn.textContent = "Connexion";
      statusText.textContent = "Connecte-toi pour synchroniser PC et Android via Firebase.";
      logoutBtn.classList.add("hidden");
    }
  });

  document.getElementById("login-submit").addEventListener("click", async () => {
    const email = document.getElementById("email-input").value;
    const pass = document.getElementById("password-input").value;
    try {
      await auth.signInWithEmailAndPassword(email, pass);
      authModal.classList.add("hidden");
    } catch (e) {
      statusText.textContent = "Erreur : " + e.message;
    }
  });

  document.getElementById("signup-submit").addEventListener("click", async () => {
    const email = document.getElementById("email-input").value;
    const pass = document.getElementById("password-input").value;
    try {
      await auth.createUserWithEmailAndPassword(email, pass);
      authModal.classList.add("hidden");
    } catch (e) {
      statusText.textContent = "Erreur : " + e.message;
    }
  });

  logoutBtn.addEventListener("click", () => auth.signOut());
} else {
  statusText.textContent = "Configure firebase-config.js pour activer la synchro cloud (mode local actif).";
}

// Init
loadLocalState();
render();
