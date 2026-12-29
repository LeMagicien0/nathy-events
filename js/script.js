const organisation_name = "Nathy Events"

// Numéro WhatsApp, indicatif compris, sans + ni espaces
const NUMERO = "237699569726";
// Construit un lien WhatsApp avec un message prérempli
const lien = t => "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(t);

// Bouton flottant
const msg = `Bonjour ${organisation_name}, j'aimerais solliciter vos services !`;
document.getElementById("wa").href = lien(msg);

// Menu mobile : ouvre ou ferme, et se ferme après un clic sur un lien
const menu = document.getElementById("menu"), nav = document.getElementById("nav");
const basculer = o => { nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", o); };
menu.onclick = () => basculer(!nav.classList.contains("open"));
nav.onclick = () => basculer(false);
// Formulaire : compose le message puis ouvre WhatsApp (le visiteur confirme l’envoi)
// Champs propres à chaque offre : [titre, type, choix éventuels]
const CHAMPS = {
  "Pâtisserie": [
    ["Type", "select", ["Gâteau d’anniversaire", "Pièce montée", "Petits fours", "Autre"]],
    ["Nombre de parts", "number"],
    ["Date de retrait", "date"]
  ],
  "Service traiteur": [
    ["Événement", "select", ["Mariage", "Anniversaire", "Baptême", "Entreprise", "Autre"]],
    ["Nombre de personnes", "number"],
    ["Date de l’événement", "date"],
    ["Lieu", "text"]
  ],
  "Atelier formation": [
    ["Thème", "select", ["Pâtisserie", "Traiteur", "Jus de fruits"]],
    ["Niveau", "select", ["Débutant", "Intermédiaire", "Avancé"]],
    ["Participants", "number"]
  ],
  "Boissons": [
    ["Parfum", "select", ["Ananas-gingembre", "Bissap", "Baobab", "Mangue", "Assortiment"]],
    ["Format", "select", ["Bidon 10 L", "Bidon 5 L", "Bouteille 1,5 L", "Bouteille 1 L", "Bouteille 0,5 L"].reverse()],
    ["Quantité", "number"],
    ["Date de livraison", "date"],
    ["Lieu", "text"]
  ]
};

// Une image par type de commande, affichée dans la popup
const IMAGES = {
  "Pâtisserie": "images/illustrations/patisserie.svg",
  "Service traiteur": "images/illustrations/traiteur.svg",
  "Atelier formation": "images/illustrations/formation.svg",
  "Boissons": "images/illustrations/boissons.svg"
};


const form = document.getElementById("devis");
const champs = document.createElement("div");
champs.id = "champs";
form.elements.offre.closest("label").after(champs);

// Met à jour l'illustration de la popup selon l'offre (recherche à chaque appel :
// l'image n'existe qu'après la création de la popup)
const afficherImage = offre => {
  const el = document.getElementById("popup-image");
  if (!el) return;
  el.src = IMAGES[offre] || "images/contact.svg"; // image par défaut
  el.alt = offre || "";
  el.classList.remove("glisse");   // relance l'animation
  void el.offsetWidth;             // force le recalcul CSS
  el.classList.add("glisse");
};

// Reconstruit les champs selon l'offre choisie
function afficherChamps() {
  champs.replaceChildren(...(CHAMPS[form.elements.offre.value] || []).map(([titre, type, choix]) => {
    const label = document.createElement("label");
    const champ = document.createElement(type === "select" ? "select" : "input");
    if (type === "select") champ.append(...choix.map(c => new Option(c)));
    else champ.type = type;
    if (type === "number") champ.min = 1;
    if (type === "date") champ.min = new Date().toLocaleDateString("en-CA"); // pas de date passée
    champ.dataset.titre = titre;
    label.append(titre, champ);
    return label;
  }));
  afficherImage(form.elements.offre.value);
}
form.elements.offre.addEventListener("change", afficherChamps);
afficherChamps();

// Envoi : compose le message puis ouvre WhatsApp
form.onsubmit = e => {
  e.preventDefault();
  const d = new FormData(form);
  const details = [...champs.querySelectorAll("input,select")].map(c => {
    const valeur = c.type === "date" ? c.value.split("-").reverse().join("/") : c.value;
    return `*${c.dataset.titre} :* ${valeur || "à préciser"}`;
  });
  const message = [
    `Bonjour ${organisation_name},`, "",
    `*Nom :* ${d.get("nom")}`,
    `*Offre :* ${d.get("offre")}`,
    ...details,
    d.get("besoin")?.trim() ? ("*Besoin :*", d.get("besoin"), "") : "",
    "\n", "Merci."
  ].join("\n");
  window.open(lien(message), "_blank", "noopener");
};

// Apparition des éléments quand ils entrent à l'écran
if ("IntersectionObserver" in window) {
  const observateur = new IntersectionObserver(entrees => {
    entrees.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.animationDelay = i * 0.1 + "s"; // effet en cascade
      e.target.classList.replace("cache", "apparait");
      observateur.unobserve(e.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll("section:not(.hero) h2, article, .gal .ph, #apropos p, #devis, .illustration")
    .forEach(el => { el.classList.add("cache"); observateur.observe(el); });
}


// Fenêtre popup du formulaire, créée une seule fois
const popup = document.createElement("dialog");
popup.id = "popup";
popup.setAttribute("aria-labelledby", "popup-titre");
popup.innerHTML = `
  <div class="popup-entete">
    <button type="button" class="fermer" aria-label="Fermer">✕</button>
  </div>
  <div class="popup-corps">
    <h2 id="popup-titre">Votre commande</h2>
    <!-- Illustration affichée sur grand écran : 800 × 900 px -->
    <img class="popup-image" id="popup-image" src="images/contact.svg" alt="" width="800" height="900">
  </div>`;

document.body.append(popup);
popup.querySelector(".fermer").onclick = () => popup.close();

// Le même formulaire est déplacé dans la popup, puis remis à sa place
const formulaire = document.getElementById("devis");
const repere = document.createComment("place du formulaire");
formulaire.before(repere);
popup.addEventListener("close", () => repere.after(formulaire));
formulaire.addEventListener("submit", () => popup.close()); // ferme après l'envoi

// Bouton « Commander » sur chaque carte d'offre
document.querySelectorAll(".offres article").forEach(carte => {
  const offre = carte.querySelector("h3").textContent.trim();
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "btn commander";
  bouton.textContent = offre === "Atelier formation" ? "S’inscrire" : "Commander";
  bouton.onclick = () => {
    formulaire.elements.offre.value = offre;
    formulaire.elements.offre.dispatchEvent(new Event("change")); // met à jour les champs
    formulaire.classList.remove("cache", "apparait"); // évite un formulaire invisible
    popup.querySelector(".popup-corps").append(formulaire);

    popup.showModal();
  };
  carte.querySelector(".txt").append(bouton);
});