/* ============================================================
   Commun à toutes les pages : réglages du mariage, connexion Supabase,
   outils, ornements.

   TOUT CE QUI EST PROPRE À VOTRE MARIAGE SE RÈGLE ICI, dans CONFIG :
   prénoms, date, lieu et projet Supabase. Le reste du site s'en sert
   (monogramme, titres, textes, compte à rebours, jours du programme).

   La clé "anon / publishable" de Supabase est publique par conception :
   ce que chacun peut lire ou écrire est décidé par les règles en base
   (supabase/schema.sql). Ne mettez JAMAIS ici la clé "service_role".
   ============================================================ */
const CONFIG = {
  /* --- Les mariés --- */
  PRENOM_1: 'Camille',
  PRENOM_2: 'Sacha',
  /* --- Le jour J --- */
  DATE_ISO: '2027-06-12',        // AAAA-MM-JJ
  HEURE: '16:30',                // heure de la cérémonie (pour le compte à rebours)
  LIEU: 'Nom-du-Village',        // affiché en pied de page et sur les affiches
  /* --- Supabase (Project Settings > API) --- */
  SUPABASE_URL: 'https://VOTRE-PROJET.supabase.co',
  SUPABASE_ANON_KEY: 'VOTRE-CLE-ANON',
  BUCKET_SOUVENIRS: 'noce-souvenirs',
  BUCKET_PLANS: 'noce-plans'
};
/* Valeurs déduites des réglages ci-dessus (rien à modifier). */
(function(){
  const j = new Date(CONFIG.DATE_ISO + 'T12:00');
  const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
  CONFIG.COUPLE = `${CONFIG.PRENOM_1} & ${CONFIG.PRENOM_2}`;                 // « Camille & Sacha »
  CONFIG.COUPLE_ET = `${CONFIG.PRENOM_1} et ${CONFIG.PRENOM_2}`;             // « Camille et Sacha »
  CONFIG.INITIALES = [CONFIG.PRENOM_1.charAt(0).toUpperCase(), CONFIG.PRENOM_2.charAt(0).toUpperCase()];
  CONFIG.DATE_LONGUE = maj(j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));   // « Samedi 12 juin 2027 »
  CONFIG.JOUR_MOIS = j.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });                                           // « 12 juin »
  CONFIG.DATE_COURTE = CONFIG.DATE_ISO.split('-').reverse().join('.');       // « 12.06.2027 »
  CONFIG.SLUG = (CONFIG.PRENOM_1 + '-' + CONFIG.PRENOM_2).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
})();
/* « de Camille », « d'Élise » : élision devant une voyelle ou un h. */
function de(nom){ return (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(nom) ? 'd\u2019' : 'de ') + nom; }
/* Monogramme : les deux initiales autour de l'esperluette dorée (à placer dans un élément .monogramme). */
function monogramme(){ return `${CONFIG.INITIALES[0]}<span class="et">&amp;</span>${CONFIG.INITIALES[1]}`; }
/* Textes des pages : {{COUPLE}}, {{COUPLE_ET}}, {{PRENOM_1}}, {{PRENOM_2}}, {{DATE_LONGUE}}, {{JOUR_MOIS}}, {{DATE_COURTE}}
   et {{LIEU}} sont remplacés par les réglages ; <… data-monogramme> reçoit le monogramme ; le titre de l'onglet
   « Notre mariage » devient le nom des mariés. Fait dès le chargement de ce fichier (placé en fin de page). */
function appliquerConfig(racine = document.body){
  const rempl = t => t.replace(/\{\{([A-Z_0-9]+)\}\}/g, (m, k) => typeof CONFIG[k] === 'string' ? CONFIG[k] : m);
  const tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode()); ) if (n.nodeValue.includes('{{') && !n.parentElement.closest('script,style')) n.nodeValue = rempl(n.nodeValue);
  for (const el of racine.querySelectorAll('[data-sous],[data-titre],[placeholder]')) for (const a of ['data-sous', 'data-titre', 'placeholder']) { const v = el.getAttribute(a); if (v && v.includes('{{')) el.setAttribute(a, rempl(v)); }
  for (const el of racine.querySelectorAll('[data-monogramme]')) el.innerHTML = monogramme();
}
document.title = document.title.replace('Notre mariage', CONFIG.COUPLE);
if (document.body) appliquerConfig();

