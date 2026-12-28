// Thème clair/sombre : chargé dans <head> pour éviter un flash clair à l'ouverture
(() => {
    const racine = document.documentElement;
    let choix = null;
    try { choix = localStorage.getItem("theme"); } catch (e) { }
    // Sans choix enregistré, on suit le réglage de l'appareil
    const sombre = choix ? choix === "sombre" : matchMedia("(prefers-color-scheme: dark)").matches;
    racine.dataset.theme = sombre ? "sombre" : "clair";

    // Icônes du bouton, en SVG (elles suivent la couleur du texte)
    const icone = dessin =>
        `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dessin}</svg>`;
    const soleil = icone('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
    const lune = icone('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>');

    document.addEventListener("DOMContentLoaded", () => {
        const bouton = document.getElementById("theme");
        const afficher = () => {
            const actif = racine.dataset.theme === "sombre";
            bouton.innerHTML = actif ? soleil : lune;
            bouton.setAttribute("aria-label", actif ? "Passer en mode clair" : "Passer en mode sombre");
        };
        bouton.onclick = () => {
            const changer = () => {
                racine.dataset.theme = racine.dataset.theme === "sombre" ? "clair" : "sombre";
                try { localStorage.setItem("theme", racine.dataset.theme); } catch (e) { }
                afficher();
            };
            // Navigateur ancien ou animations réduites : changement immédiat
            if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
                changer();
                return;
            }
            // Cercle qui part du centre du bouton et couvre tout l'écran
            const r = bouton.getBoundingClientRect();
            const x = r.left + r.width / 2, y = r.top + r.height / 2;
            const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            document.startViewTransition(changer).ready.then(() => {
                racine.animate(
                    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${rayon}px at ${x}px ${y}px)`] },
                    { duration: 700, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
                );
            });
        };
        afficher();
    });
})();