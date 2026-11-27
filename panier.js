const CLE_PANIER = "caswell_music_panier";

function lirePanier() {
    try {
        return JSON.parse(localStorage.getItem(CLE_PANIER)) || [];
    } catch {
        return [];
    }
}

function sauvegarderPanier(panier) {
    localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
    mettreAJourAffichagePanier();
}

function nettoyerPrixFCFA(textePrix) {
    const chiffres = textePrix.replace(/[^\d]/g, "");
    return Number(chiffres) || 0;
}

function formaterFCFA(montant) {
    return montant.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}

function ajouterAuPanier(nom, prixUnitaire, image) {
    const panier = lirePanier();
    const existant = panier.find((item) => item.nom === nom);

    if (existant) {
        existant.quantite += 1;
    } else {
        panier.push({
            nom,
            prix: prixUnitaire,
            image: image || "",
            quantite: 1
        });
    }
    sauvegarderPanier(panier);
}

function changerQuantite(index, delta) {
    const panier = lirePanier();
    if (!panier[index]) return;

    panier[index].quantite += delta;
    if (panier[index].quantite <= 0) {
        panier.splice(index, 1);
    }
    sauvegarderPanier(panier);
}

function supprimerArticle(index) {
    const panier = lirePanier();
    panier.splice(index, 1);
    sauvegarderPanier(panier);
}

function viderPanier() {
    sauvegarderPanier([]);
}

function injecterInterfacePanier() {
    // Ajoute le bouton Panier dans la navbar si absent
    const navList = document.querySelector(".navbar-nav");
    if (navList && !document.getElementById("btn-ouvrir-panier")) {
        const li = document.createElement("li");
        li.className = "nav-item ms-lg-2";
        li.innerHTML = `
            <button id="btn-ouvrir-panier" class="btn btn-outline-light btn-sm mt-1 mt-lg-0" type="button" data-bs-toggle="offcanvas" data-bs-target="#tiroirPanier">
                Panier (<span id="compteur-panier">0</span>)
            </button>
        `;
        navList.appendChild(li);
    }

    // Ajoute le tiroir latéral Bootstrap si absent
    if (!document.getElementById("tiroirPanier")) {
        const tiroir = document.createElement("div");
        tiroir.innerHTML = `
            <div class="offcanvas offcanvas-end text-bg-dark" tabindex="-1" id="tiroirPanier" aria-labelledby="titreTiroirPanier">
                <div class="offcanvas-header border-bottom border-secondary">
                    <h5 class="offcanvas-title" id="titreTiroirPanier">Mon Panier — Caswell Music</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Fermer"></button>
                </div>
                <div class="offcanvas-body d-flex flex-column justify-content-between">
                    <div id="liste-articles-panier" class="overflow-auto pe-1"></div>
                    <div class="border-top border-secondary pt-3 mt-3">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <strong>Total :</strong>
                            <strong id="total-panier" class="fs-5">0 FCFA</strong>
                        </div>
                        <div class="d-grid gap-2">
                            <button id="btn-valider-commande" type="button" class="btn btn-primary">Commander</button>
                            <button id="btn-vider-panier" type="button" class="btn btn-outline-secondary btn-sm">Vider le panier</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(tiroir.firstElementChild);

        document.getElementById("btn-vider-panier")?.addEventListener("click", viderPanier);
        document.getElementById("btn-valider-commande")?.addEventListener("click", () => {
            const panier = lirePanier();
            if (panier.length === 0) {
                alert("Votre panier est vide.");
                return;
            }
            const total = panier.reduce((somme, item) => somme + item.prix * item.quantite, 0);
            alert("Merci pour votre commande chez Caswell Music ! Total : " + formaterFCFA(total));
            viderPanier();
        });
    }
}

function mettreAJourAffichagePanier() {
    const panier = lirePanier();
    const totalArticles = panier.reduce((somme, item) => somme + item.quantite, 0);
    const totalFCFA = panier.reduce((somme, item) => somme + item.prix * item.quantite, 0);

    const compteur = document.getElementById("compteur-panier");
    if (compteur) compteur.textContent = totalArticles;

    const totalEl = document.getElementById("total-panier");
    if (totalEl) totalEl.textContent = formaterFCFA(totalFCFA);

    const listeEl = document.getElementById("liste-articles-panier");
    if (!listeEl) return;

    if (panier.length === 0) {
        listeEl.innerHTML = `<p class="text-secondary text-center my-4">Votre panier est vide.</p>`;
        return;
    }

    listeEl.innerHTML = panier.map((item, index) => `
        <div class="d-flex align-items-center justify-content-between gap-2 border-bottom border-secondary py-2">
            <div class="d-flex align-items-center gap-2" style="min-width: 0;">
                ${item.image ? `<img src="${item.image}" alt="${item.nom}" style="width: 48px; height: 48px; object-fit: contain; background: #fff; border-radius: 4px; padding: 2px;">` : ""}
                <div class="text-truncate">
                    <div class="fw-semibold small text-truncate">${item.nom}</div>
                    <div class="small text-info">${formaterFCFA(item.prix)}</div>
                </div>
            </div>
            <div class="d-flex align-items-center gap-1 flex-shrink-0">
                <button type="button" class="btn btn-sm btn-outline-light px-2 py-0" onclick="changerQuantite(${index}, -1)">-</button>
                <span class="px-1 small">${item.quantite}</span>
                <button type="button" class="btn btn-sm btn-outline-light px-2 py-0" onclick="changerQuantite(${index}, 1)">+</button>
                <button type="button" class="btn btn-sm btn-outline-danger px-2 py-0 ms-1" onclick="supprimerArticle(${index})" title="Supprimer">×</button>
            </div>
        </div>
    `).join("");
}

function connecterBoutonsAchat() {
    const boutons = document.querySelectorAll(".btn-ajouter-panier");
    boutons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const carte = btn.closest(".card");
            if (!carte) return;

            const titre = carte.querySelector(".card-title")?.textContent.trim() || "Produit";
            const prixTexte = carte.querySelector(".prix-produit")?.textContent.trim() || "0";
            const image = carte.querySelector("img")?.getAttribute("src") || "";
            const prix = nettoyerPrixFCFA(prixTexte);

            ajouterAuPanier(titre, prix, image);

            // Ouvre automatiquement le tiroir panier après clic
            const tiroirEl = document.getElementById("tiroirPanier");
            if (tiroirEl && window.bootstrap) {
                const instance = bootstrap.Offcanvas.getOrCreateInstance(tiroirEl);
                instance.show();
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    injecterInterfacePanier();
    connecterBoutonsAchat();
    mettreAJourAffichagePanier();
});