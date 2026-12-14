'use client';

import { useEffect, useState } from 'react';
import { Copy, Share } from 'lucide-react';
import { Accordion, ActionMenu, Button, Chip, Field, FileDrop, Pagination, SlideProgress, StoryCard } from '@sebenarnya/design-system';
import { aboutProcess, articleStatus, articles } from '@/data/content';
import { agencyParts, articleHref, formatDate } from '@/lib/articles';
import { withBase } from '@/lib/basePath';
import { img } from '@/lib/img';

/* "Komponen baharu": the components that replace patterns the website built more than once
   (docs/plan.md › UI library clean-up, group B). Shown here for design review before the pages
   move onto them. */

function Section({ id, title, lead, children }) {
  return (
    <section className="dsg-section" id={id} aria-labelledby={`${id}-title`}>
      <header className="dsg-section__head">
        <h2 className="dsg-section__title" id={`${id}-title`}>{title}</h2>
        {lead && <p className="dsg-section__lead">{lead}</p>}
      </header>
      {children}
    </section>
  );
}

function Group({ title, note, replaces, children }) {
  return (
    <div className="dsg-group">
      <div className="dsg-group__head">
        <h3 className="dsg-group__title">{title}</h3>
        {note && <p className="dsg-group__note">{note}</p>}
        {replaces && <p className="dsg-group__note">Menggantikan: {replaces}</p>}
      </div>
      {children}
    </div>
  );
}

function Demo({ code, dark, block, children, wide }) {
  const stage = ['dsg-demo__stage', dark && 'dsg-demo__stage--dark', block && 'dsg-demo__stage--block'].filter(Boolean).join(' ');
  return (
    <figure className={`dsg-demo${wide ? ' dsg-demo--wide' : ''}`}>
      <div className={stage}>{children}</div>
      {code && <figcaption><code className="dsg-code">{code}</code></figcaption>}
    </figure>
  );
}

const story = (a, sizes) => ({
  href: withBase(articleHref(a)),
  title: a.title,
  image: img(a.image, sizes),
  alt: a.alt,
  verdict: { type: a.status, label: articleStatus[a.status]?.label },
  date: a.date,
  dateLabel: formatDate(a.date),
});

function PaginationDemo() {
  const [page, setPage] = useState(1);
  const [long, setLong] = useState(7);
  return (
    <>
      <Demo code="<Pagination page pageCount={4}>">
        <Pagination page={page} pageCount={4} onPageChange={setPage} label="Contoh penomboran" />
      </Demo>
      <Demo wide code="<Pagination page pageCount={20}>  (telefon: 1 … semasa … akhir)">
        <Pagination page={long} pageCount={20} onPageChange={setLong} label="Contoh penomboran panjang" />
      </Demo>
    </>
  );
}

function ShareDemo() {
  const [copied, setCopied] = useState(false);
  const url = 'https://dm3f.github.io/sebenarnya.my/';
  const enc = encodeURIComponent(url);
  return (
    <Demo code="<ActionMenu label icon items>">
      <ActionMenu
        label="Kongsi"
        icon={Share}
        align="start"
        items={[
          { label: 'WhatsApp', href: `https://wa.me/?text=${enc}`, external: true },
          { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc}`, external: true },
          { label: 'X', href: `https://x.com/intent/post?url=${enc}`, external: true },
          {
            label: 'Salin pautan',
            icon: Copy,
            keepOpen: true,
            done: copied ? 'Pautan disalin' : undefined,
            onSelect: () => { navigator.clipboard?.writeText(url); setCopied(true); },
          },
        ]}
      />
    </Demo>
  );
}

function FileDropDemo() {
  const [file, setFile] = useState(null);
  return (
    <Demo code='<Field group> + <FileDrop file onFile onRemove accept formats>' block>
      <Field label="Tangkapan skrin" group hint="Seret fail ke sini (pilihan).">
        <FileDrop file={file} onFile={(f) => f && setFile(f)} onRemove={() => setFile(null)} accept=".jpg,.jpeg,.png,.pdf" formats="jpg, png, pdf · maksimum 10MB" />
      </Field>
    </Demo>
  );
}

function SlideDemo({ dark, edge }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
  }, []);
  const n = 4;
  return (
    <Demo code={edge ? '<SlideProgress variant="edge">  (hero, jalur WSIS)' : dark ? '<SlideProgress tone="inverse">  (atas foto)' : '<SlideProgress count index onSelect onTogglePlay>'} dark={dark} block>
      <p className="dsg-slide-demo__now" aria-live="polite">Slaid {index + 1} daripada {n}</p>
      <div className={edge ? 'dsg-slide-edge' : undefined}>
        <SlideProgress
          count={n}
          index={index}
          variant={edge ? 'edge' : 'floating'}
          tone={dark ? 'inverse' : 'default'}
          duration={4000}
          playing={playing && !reduce}
          onEnd={() => setIndex((i) => (i + 1) % n)}
          onSelect={(i) => { setIndex(i); setPlaying(false); }}
          onTogglePlay={reduce || edge ? undefined : () => setPlaying((p) => !p)}
        />
      </div>
    </Demo>
  );
}