const CONFIGURE = !CONFIG.SUPABASE_URL.includes('VOTRE-PROJET');
const sb = (CONFIGURE && window.supabase) ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY) : null;
/* Tant que Supabase n'est pas renseigné, les pages s'affichent mais rien ne s'enregistre : on le dit clairement. */
if (!CONFIGURE && document.body) document.body.insertAdjacentHTML('afterbegin', '<p role="alert" style="position:sticky;top:0;z-index:99999;margin:0;padding:10px 16px;background:#7a1f2b;color:#fff;font:15px/1.4 system-ui,sans-serif;text-align:center">Site de démonstration : la base de données n’est pas encore configurée, rien ne sera enregistré. Renseignez <code>SUPABASE_URL</code> et <code>SUPABASE_ANON_KEY</code> dans <code>assets/commun.js</code> (voir le README).</p>');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function echap(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function taille(o){ return o < 1048576 ? (o/1024).toFixed(0) + ' Ko' : o < 1073741824 ? (o/1048576).toFixed(1) + ' Mo' : (o/1073741824).toFixed(2) + ' Go'; }
function sansAccent(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function uuid(){ return crypto.randomUUID ? crypto.randomUUID() : ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)); }
function uid(){ return uuid().slice(0, 12); }
function telecharger(blob, nom){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

function toast(txt, ms = 2200){
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = txt; t.classList.add('vu'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('vu'), ms);
}

/* ---------- Versions réduites des photos ----------
   Fabriquées une fois pour toutes au moment du dépôt (dans le navigateur de l'invité) et rangées
   à côté de l'original sous apercus/<largeur>/<chemin>.jpg. La projection et l'administration les
   lisent telles quelles : plus besoin de la transformation d'images de Supabase (facturée par photo). */
const APERCUS = { MINI: 400, GRAND: 1600 };
function cheminApercu(chemin, largeur){ return `apercus/${largeur}/${chemin}.jpg`; }
function apercuPossible(type){ return /^image\//.test(type || '') && !/gif|svg/i.test(type); }
async function reduireImage(fichier, largeur, qualite){
  const bmp = await createImageBitmap(fichier, { imageOrientation: 'from-image' });   // respecte l'orientation EXIF
  const r = Math.min(1, largeur / bmp.width), w = Math.round(bmp.width * r), h = Math.round(bmp.height * r);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  return new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('encodage impossible')), 'image/jpeg', qualite));
}
async function deposerApercus(client, fichier, chemin){
  if (!apercuPossible(fichier.type)) return;
  for (const [largeur, qualite] of [[APERCUS.GRAND, 0.82], [APERCUS.MINI, 0.7]]) {
    const b = await reduireImage(fichier, largeur, qualite);
    const { error } = await client.storage.from(CONFIG.BUCKET_SOUVENIRS).upload(cheminApercu(chemin, largeur), b, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: true });
    if (error) throw error;
  }
}

