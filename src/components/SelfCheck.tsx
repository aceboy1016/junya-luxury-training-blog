'use client'

import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '@/config/site'
import { event } from '@/lib/gtag'

/* ──────────────────────────────────────────
   30秒セルフチェック
   質問・タイプ・文言はここだけで変更できる。
   医療的な診断ではなく、トレーニングの方向性を知るための目安。
   ────────────────────────────────────────── */

type Axis = 'pain' | 'posture' | 'stamina' | 'habit' | 'performance'

const AXES: { key: Axis; label: string }[] = [
  { key: 'pain', label: '痛み・こり' },
  { key: 'posture', label: '姿勢' },
  { key: 'stamina', label: '体力' },
  { key: 'habit', label: '習慣づくり' },
  { key: 'performance', label: 'パフォーマンス' },
]

const QUESTIONS: { q: string; axis: Axis }[] = [
  { q: '朝起きたとき、腰や背中が重いと感じる', axis: 'pain' },
  { q: '肩や首のこりが、なかなか取れない', axis: 'pain' },
  { q: '1日のうち、6時間以上座っている', axis: 'posture' },
  { q: '写真や鏡に映った姿勢が気になる', axis: 'posture' },
  { q: '階段や坂道で、すぐに息が上がる', axis: 'stamina' },
  { q: '運動を始めても、3か月続かなかったことがある', axis: 'habit' },
  { q: 'スポーツや趣味のパフォーマンスを上げたい', axis: 'performance' },
]

const CHOICES = [
  { label: 'よくある', score: 2 },
  { label: 'ときどき', score: 1 },
  { label: 'ない', score: 0 },
]

type ResultType = Axis | 'keep'

const RESULTS: Record<ResultType, { name: string; lead: string; steps: string[]; course: string }> = {
  pain: {
    name: 'まず「整える」タイプ',
    lead: '痛みや重さがあるまま鍛えると、かばう動きがくせになりがちです。最初に可動域と姿勢を整えて、マイナスをゼロに戻すところから始めましょう。',
    steps: ['痛みやこりの原因になっている動きのくせを確認', '呼吸と姿勢のリセットで、身体を動かしやすい状態に', '負担の少ない動きから、少しずつ強化'],
    course: '90分（トレーニング＋コンディショニング）',
  },
  posture: {
    name: '姿勢リセットタイプ',
    lead: '座る時間が長いと、背中や股関節が固まり、姿勢が崩れやすくなります。固まった部分をほぐし、正しく支える筋肉を目覚めさせるのが近道です。',
    steps: ['立ち姿勢と座り姿勢をチェック', '胸まわりと股関節の動きを取り戻す', '日常でできる、姿勢を保つ習慣づくり'],
    course: '60分 または 90分',
  },
  stamina: {
    name: '体力の土台づくりタイプ',
    lead: 'いきなりハードな運動は必要ありません。息が上がりにくい身体は、正しい呼吸と、全身を大きく使う動きの積み重ねでつくれます。',
    steps: ['今の体力と呼吸の状態を確認', '全身を使う基本の動きを習得', '無理のない負荷で、少しずつ持久力アップ'],
    course: '60分',
  },
  habit: {
    name: '続ける仕組みタイプ',
    lead: '続かなかったのは、意志が弱いからではありません。最初の2週間で「変わった」と実感できる設計にすれば、運動は自然と「したい！」に変わります。',
    steps: ['生活リズムに合う、無理のない頻度を決める', '早い段階で変化を実感できるメニュー', '記録と振り返りで、続ける手応えをつくる'],
    course: '60分',
  },
  performance: {
    name: 'パフォーマンス向上タイプ',
    lead: '競技や趣味の動きを分析し、出力が上がる身体の使い方を身につけましょう。コンディションを整えることが、ケガの予防にもつながります。',
    steps: ['競技・趣味の動きと、今の身体の課題を分析', '動きの質を上げるトレーニング', '疲れを残さないコンディショニング'],
    course: '90分 または 120分',
  },
  keep: {
    name: 'いいコンディションタイプ',
    lead: '今のところ大きな不調はなさそうです。いい状態を保ちながら、もう一段上の身体づくりを目指しましょう。',
    steps: ['今の身体の強みと伸びしろを確認', '目標に合わせたプログラムづくり', '定期的な見直しで、いい状態をキープ'],
    course: '60分',
  },
}

