import { useState } from 'react';
import type { ReactNode } from 'react';
import { Inbox, Trash2, Truck, Wrench } from 'lucide-react';
import tailwindConfig from '../../tailwind.config.js';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import { Drawer } from '@/components/ui/Drawer';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingPanel, Spinner } from '@/components/ui/Spinner';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { StatGrid } from '@/components/ui/StatGrid';
import { DeadlineBadge } from '@/components/ui/DeadlineBadge';
import { AlertLevelBadge, MissionStatusBadge, VehicleStatusBadge } from '@/components/ui/StatusBadge';
import { ScoreBadge } from '@/components/ui/ScoreBadge';
import { toast } from '@/store/toastStore';
import { DAY_COLORS, DONUT_PALETTE, SERIES_PALETTE } from '@/lib/chartColors';

/**
 * Guide visuel du design system : jetons, composants et variantes, rendus avec le vrai code de
 * l'application (donc toujours a jour). Accessible a /design-system, hors menu.
 * Ce guide est destine aux developpeurs : il n'est volontairement pas traduit.
 */

const colors = tailwindConfig.theme.extend.colors;

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
      {intro && <p className="mt-1 max-w-3xl text-sm text-slate-500 dark:text-slate-400">{intro}</p>}
      <div className="mt-4 space-y-6">{children}</div>
    </section>
  );
}

