import { siteConfig } from '@/config/site'
import { studios } from '@/config/studios'
import Link from 'next/link'
import TokyoClock from '@/components/motion/TokyoClock'

const sitemap = [
  { n: 'Home', h: '/' },
  { n: 'Methodology', h: '/#methodology' },
  { n: 'Service', h: '/#service-flow' },
  { n: 'Price', h: '/#pricing' },
  { n: 'Profile', h: '/#profile' },
  { n: 'Contact', h: '/#contact' },
]

const journal = [
  { n: 'Blog', h: '/blog' },
  { n: 'Training Method', h: '/blog/category/training' },
  { n: 'Performance Meal', h: '/blog/category/nutrition' },
  { n: 'Mind & Lifestyle', h: '/blog/category/lifestyle' },
]

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="relative bg-breeze-100 text-deep overflow-hidden">
      <div className="px-5 md:px-10 pt-10 md:pt-16">
        <section aria-labelledby="footer-studios-title" className="grid gap-8 border-t border-deep/15 py-10 lg:grid-cols-[1fr_1.25fr] lg:py-16">
          <div>
            <h2 id="footer-studios-title" className="text-2xl font-bold tracking-tight md:text-4xl">恵比寿・半蔵門の店舗案内</h2>
            <nav aria-label="初回セッションのご案内" className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              <Link href="/#contact" className="inline-flex min-h-11 items-center bg-deep px-4 text-white transition-colors hover:bg-navy-500">
                初回の相談・お申し込み <span aria-hidden="true" className="ml-2">↗</span>
              </Link>
              <Link href="/#first-session-faq" className="inline-flex min-h-11 items-center underline underline-offset-4">初回FAQ</Link>
            </nav>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {studios.map((studio) => (
              <div key={studio.slug} className="flex flex-col items-start border border-deep/15 bg-white/60 p-5">
                <h3 className="font-bold">{studio.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">東京都{studio.addressLocality}{studio.streetAddress}</p>
                <a
                  href={studio.map}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${studio.name}の地図を開く`}
                  className="mt-auto inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                >
                  地図を開く <span aria-hidden="true" className="ml-1">↗</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 md:grid-cols-12 gap-y-14 gap-x-6 pb-12 md:pb-16 border-b border-deep/10">
          <div className="col-span-2 md:col-span-5">
            <p className="font-outfit text-[10px] font-semibold tracking-[0.4em] uppercase text-deep/50 mb-6">Philosophy</p>
            <p className="palt text-2xl md:text-3xl font-bold leading-snug tracking-tight">
              「しなきゃ」を
              <br />
              「したい！」に変える。
            </p>
          </div>

          <FooterList title="Index" items={sitemap} className="md:col-span-2 md:col-start-7" />
          <FooterList title="Blog" items={journal} className="md:col-span-2" />

          <div className="col-span-2 md:col-span-3 md:col-start-10 lg:col-span-2 lg:col-start-11 space-y-6 text-sm">
            <a href={`mailto:${siteConfig.contact.email}`} className="link-underline inline-block font-outfit text-breeze-600">
              {siteConfig.contact.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-4 py-8 font-outfit text-[10px] font-semibold tracking-[0.3em] uppercase text-deep/50">
          <p>© {year} Junya Ishihara Personal Training</p>
          <p>
            Tokyo <TokyoClock /> JST
          </p>
          <Link href="/privacy" className="hover:text-breeze-600 transition-colors">
            Privacy Policy
          </Link>
        </div>
      </div>

      <div className="select-none pointer-events-none px-3 md:px-6 -mb-[2.2vw]" aria-hidden="true">
        <p className="footer-wordmark font-outfit font-black uppercase leading-[0.8] tracking-[-0.06em] whitespace-nowrap text-center">
          Junya Ishihara
        </p>
      </div>
    </footer>
  )
}

function FooterList({ title, items, className = '' }: { title: string; items: { n: string; h: string }[]; className?: string }) {
  return (
    <div className={className}>
      <p className="font-outfit text-[10px] font-semibold tracking-[0.4em] uppercase text-deep/50 mb-6">{title}</p>
      <ul className="space-y-3">
        {items.map((l) => (
          <li key={l.h}>
            <Link href={l.h} className="link-underline font-outfit text-sm text-deep/80 hover:text-breeze-600 transition-colors">
              {l.n}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Footer