// 同点のときは、この順で優先する（痛みがある人には、まず整えることを勧める）
const PRIORITY: Axis[] = ['pain', 'posture', 'stamina', 'habit', 'performance']

function diagnose(answers: number[]) {
  const sum: Record<Axis, number> = { pain: 0, posture: 0, stamina: 0, habit: 0, performance: 0 }
  const max: Record<Axis, number> = { pain: 0, posture: 0, stamina: 0, habit: 0, performance: 0 }
  QUESTIONS.forEach((q, i) => {
    sum[q.axis] += answers[i] ?? 0
    max[q.axis] += 2
  })
  const ratio = Object.fromEntries(PRIORITY.map((a) => [a, sum[a] / max[a]])) as Record<Axis, number>
  const top = PRIORITY.reduce((best, a) => (ratio[a] > ratio[best] ? a : best), PRIORITY[0])
  const type: ResultType = ratio[top] === 0 ? 'keep' : top
  return { type, ratio }
}

export default function SelfCheck() {
  const [step, setStep] = useState(-1) // -1: 開始前, 0..n-1: 質問, n: 結果
  const [answers, setAnswers] = useState<number[]>([])
  const panel = useRef<HTMLDivElement>(null)
  const total = QUESTIONS.length
  const done = step >= total
  const result = done ? diagnose(answers) : null

  // 次の画面に移ったら、読み上げとキーボード操作のためにフォーカスを移す
  useEffect(() => {
    if (step < 0) return
    panel.current?.focus({ preventScroll: true })
    // 結果は質問より長いので、カードの上端が隠れていたら見える位置まで戻す
    const el = panel.current
    if (step >= total && el && el.getBoundingClientRect().top < 80) {
      const lenis = (window as Window & { __lenis?: { scrollTo: (t: HTMLElement, o: { offset: number; duration: number }) => void } }).__lenis
      if (lenis) lenis.scrollTo(el, { offset: -110, duration: 1.2 })
      else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' })
    }
  }, [step, total])

  useEffect(() => {
    if (result) event('self_check_complete', { event_category: 'SelfCheck', event_label: result.type })
    // 結果が出た瞬間に1回だけ送る
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const answer = (score: number) => {
    const next = [...answers.slice(0, step), score]
    setAnswers(next)
    setStep(step + 1)
  }

  const restart = () => {
    setAnswers([])
    setStep(0)
  }

  return (
    <div className="relative rounded-2xl bg-white ring-1 ring-breeze-200 shadow-[0_30px_80px_-40px_rgba(47,125,182,0.45)] overflow-hidden">
      {/* 進み具合 */}
      <div className="h-1 bg-breeze-100" aria-hidden>
        <div className="h-full bg-breeze-500 transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)]" style={{ width: `${Math.max(0, Math.min(step, total)) / total * 100}%` }} />
      </div>

      <div ref={panel} tabIndex={-1} aria-live="polite" className="outline-none p-6 sm:p-10 md:p-12 min-h-[26rem] flex flex-col">
        {step === -1 && (
          <div key="start" className="selfcheck-in flex flex-col flex-1">
            <p className="font-outfit text-[11px] font-semibold tracking-[0.3em] uppercase text-breeze-600">7 questions / 30 sec</p>
            <p className="mt-6 text-2xl md:text-3xl font-bold leading-[1.5] palt">
              7つの質問に答えるだけで、
              <br className="hidden sm:block" />
              あなたに合う「最初の一歩」がわかります。
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {AXES.map((a) => (
                <li key={a.key} className="h-8 px-4 inline-flex items-center rounded-full bg-breeze-50 text-sm text-deep/80">{a.label}</li>
              ))}
            </ul>
            <div className="mt-auto pt-10">
              <button type="button" onClick={() => setStep(0)} className="inline-flex items-center h-14 px-9 rounded-full bg-breeze-500 text-white font-bold hover:bg-breeze-600 transition-colors duration-500">
                チェックを始める
              </button>
            </div>
          </div>
        )}

        {step >= 0 && !done && (
          <div key={`q${step}`} className="selfcheck-in flex flex-col flex-1">
            <div className="flex items-center justify-between font-outfit text-sm text-zinc-400 tabular-nums">
              <span>
                <span className="text-breeze-600 font-semibold text-lg">{step + 1}</span> / {total}
              </span>
              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)} className="text-sm text-zinc-500 hover:text-deep underline underline-offset-4">
                  ひとつ戻る
                </button>
              )}
            </div>
            <p className="mt-8 md:mt-10 text-2xl md:text-[2rem] font-bold leading-[1.5] palt">{QUESTIONS[step].q}</p>
            <div className="mt-auto pt-10 grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label="回答を選ぶ">
              {CHOICES.map((c) => {
                const selected = answers[step] === c.score
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => answer(c.score)}
                    aria-pressed={selected}
                    className={`h-16 rounded-xl text-lg font-bold transition-colors duration-300 ${
                      selected ? 'bg-breeze-500 text-white' : 'bg-breeze-50 text-deep hover:bg-breeze-100 ring-1 ring-inset ring-breeze-200'
                    }`}
                  >
                    {c.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {result && (
          <div key="result" className="selfcheck-in">
            <p className="font-outfit text-[11px] font-semibold tracking-[0.3em] uppercase text-breeze-600">Your Result</p>
            <p className="mt-4 text-sm text-zinc-500">あなたは…</p>
            <h3 className="mt-1 text-3xl md:text-4xl font-bold leading-[1.3] palt">{RESULTS[result.type].name}</h3>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_15rem] gap-8 lg:gap-10">
              <div>
                <p className="text-base md:text-lg leading-[1.9] text-zinc-600">{RESULTS[result.type].lead}</p>
                <p className="mt-8 font-bold">最初の3ステップ</p>
                <ol className="mt-3 space-y-2">
                  {RESULTS[result.type].steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-[15px] leading-relaxed">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-breeze-500 text-white text-xs font-bold inline-flex items-center justify-center mt-0.5">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
                <p className="mt-6 text-sm text-zinc-500">
                  おすすめのコース：<span className="font-bold text-deep">{RESULTS[result.type].course}</span>
                </p>
              </div>

              <div className="rounded-xl bg-breeze-50 p-5">
                <p className="text-xs font-bold text-zinc-500">あなたのカラダの傾向</p>
                <ul className="mt-4 space-y-3">
                  {AXES.map((a) => {
                    const v = result.ratio[a.key]
                    return (
                      <li key={a.key}>
                        <div className="flex justify-between text-xs">
                          <span className={result.type === a.key ? 'font-bold text-deep' : 'text-zinc-500'}>{a.label}</span>
                          <span className="text-zinc-400 tabular-nums">{Math.round(v * 100)}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-white overflow-hidden">
                          <div className={`h-full rounded-full selfcheck-bar ${result.type === a.key ? 'bg-breeze-500' : 'bg-breeze-300'}`} style={{ width: `${Math.max(4, v * 100)}%` }} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-4 text-[11px] leading-relaxed text-zinc-400">数字が大きいほど、ケアしたい度合いが高い目安です。</p>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-deep/10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <a
                href={siteConfig.contact.line}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => event('self_check_line', { event_category: 'SelfCheck', event_label: result.type })}
                className="inline-flex items-center justify-center h-14 px-8 rounded-full bg-[#06C755] text-white font-bold hover:brightness-95 transition"
              >
                この結果をLINEで相談する
              </a>
              <button type="button" onClick={restart} className="text-sm text-zinc-500 hover:text-deep underline underline-offset-4 self-start sm:self-auto">
                もう一度チェックする
              </button>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-zinc-400">
              ※ この結果は、トレーニングの方向性を考えるための目安で、医療的な診断ではありません。強い痛みやしびれがある場合は、先に医療機関にご相談ください。
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