/* URL absolue d'une page du site, pour partager un lien ou un QR code. */
function urlSite(chemin){ const base = location.href.replace(/[^/]*([?#].*)?$/, ''); return new URL(chemin, base).href; }

/* ---------- Pages organisateurs ----------
   Pas de mot de passe : l'accès repose sur des liens distincts, donnés seulement à la famille.
   Chaque page organisateur porte le même bandeau, avec la zone « publication » toujours à droite. */

/* bandeauOrga(el, { titre, publication }) : publication = { type:'interrupteur', actif, libelle, onChange }
   ou { type:'etat', texte, lien, lienTexte } */
function bandeauOrga(el, o){
  el.className = 'bandeau-orga';
  let pub = '';
  if (o.publication && o.publication.type === 'interrupteur') {
    pub = `<label class="publier" title="${echap(o.publication.aide || '')}"><span class="lib">${echap(o.publication.libelle)}</span><input type="checkbox" id="bandeau-publier" ${o.publication.actif ? 'checked' : ''}><span class="interrupteur"></span><span class="etat">${o.publication.actif ? 'Publié' : 'Non publié'}</span></label>`;
  } else if (o.publication) {
    pub = `<span class="pub-etat"><span class="lib">${echap(o.publication.libelle || 'Publication')}</span><b id="bandeau-pub-texte">${echap(o.publication.texte || '')}</b>${o.publication.lien ? `<a class="btn petit or" href="${o.publication.lien}" target="_blank" rel="noopener">${echap(o.publication.lienTexte || 'Voir la page des invités')}</a>` : ''}</span>`;
  }
  el.innerHTML = `<a class="retour" href="${BASE_ASSETS}../" title="Retour à l'accueil"><span class="monogramme">${monogramme()}</span></a>
    <span class="titre-bandeau">${echap(o.titre)}</span><span class="actions-bandeau">${o.actions || ''}</span><span class="espace"></span>${pub}`;
  const c = el.querySelector('#bandeau-publier');
  if (c && o.publication.onChange) c.onchange = () => { o.publication.onChange(c.checked, v => { c.checked = v; el.querySelector('.etat').textContent = v ? 'Publié' : 'Non publié'; }); };
}
function majBandeauPub(texte){ const b = $('#bandeau-pub-texte'); if (b) b.textContent = texte; }

/* ---------- Réglages de publication (table noce_reglages) ---------- */
async function reglage(cle, defaut = false){
  if (!sb) return defaut;
  const { data } = await sb.from('noce_reglages').select('valeur').eq('cle', cle).maybeSingle();
  return data ? data.valeur : defaut;
}
async function definirReglage(cle, valeur){
  const { error } = await sb.from('noce_reglages').upsert({ cle, valeur, updated_at: new Date().toISOString() });
  if (error) { toast('Enregistrement impossible : ' + error.message, 4000); return false; }
  return true;
}
/* Interrupteur de publication standard du bandeau : lit le réglage, l'enregistre, confirme à la publication. */
async function publicationReglage(cle, libelle, aide, question){
  const actif = await reglage(cle, false);
  return { type: 'interrupteur', libelle, aide, actif, onChange: async (v, retablir) => {
    if (v && question && !confirm(question)) { retablir(false); return; }
    const ok = await definirReglage(cle, v);
    if (!ok) { retablir(!v); return; }
    retablir(v); toast(v ? `${libelle} : publié` : `${libelle} : non publié`, 2500);
  } };
}

/* Motifs du faire-part : <img> détourées (assets/motifs/*.png). `base` = chemin relatif vers assets/. */
const BASE_ASSETS = (document.currentScript && document.currentScript.src.replace(/commun\.js.*$/, '')) || 'assets/';
function motif(nom, cls = '', style = ''){ return `<img class="motif ${cls}" style="${style}" src="${BASE_ASSETS}motifs/${nom}.png" alt="" draggable="false" decoding="async">`; }

/* Colonnes latérales (grands écrans) : les deux panneaux du faire-part ouvert, de part et d'autre du contenu. */
function colonnesCote(){
  // les grands panneaux ne sont chargés que si l'écran est assez large pour les afficher
  const poser = () => { if ($('.cote') || !matchMedia('(min-width:980px)').matches) return; document.body.insertAdjacentHTML('afterbegin', `<div class="cote gauche" aria-hidden="true">${motif('panneau-gauche')}</div><div class="cote droite" aria-hidden="true">${motif('panneau-droit')}</div>`); };
  poser(); matchMedia('(min-width:980px)').addEventListener('change', poser);

}

/* En-tête commun des pages invités : <header class="entete-site" data-titre="…" data-sous="…"> */
function enteteSite(el){
  el.classList.add('carte-papier', 'cadre');
  el.innerHTML = `${motif('motif-a', 'orn a')}${motif('couv-droite-haut', 'orn b')}${motif('coin-bas-gauche', 'orn c').replace('alt=""', 'alt="" onerror="this.remove()"')}
    <p class="capitales">Notre mariage</p>
    <div class="monogramme">${monogramme()}</div>
    <p class="capitales" style="letter-spacing:.3em">${CONFIG.DATE_COURTE}</p>
    <div class="filet-or"><span>✦</span></div>
    <h1>${echap(el.dataset.titre || '')}</h1>
    ${el.dataset.sous ? `<p class="sous">${el.dataset.sous}</p>` : ''}
    <span class="ruban-coin" aria-hidden="true"><svg viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg">
      <path d="M152 128 C 120 160, 96 200, 70 250 L 112 250 L 100 232 C 124 196, 146 164, 166 136 Z" fill="#1b2652"/>
      <path d="M168 128 C 196 150, 232 170, 268 180 L 274 212 L 246 204 C 216 190, 186 168, 162 142 Z" fill="#1b2652"/>
      <path d="M158 122 C 110 70, 30 74, 26 118 C 22 164, 96 170, 158 128 Z" fill="#1b2652"/><path d="M152 122 C 110 92, 56 94, 48 118 C 56 146, 112 146, 150 124" fill="none" stroke="#0f1838" stroke-opacity=".45" stroke-width="4"/>
      <path d="M162 122 C 206 60, 300 66, 298 112 C 296 160, 214 172, 162 128 Z" fill="#1b2652"/><path d="M168 122 C 210 90, 268 90, 276 112 C 268 142, 212 146, 170 124" fill="none" stroke="#0f1838" stroke-opacity=".45" stroke-width="4"/>
      <path d="M136 104 C 148 98, 172 98, 184 104 C 194 118, 194 136, 184 148 C 170 156, 150 156, 136 148 C 126 136, 126 118, 136 104 Z" fill="#141d4a"/>
    </svg></span>`;
}
document.addEventListener('DOMContentLoaded', () => { $$('header.entete-site').forEach(enteteSite); if (document.body.dataset.cotes !== 'non') colonnesCote(); });

function piedBleu(){
  return `${motif('pied-gauche', 'blanc orn a')}${motif('pied-droit', 'blanc orn b')}
    <div class="monogramme">${monogramme()}</div>
    <p class="capitales">${echap(CONFIG.DATE_LONGUE)} · ${echap(CONFIG.LIEU)}</p>`;
}

/* Compteur de visiteurs uniques d'une page invités (identifiant anonyme gardé sur l'appareil) */
async function compterVisite(page){
  if (!sb) return;
  try {
    let id = localStorage.getItem('noce_visiteur');
    if (!id) { id = uuid(); localStorage.setItem('noce_visiteur', id); }
    await sb.from('noce_visites').insert({ page, visiteur: id });   // doublon ignoré (clé primaire)
  } catch {}
}

/* QR code (bibliothèque qrcodejs chargée par la page) */
function qrDans(el, texte, taille = 160, fond = '#ffffff'){
  el.innerHTML = '';
  if (!window.QRCode) { el.textContent = texte; return; }
  new QRCode(el, { text: texte, width: taille, height: taille, colorDark: '#1b2652', colorLight: fond, correctLevel: QRCode.CorrectLevel.M });
}