function Demo({ title, children, code }: { title: string; children: ReactNode; code?: string }) {
  return (
    <div className="card-padded">
      <h3 className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">{title}</h3>
      {children}
      {code && (
        <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 px-4 py-3 text-xs leading-relaxed text-slate-100">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}

function Swatch({ name, hex, usage }: { name: string; hex: string; usage?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-9 w-9 shrink-0 rounded-lg ring-1 ring-inset ring-black/10" style={{ backgroundColor: hex }} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{name}</p>
        <p className="tabular text-xs text-slate-500 dark:text-slate-400">{hex}</p>
        {usage && <p className="text-xs text-slate-400 dark:text-slate-500">{usage}</p>}
      </div>
    </div>
  );
}

function TokenGroup({ title, group, usages = {} }: { title: string; group: Record<string, string>; usages?: Record<string, string> }) {
  return (
    <Demo title={title}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(group).map(([shade, hex]) => (
          <Swatch key={shade} name={shade === 'DEFAULT' ? title : `${title}-${shade}`} hex={hex} usage={usages[shade]} />
        ))}
      </div>
    </Demo>
  );
}

function Palette({ title, list }: { title: string; list: string[] }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
      <div className="flex flex-wrap gap-2">
        {list.map((hex, i) => (
          <span key={`${hex}-${i}`} title={hex} className="h-8 w-8 rounded-lg ring-1 ring-inset ring-black/10" style={{ backgroundColor: hex }} />
        ))}
      </div>
    </div>
  );
}

const SECTIONS = [
  ['tokens', 'Jetons'], ['buttons', 'Boutons'], ['fields', 'Champs'], ['badges', 'Badges'],
  ['dialogs', 'Dialogues'], ['feedback', 'Retours'], ['cards', 'Cartes'], ['charts', 'Graphiques'],
] as const;

const TONES: BadgeTone[] = ['success', 'warning', 'danger', 'info', 'neutral', 'indigo', 'cyan'];

export function DesignSystemPage() {
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-12 pb-16">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Design system</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500 dark:text-slate-400">
          Jetons, composants et variantes de SOGECO Fleet. Cette page utilise les vrais composants : basculez en
          mode sombre pour vérifier chaque variante. Les jetons sont définis dans <code>tailwind.config.js</code> et
          lus par <code>src/lib/chartColors.ts</code> pour les graphiques et les cartes.
        </p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="btn-ghost px-3 py-1.5 text-xs">{label}</a>
          ))}
        </nav>
      </header>

      <Section id="tokens" title="Jetons" intro="Les couleurs ont un rôle, pas seulement une teinte : utiliser success, warning, danger et info pour un état, accent pour la marque.">
        <TokenGroup title="accent" group={colors.accent} usages={{ DEFAULT: 'Action principale, focus', hover: 'Survol', soft: 'Fond doux' }} />
        <TokenGroup title="success" group={colors.success} usages={{ DEFAULT: 'Anneaux, points', soft: 'Fond', strong: 'Texte', light: 'Texte en thème sombre' }} />
        <TokenGroup title="warning" group={colors.warning} usages={{ DEFAULT: 'Anneaux, points', soft: 'Fond', strong: 'Texte', light: 'Texte en thème sombre' }} />
        <TokenGroup title="danger" group={colors.danger} usages={{ DEFAULT: 'Anneaux, points', soft: 'Fond', strong: 'Texte', light: 'Texte en thème sombre' }} />
        <TokenGroup title="info" group={colors.info} usages={{ DEFAULT: 'Anneaux, points', soft: 'Fond', strong: 'Texte', light: 'Texte en thème sombre' }} />
        <TokenGroup title="status" group={colors.status} usages={{ moving: 'Camion en mouvement', idle: 'À l’arrêt', alert: 'Alerte, panne', offline: 'Hors ligne', maintenance: 'En maintenance' }} />
        <TokenGroup title="surface" group={colors.surface} usages={{ DEFAULT: 'Cartes', muted: 'Fond d’application', border: 'Bordures, grille' }} />
        <TokenGroup title="navy" group={colors.navy} usages={{ 900: 'Barre latérale' }} />
        <TokenGroup title="chart" group={colors.chart} />

        <Demo title="Typographie et ombres">
          <div className="space-y-2">
            <p className="text-2xl font-semibold">Titre de page — 24 px / semibold</p>
            <p className="text-lg font-semibold">Titre de section — 18 px / semibold</p>
            <p className="text-sm">Texte courant — 14 px (<code>text-sm</code>), police Inter</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Texte d’aide — 12 px (<code>text-xs</code>)</p>
            <p className="tabular text-sm">Chiffres alignés : 1 234 567 FCFA · 98,5 km (<code>.tabular</code>)</p>
            <p className="font-mono text-sm">Police mono : CE-1234-AB</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-4">
            <div className="card-padded text-sm">shadow-card</div>
            <div className="rounded-xl bg-white p-5 text-sm shadow-panel dark:bg-slate-900">shadow-panel</div>
          </div>
        </Demo>
      </Section>

      <Section id="buttons" title="Boutons" intro="Variantes primary, ghost et danger ; tailles sm et md. type=&quot;button&quot; par défaut. loading désactive le bouton et affiche un indicateur.">
        <Demo
          title="Variantes et tailles"
          code={`<Button variant="primary" size="md" icon={<Truck size={16} />}>Enregistrer</Button>\n<Button variant="danger" loading>Supprimer</Button>`}
        >
          <div className="space-y-4">
            {(['md', 'sm'] as const).map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-3">
                <span className="w-8 text-xs text-slate-400">{size}</span>
                <Button size={size}>Primaire</Button>
                <Button size={size} variant="ghost">Secondaire</Button>
                <Button size={size} variant="danger" icon={<Trash2 size={size === 'sm' ? 14 : 16} />}>Supprimer</Button>
              </div>
            ))}
          </div>
        </Demo>
        <Demo title="États">
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>Désactivé</Button>
            <Button loading>Chargement</Button>
            <Button variant="ghost" loading>Chargement</Button>
            <Button variant="danger" loading>Chargement</Button>
          </div>
        </Demo>
      </Section>

      <Section id="fields" title="Champs" intro="Field relie libellé, aide et erreur au champ (id, aria-invalid, aria-describedby). Input et Select transmettent leur ref : ils se branchent tels quels sur register de react-hook-form.">
        <Demo
          title="Field + Input / Select"
          code={`<Field label="Immatriculation" error={errors.plate?.message} hint="Format CE-1234-AB" required>\n  {(c) => <Input {...c} {...register('plate', { required: true })} />}\n</Field>`}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Normal" hint="Texte d’aide sous le champ">{(c) => <Input {...c} placeholder="Saisir…" />}</Field>
            <Field label="Obligatoire" required>{(c) => <Input {...c} placeholder="Saisir…" />}</Field>
            <Field label="Avec erreur" error="Ce champ est obligatoire">{(c) => <Input {...c} defaultValue="valeur" />}</Field>
            <Field label="Désactivé">{(c) => <Input {...c} disabled defaultValue="Non modifiable" />}</Field>
            <Field label="Liste déroulante">
              {(c) => (
                <Select {...c} placeholder="Sélectionner…">
                  <option value="1">Douala</option>
                  <option value="2">Yaoundé</option>
                  <option value="3">Bafoussam</option>
                </Select>
              )}
            </Field>
            <Field label="Liste en erreur" error="Choisissez une ville">
              {(c) => <Select {...c} placeholder="Sélectionner…"><option value="1">Douala</option></Select>}
            </Field>
          </div>
        </Demo>
      </Section>

      <Section id="badges" title="Badges" intro="Badge est la base unique : chaque badge métier se contente d’associer un état à une teinte. Le point animé (live) signale un état en cours.">
        <Demo title="Teintes" code={`<Badge tone="success">Valide</Badge>\n<Badge tone="info" live>En cours</Badge>`}>
          <div className="flex flex-wrap gap-3">
            {TONES.map((tone) => <Badge key={tone} tone={tone}>{tone}</Badge>)}
            <Badge tone="info" live>info · live</Badge>
            <Badge tone="danger" live>danger · live</Badge>
          </div>
        </Demo>
        <Demo title="Badges métier">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              {(['DISPONIBLE', 'EN_MISSION', 'EN_MAINTENANCE', 'EN_PANNE', 'HORS_SERVICE'] as const).map((s) => <VehicleStatusBadge key={s} status={s} />)}
            </div>
            <div className="flex flex-wrap gap-3">
              {(['EN_ATTENTE', 'EN_COURS', 'TERMINEE', 'ANNULEE'] as const).map((s) => <MissionStatusBadge key={s} status={s} />)}
            </div>
            <div className="flex flex-wrap gap-3">
              {(['CRITIQUE', 'IMPORTANT', 'MINEUR', 'INFORMATION'] as const).map((l) => <AlertLevelBadge key={l} level={l} />)}
            </div>
            <div className="flex flex-wrap gap-3">
              {(['VALIDE', 'A_RENOUVELER', 'EXPIRE', 'SANS_ECHEANCE'] as const).map((s) => <DeadlineBadge key={s} status={s} />)}
            </div>
            <div className="flex flex-wrap gap-3">
              <ScoreBadge score={92} ratingClass="EXCELLENT" />
              <ScoreBadge score={76} ratingClass="BON" />
              <ScoreBadge score={58} ratingClass="MOYEN" />
              <ScoreBadge score={31} ratingClass="FAIBLE" />
            </div>
          </div>
        </Demo>
      </Section>

      <Section id="dialogs" title="Dialogues" intro="Drawer pour un formulaire ou une fiche de détail ; Modal pour une confirmation ou une saisie courte. Les deux : Échap ferme, Tab reste dans le dialogue, le focus revient à l’élément d’origine.">
        <Demo
          title="Drawer et Modal"
          code={`<Modal open={open} onClose={close} title="Supprimer ce camion ?" description="Action irréversible."\n  footer={<><Button variant="ghost" onClick={close}>Annuler</Button><Button variant="danger">Supprimer</Button></>} />`}
        >
          <div className="flex flex-wrap gap-3">
            <Button variant="ghost" onClick={() => setDrawer(true)}>Ouvrir un Drawer</Button>
            <Button variant="ghost" onClick={() => setModal(true)}>Ouvrir une Modal</Button>
          </div>
        </Demo>
        <Drawer open={drawer} onClose={() => setDrawer(false)} title="Exemple de tiroir" subtitle="Drawer">
          <div className="space-y-4">
            <Field label="Nom">{(c) => <Input {...c} />}</Field>
            <Button fullWidth onClick={() => setDrawer(false)}>Enregistrer</Button>
          </div>
        </Drawer>
        <Modal
          open={modal}
          onClose={() => setModal(false)}
          title="Supprimer ce camion ?"
          description="Cette action est irréversible."
          footer={
            <>
              <Button variant="ghost" onClick={() => setModal(false)}>Annuler</Button>
              <Button variant="danger" onClick={() => setModal(false)}>Supprimer</Button>
            </>
          }
        />
      </Section>

      <Section id="feedback" title="Retours" intro="Toast pour une confirmation passagère (annoncée aux lecteurs d’écran), Skeleton pour la forme d’un contenu à venir, EmptyState pour dire quoi faire quand il n’y a rien.">
        <Demo title="Toasts" code={`toast.success('Camion enregistré');`}>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" variant="ghost" onClick={() => toast.success('Camion enregistré')}>Succès</Button>
            <Button size="sm" variant="ghost" onClick={() => toast.error('Impossible d’enregistrer')}>Erreur</Button>
            <Button size="sm" variant="ghost" onClick={() => toast.info('Synchronisation en cours')}>Info</Button>
          </div>
        </Demo>
        <Demo title="Chargement">
          <div className="space-y-4">
            <div className="flex items-center gap-3"><Spinner /><span className="text-sm text-slate-500">Spinner</span></div>
            <div className="space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></div>
            <LoadingPanel />
          </div>
        </Demo>
        <Demo title="État vide">
          <EmptyState icon={Inbox} title="Aucune mission" action="Créez une mission pour la voir apparaître ici." />
        </Demo>
      </Section>

      <Section id="cards" title="Cartes" intro="card / card-padded : panneaux translucides (effet verre). StatCard pour les indicateurs, à placer dans un StatGrid.">
        <StatGrid>
          <StatCard label="Camions actifs" value="42" icon={Truck} accent="blue" hint="Sur 48" />
          <StatCard label="Disponibilité" value="87,5 %" icon={Truck} accent="green" variation={3.2} />
          <StatCard label="Coût carburant" value="1,2 M FCFA" icon={Wrench} accent="amber" variation={-4.1} lowerIsBetter />
          <StatCard label="Pannes" value="3" icon={Wrench} accent="red" variation={50} lowerIsBetter />
        </StatGrid>
      </Section>

      <Section id="charts" title="Graphiques et cartes" intro="Recharts et OpenLayers reçoivent des codes couleur : tout vient de src/lib/chartColors.ts (CHART, SERIES_PALETTE, DONUT_PALETTE, DAY_COLORS, GRID_STROKE, AXIS_TICK).">
        <Demo title="Palettes">
          <div className="space-y-4">
            <Palette title="SERIES_PALETTE — comparer des entités (villes, camions)" list={SERIES_PALETTE} />
            <Palette title="DONUT_PALETTE — parts d’un anneau" list={DONUT_PALETTE} />
            <Palette title="DAY_COLORS — lundi à dimanche sur la carte" list={DAY_COLORS} />
          </div>
        </Demo>
      </Section>
    </div>
  );
}
