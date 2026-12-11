/* =========================================================
   PORTFOLIO — Script principal
   ========================================================= */

/* ---------- 1. TES INFOS PERSO (modifie ici, ça se met à jour partout) ---------- */
const MES_INFOS = {
  nom: "Yohann Ondongo Okagna",              // ex : "Jean Mabiala"
  nomCourt: "YOHANN",         // affiché dans le logo
  email: "ondongookagna@gmail.com"
};

document.querySelectorAll("[data-nom]").forEach(el => el.textContent = MES_INFOS.nom);
document.querySelectorAll("[data-nom-court]").forEach(el => el.textContent = MES_INFOS.nomCourt);
document.querySelectorAll("[data-email]").forEach(el => el.href = "mailto:" + MES_INFOS.email);
document.getElementById("annee").textContent = new Date().getFullYear();


/* ---------- 2. CIEL ÉTOILÉ (canvas) ---------- */
const canvas = document.getElementById("ciel");
const ctx = canvas.getContext("2d");
let etoiles = [];

function creerEtoiles() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const nombre = Math.floor((canvas.width * canvas.height) / 6000);
  etoiles = Array.from({ length: nombre }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    rayon: Math.random() * 1.3 + 0.2,
    vitesse: Math.random() * 0.02 + 0.005,
    phase: Math.random() * Math.PI * 2
  }));
}

function dessinerCiel(temps) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const e of etoiles) {
    // Chaque étoile scintille à son propre rythme
    const opacite = 0.35 + Math.sin(temps * e.vitesse * 0.1 + e.phase) * 0.35 + 0.3;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.rayon, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(230, 233, 245, ${opacite})`;
    ctx.fill();
  }
  requestAnimationFrame(dessinerCiel);
}

creerEtoiles();
window.addEventListener("resize", creerEtoiles);
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  requestAnimationFrame(dessinerCiel);
} else {
  dessinerCiel(0);
}


/* ---------- 3. EFFET MACHINE À ÉCRIRE ---------- */
const mots = ["web.", "mobiles.", "utiles.", "pour s'amuser.", "avec de l'IA."];
const zoneTexte = document.getElementById("typing");
let indexMot = 0, indexLettre = 0, efface = false;

function ecrire() {
  const mot = mots[indexMot];
  zoneTexte.textContent = mot.slice(0, indexLettre);

  if (!efface && indexLettre < mot.length) {
    indexLettre++;
    setTimeout(ecrire, 90);
  } else if (!efface) {
    efface = true;
    setTimeout(ecrire, 1600); // pause quand le mot est complet
  } else if (indexLettre > 0) {
    indexLettre--;
    setTimeout(ecrire, 45);
  } else {
    efface = false;
    indexMot = (indexMot + 1) % mots.length;
    setTimeout(ecrire, 300);
  }
}
ecrire();


/* ---------- 4. NAVIGATION ---------- */
const nav = document.querySelector(".nav");
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");

// Fond de la nav quand on défile
window.addEventListener("scroll", () => {
  nav.classList.toggle("defile", window.scrollY > 30);
});

// Menu mobile
burger.addEventListener("click", () => {
  const ouvert = menu.classList.toggle("ouvert");
  burger.classList.toggle("ouvert", ouvert);
  burger.setAttribute("aria-expanded", ouvert);
});
menu.querySelectorAll("a").forEach(lien => lien.addEventListener("click", () => {
  menu.classList.remove("ouvert");
  burger.classList.remove("ouvert");
  burger.setAttribute("aria-expanded", false);
}));

// Lien actif selon la section visible
const sections = document.querySelectorAll("main section[id]");
const liensNav = menu.querySelectorAll("a:not(.btn)");
const observateurSections = new IntersectionObserver(entrees => {
  entrees.forEach(entree => {
    if (entree.isIntersecting) {
      liensNav.forEach(l => l.classList.toggle("actif", l.getAttribute("href") === "#" + entree.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => observateurSections.observe(s));


/* ---------- 5. APPARITION AU SCROLL ---------- */
const observateurRevele = new IntersectionObserver(entrees => {
  entrees.forEach(entree => {
    if (entree.isIntersecting) {
      entree.target.classList.add("visible");
      observateurRevele.unobserve(entree.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".revele").forEach(el => observateurRevele.observe(el));


/* ---------- 6. COMPTEURS ANIMÉS ---------- */
document.querySelectorAll("[data-compteur]").forEach(el => {
  const cible = Number(el.dataset.compteur);
  let valeur = 0;
  const intervalle = setInterval(() => {
    valeur++;
    el.textContent = valeur;
    if (valeur >= cible) clearInterval(intervalle);
  }, 120);
});


/* ---------- 7. FILTRE DES PROJETS ---------- */
const boutonsFiltre = document.querySelectorAll(".filtre");
const projets = document.querySelectorAll(".projet");

boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");

    const filtre = bouton.dataset.filtre;
    projets.forEach(projet => {
      const categories = projet.dataset.categories.split(" ");
      const afficher = filtre === "tous" || categories.includes(filtre);
      projet.classList.toggle("cache", !afficher);
      if (afficher) projet.classList.add("visible");
    });
  });
});

// Halo lumineux qui suit la souris sur les cartes
projets.forEach(carte => {
  carte.addEventListener("mousemove", e => {
    const zone = carte.getBoundingClientRect();
    carte.style.setProperty("--x", `${e.clientX - zone.left}px`);
    carte.style.setProperty("--y", `${e.clientY - zone.top}px`);
  });
});


/* ---------- 8. FORMULAIRE DE CONTACT ---------- */
// Pas de serveur : on vérifie les champs puis on ouvre la messagerie de l'utilisateur.
const formulaire = document.getElementById("formulaire");
const retour = document.getElementById("retour");

formulaire.addEventListener("submit", e => {
  e.preventDefault();
  const champs = ["nom", "email", "message"].map(id => document.getElementById(id));
  let valide = true;

  champs.forEach(champ => {
    const ok = champ.value.trim() !== "" && (champ.type !== "email" || /^\S+@\S+\.\S+$/.test(champ.value));
    champ.parentElement.classList.toggle("erreur", !ok);
    if (!ok) valide = false;
  });

  if (!valide) {
    retour.textContent = "Merci de remplir correctement tous les champs.";
    retour.className = "formulaire__retour ko";
    return;
  }

  const [nom, email, message] = champs.map(c => c.value.trim());
  const sujet = encodeURIComponent(`Contact portfolio — ${nom}`);
  const corps = encodeURIComponent(`${message}\n\n— ${nom} (${email})`);
  window.location.href = `mailto:${MES_INFOS.email}?subject=${sujet}&body=${corps}`;

  retour.textContent = "Ta messagerie va s'ouvrir avec le message prêt à envoyer ✦";
  retour.className = "formulaire__retour ok";
  formulaire.reset();
});
