// Partage des souvenirs (photos, vidéos) avec un proche, sans compte.
// Le lien contient un jeton ; seul son empreinte SHA-256 est ici. Sans le bon jeton, rien n'est renvoyé.
// Renvoie la liste des fichiers visibles avec des liens signés valables quelques heures.
import { createClient } from "jsr:@supabase/supabase-js@2";

// Pour créer un lien de partage :
//   1. inventer un jeton long et imprévisible :   openssl rand -hex 24
//   2. calculer son empreinte :                   printf '%s' 'LE-JETON' | shasum -a 256
//   3. ajouter ci-dessous   "empreinte": "date limite",   puis redéployer la fonction
//   4. donner le lien   https://votre-site/souvenirs/partage.html#LE-JETON
// Le jeton lui-même ne doit figurer nulle part dans le dépôt.
const JETONS: Record<string, string> = {
  // empreinte SHA-256 du jeton -> date limite (incluse), au format AAAA-MM-JJ
  // "0000000000000000000000000000000000000000000000000000000000000000": "2027-12-31",
};
const BUCKET = "noce-souvenirs";
const DUREE = 6 * 3600; // validité des liens signés, en secondes

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, s = 200) =>
  new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

async function sha256(t: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let jeton = "";
  try { jeton = String((await req.json()).jeton || ""); } catch { /* corps vide */ }
  const limite = JETONS[await sha256(jeton)];
  if (!jeton || !limite) return json({ erreur: "Lien inconnu." }, 403);
  if (new Date().toISOString().slice(0, 10) > limite) return json({ erreur: "Ce lien a expiré." }, 410);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: envois, error } = await sb
    .from("noce_envois")
    .select("id, created_at, invite_nom, visible, noce_fichiers(chemin, nom_original, taille, type_mime, visible, created_at)")
    .eq("visible", true)
    .order("created_at");
  if (error) return json({ erreur: error.message }, 500);

  const fichiers = envois.flatMap((e: any) =>
    (e.noce_fichiers || [])
      .filter((f: any) => f.visible !== false)
      .sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))
      .map((f: any) => ({ envoi: e.created_at, invite: e.invite_nom || "", ...f }))
  );
  const chemins = fichiers.map((f: any) => f.chemin);
  const apercus = fichiers.map((f: any) => `apercus/400/${f.chemin}.jpg`);
  const signer = async (liste: string[]) => {
    const r: Record<string, string> = {};
    for (let i = 0; i < liste.length; i += 500) {
      const { data } = await sb.storage.from(BUCKET).createSignedUrls(liste.slice(i, i + 500), DUREE);
      for (const d of data || []) if (d.signedUrl && !d.error) r[d.path!] = d.signedUrl;
    }
    return r;
  };
  const [urls, minis] = await Promise.all([signer(chemins), signer(apercus)]);

  return json({
    limite,
    fichiers: fichiers
      .filter((f: any) => urls[f.chemin])
      .map((f: any) => ({
        nom: f.nom_original || f.chemin.split("/").pop(),
        taille: f.taille,
        type: f.type_mime,
        invite: f.invite,
        envoi: f.envoi,
        url: urls[f.chemin],
        mini: minis[`apercus/400/${f.chemin}.jpg`] || null,
      })),
  });
});
