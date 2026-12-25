import { cookies } from "next/headers";
import { AgendaSection } from "@/components/AgendaSection";
import { DailyMissions } from "@/components/DailyMissions";
import { DailyQuoteCard } from "@/components/DailyQuoteCard";
import { DashboardStats } from "@/components/DashboardStats";
import { HeroActions } from "@/components/HeroActions";
import { LoginView } from "@/components/LoginView";
import { LogoutButton } from "@/components/LogoutButton";
import { PlanProvider } from "@/components/PlanProvider";
import { ProspectMessage } from "@/components/ProspectMessage";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TodayLabel } from "@/components/TodayLabel";
import { WeeklyMetrics } from "@/components/WeeklyMetrics";
import { LEVELS, ROADMAP_PHASES, ROUTINE_BLOCKS } from "@/data/plan-data";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = await verifySessionToken(token);

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <PlanProvider>
      <div className="wrap">
        <header className="site-header">
          <div className="brand">
            <div className="logo" aria-hidden="true">
              🌿
            </div>
            <div>
              <div className="eyebrow">Programme personnel · 365 jours</div>
              <h1>PLAN GÉNÉRAL</h1>
            </div>
          </div>
          <div className="header-right">
            <TodayLabel />
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>

        <section className="hero">
          <div className="eyebrow">
            ⚡ Discipline &amp; Élan · 365 jours d&apos;action
          </div>
          <h2>
            Faire grandir tes projets.
            <br />
            <span className="hero-accent">Chaque jour compte.</span>
          </h2>
          <p>
            Installe-toi avec ton café, prends soin de tes projets comme de tes
            plantes et avance un peu chaque jour : apprendre, créer, trouver des
            clients et construire une activité solide. Avance un jour après
            l’autre : les petites actions répétées font la différence.
          </p>
          <HeroActions />
        </section>

        <main className="grid">
          <DashboardStats />
          <DailyQuoteCard />

          <AgendaSection />

          <DailyMissions />

          <section className="card span-4" aria-label="Ta routine">
            <h3>⏱️ Ta routine</h3>
            <p className="sub">Le rythme de référence</p>
            {ROUTINE_BLOCKS.map((block) => (
              <div className="phase" key={block.title}>
                <h4>
                  {block.duration} · {block.title}
                </h4>
                <p>{block.description}</p>
              </div>
            ))}
            <p className="tiny">
              Si tu travailles à temps plein, répartis ces blocs le soir et le
              week-end. La régularité prime sur l’épuisement.
            </p>
          </section>

          <section
            className="card span-12"
            id="roadmap"
            aria-label="Feuille de route 365 jours"
          >
            <h3>🌱 Feuille de route — 365 jours</h3>
            <p className="sub">
              Des étapes concrètes. Les objectifs sont des cibles de pilotage,
              jamais des revenus garantis.
            </p>
            <div className="grid" style={{ marginTop: 0 }}>
              {ROADMAP_PHASES.map((phase) => (
                <article className="card roadmap-card span-6" key={phase.tag}>
                  <span className="tag">{phase.tag}</span>
                  <h3 style={{ marginTop: "8px" }}>{phase.title}</h3>
                  <ul className="clean">
                    {phase.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="card span-6" aria-label="Offre de départ">
            <h3>🌷 Offre de départ à tester</h3>
            <p className="sub">
              Prix indicatifs à valider avec le marché et ton temps de
              production.
            </p>
            <div className="phase">
              <h4>Pack découverte · 150 €</h4>
              <p>
                4 vidéos courtes, sous-titres, montage dynamique, délai convenu
                et nombre de retours défini.
              </p>
            </div>
            <div className="phase">
              <h4>Offre récurrente · 300 €/mois</h4>
              <p>
                Exemple : 8 vidéos mensuelles. Ajuster le prix selon la
                complexité, les retours et le temps réel.
              </p>
            </div>
            <p className="tiny">
              Exemple de calcul : 6 clients × 300 € = 1 800 € de chiffre
              d’affaires mensuel, avant cotisations, impôts, frais et
              rémunération. Ce n’est pas un revenu net ni une garantie.
            </p>
          </section>

          <ProspectMessage />

          <WeeklyMetrics />

          <section className="card span-4" aria-label="Niveaux">
            <h3>🌼 Niveaux</h3>
            <p className="sub">
              Chaque palier célèbre la constance, pas la perfection.
            </p>
            {LEVELS.map((lvl) => (
              <div className="phase" key={lvl.level}>
                <h4>
                  Niveau {lvl.level} · {lvl.name}
                </h4>
                <p>
                  {lvl.rangeLabel} — {lvl.description}
                </p>
              </div>
            ))}
            <div className="reward">
              <strong>Règle anti-abandon</strong>
              <br />
              <span className="tiny">
                Si tu rates une journée, ne cherche pas à tout rattraper.
                Reprends simplement à la prochaine session.
              </span>
            </div>
          </section>

          <section className="card span-12" aria-label="Le guide complet">
            <h3>🌿 Le guide complet — les règles à garder en tête</h3>

            <details open>
              <summary>Les cinq règles non négociables</summary>
              <ol>
                <li>
                  Pas de dispersion : garde cette activité comme projet
                  principal pendant la période de test, sauf preuve concrète que
                  la demande n’existe pas.
                </li>
                <li>
                  Pas de consommation passive : chaque tutoriel doit déboucher
                  sur un exercice.
                </li>
                <li>
                  Prospection régulière : contacte des prospects chaque jour
                  ouvré et fais les relances prévues.
                </li>
                <li>
                  Mesure hebdomadaire : décide à partir des chiffres et retours,
                  pas seulement de la motivation.
                </li>
                <li>
                  Régularité durable : préfère un rythme tenable pendant un an à
                  une semaine d’effort extrême.
                </li>
              </ol>
            </details>

            <details>
              <summary>Gestion de l’argent</summary>
              <ul>
                <li>Sépare les dépenses personnelles et professionnelles.</li>
                <li>
                  Mets de côté les sommes nécessaires aux cotisations et
                  impôts.
                </li>
                <li>
                  Constitue progressivement une épargne de précaution.
                </li>
                <li>
                  Évite les dépenses de prestige, les dettes inutiles et les
                  formations coûteuses avant d’avoir validé la demande.
                </li>
                <li>
                  Quand ta situation est stabilisée, étudie des placements
                  diversifiés adaptés à ton horizon et à ton risque. Aucun
                  rendement n’est garanti.
                </li>
              </ul>
            </details>

            <details>
              <summary>Formalités et sérieux professionnel en France</summary>
              <p>
                Avant de facturer, vérifie le statut adapté et les formalités
                applicables. La micro-entreprise peut convenir à certaines
                prestations, mais les conditions et obligations doivent être
                vérifiées sur les sites officiels.
              </p>
              <ul>
                <li>
                  <a
                    className="guide-link"
                    href="https://formalites.entreprises.gouv.fr/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Guichet unique des formalités des entreprises
                  </a>
                </li>
                <li>
                  <a
                    className="guide-link"
                    href="https://www.service-public.fr/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Service-Public.fr
                  </a>
                </li>
              </ul>
              <p>
                Définis le périmètre de la prestation par écrit. Vérifie les
                droits sur les images, musiques, polices et éléments
                graphiques. Obtiens les autorisations nécessaires pour utiliser
                le travail dans ton portfolio.
              </p>
            </details>

            <details>
              <summary>Outils de départ — versions gratuites possibles</summary>
              <ul>
                <li>
                  <a
                    className="guide-link"
                    href="https://www.capcut.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    CapCut
                  </a>{" "}
                  : montage vidéo. Certaines fonctions sont payantes.
                </li>
                <li>
                  <a
                    className="guide-link"
                    href="https://www.canva.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Canva
                  </a>{" "}
                  : visuels et présentations. Certaines ressources sont réservées
                  aux offres payantes.
                </li>
                <li>
                  <a
                    className="guide-link"
                    href="https://www.notion.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Notion
                  </a>{" "}
                  : organisation et suivi. Une offre gratuite existe.
                </li>
              </ul>
              <p>
                Commence avec les versions gratuites. N’achète un abonnement que
                si une fonction payante répond à un besoin réel.
              </p>
            </details>

            <details>
              <summary>Ce que cette stratégie ne promet pas</summary>
              <p>
                Ce plan ne garantit ni client, ni chiffre d’affaires, ni
                richesse en douze mois. Les cibles sont des repères. Vérifie la
                demande, calcule le temps passé, adapte tes prix et protège ta
                situation personnelle. Si la prospection ne fonctionne pas,
                améliore ton offre avant d’augmenter les dépenses.
              </p>
            </details>
          </section>
        </main>

        <footer className="site-footer">
          PLAN GÉNÉRAL · Tes données restent dans le stockage local de ce
          navigateur. Exporte régulièrement une sauvegarde.
        </footer>
      </div>
    </PlanProvider>
  );
}