export default function UiLibraryProposals() {
  const list = [...articles].sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...rest] = list;
  const steps = aboutProcess.steps.map((s) => ({ title: s.title, content: s.text }));

  return (
    <Section
      id="baharu"
      title="Komponen baharu"
      lead="Pola yang dibina lebih daripada sekali di laman web, kini satu komponen setiap satu. Halaman sudah ditukar ke komponen ini; rupa halaman tidak berubah."
    >
      <Group
        title="Pagination (ringkas)"
        note="Petak segi empat atas isian muted; halaman semasa berwarna tinta (bukan merah). Anak panah hanya muncul bila ada halaman untuk dituju. Di telefon hanya halaman pertama, semasa dan akhir."
        replaces="gaya pagination lama (Sebelum / Seterusnya, halaman semasa merah di Artikel)"
      >
        <div className="dsg-demos"><PaginationDemo /></div>
      </Group>

      <Group
        title="Accordion"
        note="Figma 189-4820. Garis rambut antara item; garis item terbuka (dan di bawah tetikus) menjadi tinta. Tambah = terbuka, tolak = tertutup: bar tegak berpusing suku pusingan. Panel terbuka tanpa mengukur tinggi; panel tertutup inert. Kini dipakai: proses di jalur WSIS (Utama)."
        replaces="proses di jalur WSIS (Utama). Peringkat proses dan Peranan (Tentang Kami) serta kumpulan menu telefon kekal: corak lain (stepper, baris foto, pautan + togol)"
      >
        <div className="dsg-demos">
          <Demo code='<Accordion items>  (md, satu terbuka)' block>
            <Accordion items={steps} />
          </Demo>
          <Demo code='<Accordion size="lg" type="multiple">' block>
            <Accordion items={steps.slice(0, 3)} size="lg" type="multiple" defaultValue={[]} />
          </Demo>
        </div>
      </Group>

      <Group
        title="ActionMenu"
        note="Butang yang membuka senarai aksi (bukan pautan navigasi). Permukaan menu yang sama dengan DropdownMenu; anak panah atas/bawah, Home/End dan Escape. Satu asas buka/tutup: usePopover."
        replaces="logik buka/tutup yang berulang: DropdownMenu dan LanguageMenu kini memakai usePopover. Butang Kongsi kekal ShareButton lama sehingga reka bentuknya siap"
      >
        <div className="dsg-demos"><ShareDemo /></div>
      </Group>

      <Group
        title="SlideProgress"
        note="Satu segmen setiap slaid: yang lepas penuh, yang semasa terisi dengan tinta mengikut masa, yang lain kosong. Segmen ialah butang ke slaid itu. Butang jeda wajib bila slaid bergerak sendiri (WCAG 2.2.2). Gerakan dikurangkan: tiada isian bergerak."
        replaces="titik karusel hero dan bar jalur WSIS, kini varian edge (satu garis melekat di tepi foto)"
      >
        <div className="dsg-demos">
          <SlideDemo />
          <SlideDemo dark />
          <SlideDemo edge />
        </div>
      </Group>

      <Group
        title="StoryCard"
        note="Satu cerita semakan fakta dalam tiga bentuk. Seluruh cerita ialah satu sasaran klik; cincin fokus pada cerita. Tajuk maksimum 2 baris di telefon."
        replaces="kad Artikel dan terkait, cerita utama dan baris ringkas di Utama (kini semua StoryCard)"
      >
        <div className="dsg-demos">
          <Demo code='<StoryCard variant="card">' block>
            <StoryCard {...story(rest[0], '(max-width: 600px) 100vw, 400px')} />
          </Demo>
          <Demo code='<StoryCard variant="lead" source summary>' block>
            <StoryCard
              variant="lead"
              {...story(lead, '(max-width: 600px) 100vw, 600px')}
              source={agencyParts(lead.agency.name).short}
              summary={lead.lead}
            />
          </Demo>
          <Demo code='<StoryCard variant="row">' block wide>
            <ol className="dsg-story-rows">
              {rest.slice(1, 4).map((a) => (
                <li key={a.slug}><StoryCard variant="row" {...story(a, '160px')} /></li>
              ))}
            </ol>
          </Demo>
        </div>
      </Group>
      <Group
        title="Dipindah dari halaman ke library"
        note="Rupa tidak berubah (screenshot sama piksel demi piksel). Sebelum ini ditulis di global.css di luar komponen."
        replaces="kotak muat naik borang Lapor (claim-drop), butang outline footer gelap (site-footer__cta-outline), chip cadangan AIFA yang berbalut"
      >
        <div className="dsg-demos">
          <FileDropDemo />
          <Demo code='<Button variant="outline-inverse">' dark>
            <Button variant="media">Salur Kepada Kami</Button>
            <Button variant="outline-inverse">Semak Artikel</Button>
          </Demo>
          <Demo code="<Chip wrap>" block>
            <Chip wrap>Adakah mesej tentang bantuan tunai melalui WhatsApp itu benar atau palsu?</Chip>
          </Demo>
        </div>
      </Group>
    </Section>
  );
}
