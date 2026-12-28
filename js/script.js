const organisation_name = "Nathy Events"

// Numéro WhatsApp, indicatif compris, sans + ni espaces
const NUMERO = "237699569726";
// Construit un lien WhatsApp avec un message prérempli
const lien = t => "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(t);

// Bouton flottant
const msg = `Bonjour ${organisation_name}, j'aimerais soloiciter vos services !`
document.getElementById("wa").href = lien(`${msg} ${organisation_name}`);

// Menu mobile : ouvre ou ferme, et se ferme après un clic sur un lien
const menu = document.getElementById("menu"), nav = document.getElementById("nav");
const basculer = o => { nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", o); };
menu.onclick = () => basculer(!nav.classList.contains("open"));
nav.onclick = () => basculer(false);
// Formulaire : compose le message puis ouvre WhatsApp (le visiteur confirme l’envoi)
document.getElementById("devis").onsubmit = e => {
  e.preventDefault();
  const d = new FormData(e.target);
  // Une entrée du tableau = une ligne du message ("" = ligne vide, *texte* = gras sur WhatsApp)
  const message = [
    `Bonjour ${organisation_name},`,
    "",
    `*Nom :* ${d.get("nom")}`,
    `*Offre :* ${d.get("offre")}`,
    "*Besoin :*",
    d.get("besoin"),
    "",
    "Merci."
  ].join("\n");
  window.open(lien(message, "_blank", "noopener"));
};
