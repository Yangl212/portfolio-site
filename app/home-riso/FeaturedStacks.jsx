"use client"

import Link from "next/link"
import { Fragment, useEffect, useRef } from "react"

import { PressRing } from "../../components/PressRing"
import { usePressCursor } from "../../components/usePressCursor"
import { t } from "../../lib/dictionary"

import styles from "./featured-stacks.module.css"

/*
 * Selected Work as three stages. Each project is a small stack of its own
 * screens - phones, a laptop, crops of the dashboard - lying on a tinted
 * sheet with a stat chip or two. They settle into place as the section
 * scrolls in, fan out when the pointer is over them, and lean with it.
 *
 * Every image is one the site already ships. Chips either scope a test result
 * to its task or state the capability the project demonstrates.
 *
 * `facets` is the one line a recruiter scans before the summary: what the
 * thing runs on, who paid for it (B2B or B2C), and the field it sits in.
 * Three short tags, always in that order, so the three cards read as one
 * table rather than three blurbs.
 *
 * Layer geometry is in percent of the stage: x/y the top-left, w the width;
 * r the resting rotation. dx/dy/dr/ds are the hover move, spin and scale.
 * depth is how far the layer leans with the pointer.
 *
 * No chip sits lower than about y 70. Below that is the title card's band,
 * and a chip long enough to overhang the right edge on a narrow stage is
 * pulled left by its guard (see .chip) - straight under the card. Every
 * lower chip on the board ends above it.
 *
 * `copy` and a chip layer's `text` are both `{ en, zh }` - geometry is
 * language-neutral and stays a single value; anything printed is a pair,
 * picked by `locale` at render time.
 */
const media = (name) => name.startsWith("/") ? name : `/home-riso/${name}.webp`

const stacks = {
  "boa-budgeting": {
    copy: {
      en: { when: "2026 · 8 weeks", role: "Product Design", summary: "A mobile and web budgeting redesign for Bank of America, tested across two task rounds.", facets: ["Mobile + Web", "B2C", "Banking"] },
      zh: { when: "2026 年 · 8 周", role: "产品设计师", summary: "重新设计了美国银行的移动端和网页端预算功能，并进行了两轮任务测试", facets: ["移动端 + 网页", "B2C", "银行"] }
    },
    tint: "pink",
    layers: [
      { kind: "cut", src: "/boa/screen2.png", x: 1, y: 18, w: 28, r: -9, dx: -18, dy: -14, dr: -13, depth: 0.7, z: 1 },
      { kind: "cut", src: "/boa/screen3.png", x: 71, y: 16, w: 28, r: 8, dx: 18, dy: -16, dr: 13, depth: 0.7, z: 1 },
      { kind: "cut", src: "/boa/screen1.png", x: 34, y: 3, w: 32, r: 0, dx: 0, dy: -12, dr: -1, ds: 1.04, depth: 1, z: 3 },
      { kind: "chip", text: { en: "Budget reallocation · unassisted 2/6 → 5/6", zh: "预算重新分配 · 无提示 2/6 → 5/6" }, x: 0, y: 4, r: -4, dx: -8, dy: -8, dr: -7, depth: 0.5, z: 4 },
      /* The longest chip on the board: starts far enough left that even
         its hover drift stays inside the stage. */
      { kind: "chip", text: { en: "Spot overspending · median 41 s → 24 s", zh: "发现超支 · 中位数 41 秒 → 24 秒" }, x: 30, y: 66, r: 4, dx: 10, dy: 10, dr: 7, depth: 0.5, z: 4 }
    ]
  },
  vortexnet: {
    copy: {
      en: { when: "2025 · Jun – Oct", role: "UI/UX Design Intern", summary: "Task-based information hierarchy for a 30-person company’s finance dashboard, shipped during the internship.", facets: ["Web app", "B2B internal", "Fintech"] },
      zh: { when: "2025 年 · 6 月–10 月", role: "UI/UX 设计实习生", summary: "重新设计了一家公司的内部首页与金融仪表盘，并在实习期间上线", facets: ["网页应用", "B2B 内部工具", "金融科技"] }
    },
    tint: "blue",
    /* The shipped screen on a laptop, and three pieces lifted off it: the
       task-grouped sidebar standing at the left (the nav is the work), the
       Cash movement panel over the lid, and the one total the morning
       starts with, Net cash flow, set down at the right. All four are
       rendered from the code-native dashboard with alpha by
       scripts/home-riso-vortexnet-build.mjs - the flat crops they replace
       went pale once shrunk, and the sheet showed through nothing. */
    layers: [
      { kind: "cut", src: "vortexnet-laptop", x: 6, y: 22, w: 88, r: 0, dx: 0, dy: 6, dr: 1, ds: 1.04, depth: 0.5, z: 2 },
      { kind: "cut", src: "vortexnet-nav", x: -1, y: 27, w: 23, r: -8, dx: -26, dy: 10, dr: -14, depth: 1, z: 3 },
      { kind: "cut", src: "vortexnet-chart", x: 53, y: 1, w: 46, r: 5, dx: 24, dy: -20, dr: 11, depth: 0.9, z: 3 },
      { kind: "cut", src: "vortexnet-kpi", x: 63, y: 67, w: 35, r: 4, dx: 24, dy: 20, dr: 9, depth: 0.7, z: 3 },
      { kind: "chip", text: { en: "Daily lookup 20–30 s → ~8 s", zh: "日常查找 20–30 秒 → 约 8 秒" }, x: 2, y: 4, r: -4, dx: -14, dy: -12, dr: -8, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "14 flat entries → 3 task groups", zh: "14 项平铺菜单 → 3 个任务组" }, x: 22, y: 58, r: 3, dx: 10, dy: 10, dr: 7, depth: 0.5, z: 4 }
    ]
  },
  lastmessage: {
    copy: {
      en: { when: "2026 · 4 months", role: "Product Design & Development", summary: "An ARG detective game that breaks the click-an-option dialogue model: players talk to the NPCs in their own words, and what they say shapes the story and which ending they reach.", facets: ["Browser game", "B2C", "AI · Narrative"] },
      zh: { when: "2026 年 · 4 个月", role: "产品设计与开发", summary: "打破点击选项进行对话的游戏模式，真正实现玩家自由与 NPC 交流，从而影响故事发展与结局的 ARG 游戏", facets: ["浏览器游戏", "B2C", "AI · 叙事"] }
    },
    tint: "pink",
    layers: [
      { kind: "cut", src: "lastmessage-laptop", x: 6, y: 30, w: 88, r: 0, dx: 0, dy: 8, dr: 2, ds: 1.05, depth: 0.5, z: 2 },
      { kind: "shot", src: "lastmessage-chat", x: -2, y: 4, w: 46, r: -9, dx: -30, dy: -24, dr: -16, depth: 1, z: 3 },
      { kind: "shot", src: "lastmessage-routes", x: 56, y: 0, w: 46, r: 8, dx: 30, dy: -26, dr: 14, depth: 0.9, z: 3 },
      { kind: "shot", src: "lastmessage-boundary", x: 56, y: 60, w: 42, r: 4, dx: 28, dy: 24, dr: 9, depth: 0.7, z: 1 },
      { kind: "chip", text: { en: "Playable AI conversations", zh: "可玩的 AI 对话" }, x: 1, y: 5, r: -5, dx: -12, dy: -12, dr: -9, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "UX/UI · AI behavior · web development", zh: "UX/UI · AI 行为 · 网页开发" }, x: 31, y: 69, r: 4, dx: 14, dy: 14, dr: 8, depth: 0.5, z: 4 }
    ]
  },
  /* The prototype's three surfaces at once: the week view as the base
     sheet, the phone leaning out on the left, and the suggestion card -
     the one thing the case study is about - lifted off the right edge.
     The card is tall and narrow, which is why the More Work folder
     leaves it out; on a square stage it has the room. */
  cleared: {
    copy: {
      en: { when: "2026 · 8 weeks", role: "Product Designer", summary: "Turning email commitments into calendar suggestions people can inspect, adjust and confirm - usability tested on simulated data.", facets: ["Desktop + mobile", "B2C", "AI · Productivity"] },
      zh: { when: "2026 年 · 8 周", role: "产品设计师", summary: "AI 从邮件里读出待办，给出一条可以核对、调整和确认的日程建议。用模拟数据做过可用性测试", facets: ["桌面端 + 移动端", "B2C", "AI · 效率工具"] }
    },
    tint: "blue",
    layers: [
      { kind: "shot", src: "/cleared/hifi-calendar.png", x: 8, y: 20, w: 84, r: 0, dx: 0, dy: 4, dr: -2, ds: 1.04, depth: 0.4, z: 1 },
      { kind: "cut", src: "/cleared/phone1.png", x: -1, y: 32, w: 25, r: -7, dx: -26, dy: 14, dr: -13, depth: 1, z: 3 },
      { kind: "shot", src: "/cleared/hifi-suggestion.png", x: 70, y: 4, w: 28, r: 6, dx: 26, dy: -22, dr: 12, depth: 0.9, z: 3 },
      { kind: "chip", text: { en: "Email → calendar suggestion", zh: "邮件 → 日程建议" }, x: 2, y: 6, r: -4, dx: -14, dy: -12, dr: -8, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "4 went back to the source email", zh: "4 位回看了邮件原文" }, x: 36, y: 68, r: 3, dx: 12, dy: 12, dr: 7, depth: 0.5, z: 4 }
    ]
  },
  /* Suglar sits in the visual track's Selected Work, and TAROO kept its
     stack for the same reason after moving down to More Work - the same
     three cards already cut for their folder in lib/projects.js, laid out
     here as a fanned hand instead of a folder's worth of paper. `when` is
     the year alone rather than a duration: unlike the three case studies
     above, no task-tested weeks figure exists for either project. */
  taroo: {
    copy: {
      en: { when: "2025", role: "Brand & Illustration Design", summary: "A tarot brand for people drawn to good design rather than fortune telling - 22 Major Arcana cards, packaging, and the visual system behind them.", facets: ["Print + Packaging", "B2C", "Brand"] },
      zh: { when: "2025 年", role: "品牌与插画设计", summary: "一套做给设计爱好者的塔罗品牌，包括 22 张大阿卡纳、包装和一套完整的视觉系统", facets: ["印刷 + 包装", "B2C", "品牌"] }
    },
    tint: "pink",
    /* Five arcana rather than three, fanned in two depths: High Priestess
       and Sun stand at the rear corners, which takes the hand from the
       dark end of the palette to the warm one - navy, purple, mint, pink,
       orange - and the three pastel cards sit in front. On hover the back
       row spreads wider than the front, so the fan opens in two stages. */
    layers: [
      /* x sits further in than the visible edge suggests: a card this
         tall gains about 4% of the stage on each side once it is turned,
         so 7 and 62 are what keep the two rear corners inside it. */
      { kind: "cut", src: "/Taroo/card6.png", x: 7, y: 6, w: 32, r: -7, dx: -12, dy: -12, dr: -13, depth: 0.55, z: 1 },
      { kind: "cut", src: "/Taroo/card7.png", x: 62, y: 8, w: 32, r: 8, dx: 12, dy: -12, dr: 14, depth: 0.55, z: 1 },
      { kind: "cut", src: "/Taroo/card1.png", x: 20, y: 26, w: 26, r: -7, dx: -10, dy: 6, dr: -13, depth: 0.8, z: 2 },
      { kind: "cut", src: "/Taroo/card3.png", x: 54, y: 26, w: 26, r: 7, dx: 10, dy: 6, dr: 13, depth: 0.8, z: 2 },
      { kind: "cut", src: "/Taroo/card2.png", x: 36, y: 16, w: 28, r: 0, dx: 0, dy: -10, dr: -1, ds: 1.05, depth: 1, z: 3 },
      { kind: "chip", text: { en: "22 Major Arcana · one visual system", zh: "22 张大阿卡纳 · 一套视觉系统" }, x: 2, y: 2, r: -4, dx: -10, dy: -10, dr: -8, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "Packaging + card system", zh: "包装 + 卡牌系统" }, x: 44, y: 68, r: 4, dx: 12, dy: 12, dr: 7, depth: 0.5, z: 4 }
    ]
  },
  suglar: {
    copy: {
      en: { when: "2024", role: "Visual & Game Design", summary: "Translating the color, texture, and emotion of candy into a board game where sweetness becomes strategy.", facets: ["Board game", "B2C", "Game · Visual"] },
      zh: { when: "2024 年", role: "视觉与游戏设计", summary: "我把真的糖果做成桌游组件，让玩家靠看、摸、闻、尝来判断下一步", facets: ["桌游", "B2C", "游戏 · 视觉"] }
    },
    tint: "blue",
    layers: [
      /* The box's own background is close to opaque edge to edge, so
         anything behind it only reads if it sits past the box's own
         footprint rather than under the middle of it - card1 moves out
         past the left edge for exactly that reason, the same way card3
         already clears the right edge. Both stay behind the box now. */
      { kind: "cut", src: "/suglar/box.png", x: 0, y: 2, w: 100, r: 2, dx: 4, dy: -8, dr: 3, ds: 1.02, depth: 0.6, z: 2 },
      { kind: "cut", src: "/suglar/card3.png", x: 80, y: 20, w: 16, r: 13, dx: 16, dy: 10, dr: 18, depth: 0.6, z: 1 },
      { kind: "cut", src: "/suglar/card1.png", x: 2, y: 42, w: 19, r: -15, dx: -16, dy: -8, dr: -20, depth: 0.7, z: 1 },
      { kind: "chip", text: { en: "Color & texture → game rules", zh: "颜色与质感 → 游戏规则" }, x: 1, y: 5, r: -5, dx: -12, dy: -12, dr: -9, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "Sweetness becomes strategy", zh: "甜味即策略" }, x: 40, y: 64, r: 4, dx: 14, dy: 14, dr: 8, depth: 0.5, z: 4 }
    ]
  },
  /* The app in hand, and the book it keeps: the home screen on a phone
     at the front, and behind it the weekly journal lying open - me on
     the left page, the buddy on the right - with two of the week's
     polaroids come loose off its top edge and the app icon set down
     in the corner. */
  bubu: {
    copy: {
      en: { when: "2026", role: "Product Design", summary: "An iOS app for an eight-week weight-loss challenge. Meals become daily receipts, and seven days of records become a weekly journal shared with a buddy.", facets: ["iOS app", "B2C", "Health · Social"] },
      zh: { when: "2026 年", role: "产品设计", summary: ["一款找“减肥搭子”的手账iOS App", "拍照记录，互相打卡，互相进步"], facets: ["iOS App", "B2C", "健康 · 社交"] }
    },
    tint: "pink",
    layers: [
      { kind: "cut", src: "/bubu/book.webp", x: 29, y: 7, w: 70, r: 0, dx: 16, dy: -4, dr: 3, depth: 0.5, z: 1 },
      { kind: "cut", src: "/bubu/polaroid-salad.webp", x: 55, y: 0, w: 16, r: 0, dx: -6, dy: -20, dr: -8, ds: 1.06, depth: 1, z: 2 },
      { kind: "cut", src: "/bubu/polaroid-coffee.webp", x: 66, y: 8, w: 17, r: 0, dx: 14, dy: -16, dr: 8, ds: 1.06, depth: 1.1, z: 2 },
      { kind: "cut", src: "/bubu/phone.webp", x: 6, y: 5, w: 37.5, r: -8, dx: -14, dy: -6, dr: -12, ds: 1.02, depth: 0.8, z: 3 },
      { kind: "app", src: "/bubu/icon.webp", x: 60, y: 70, w: 21, r: 4, dx: 12, dy: 10, dr: 10, ds: 1.08, depth: 1.2, z: 5 },
      { kind: "chip", text: { en: "Home · a race for two", zh: "减肥搭子匹配系统" }, x: 2, y: 0, r: -4, dx: -10, dy: -10, dr: -7, depth: 0.5, z: 4 },
      { kind: "chip", text: { en: "Weekly journal · me & my buddy", zh: "自动生成独立手账页面" }, x: 34, y: 58, r: 3, dx: 12, dy: 10, dr: 6, depth: 0.5, z: 4 }
    ]
  }
}

function layerStyle(layer, index) {
  return {
    "--x": `${layer.x}%`,
    /* The same x as a bare number, so .chip's right-edge guard can compare
       it against the stage width in cqw - a percentage inside a transform
       would resolve against the chip itself, not the stage. */
    "--xc": layer.x,
    "--y": `${layer.y}%`,
    "--w": `${layer.w}%`,
    "--r": `${layer.r}deg`,
    "--dx": `${layer.dx}px`,
    "--dy": `${layer.dy}px`,
    "--dr": `${layer.dr}deg`,
    "--ds": layer.ds || 1,
    "--depth": layer.depth,
    "--z": layer.z,
    "--i": index
  }
}

/* boa-budgeting and cleared are the tested concepts on the board; every
   other featured project is a real, finished product - bar BUBU, still
   being built. */
const SHIPPED = new Set(["vortexnet", "lastmessage", "taroo", "suglar"])
const IN_PROGRESS = new Set(["bubu"])

function Stage({ project, stack, locale }) {
  const ref = useRef(null)
  const { tracking, ringRef, trackingProps } = usePressCursor()
  const status = t(locale).status
  const statusLabel = SHIPPED.has(project.slug) ? status.shipped : IN_PROGRESS.has(project.slug) ? status.inProgress : status.concept
  const copy = stack.copy[locale] || stack.copy.en
  /* No case study yet: the same stage, but nothing to follow. */
  const Tag = project.href ? Link : "div"
  const linkProps = project.href ? { href: project.href, "aria-label": `${project.title}: ${statusLabel}` } : { "aria-label": project.title }

  /* The layers lean toward the pointer, each by its own depth.

     The lean eases after the pointer a frame at a time, the way the hero's
     own parallax does, and is written once a frame rather than from the
     event. Written straight from the event, every move restarted each
     layer's 750ms hover transition, so the stack never stopped animating
     while the pointer was over it and the lean dragged a spring behind it.
     The lean now sits in `translate` (see .layer), outside that transition. */
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    if (!window.matchMedia("(pointer: fine)").matches) return undefined
    let frame = 0, rect = null
    let x = 0, y = 0, targetX = 0, targetY = 0
    const tick = () => {
      frame = 0
      x += (targetX - x) * 0.1
      y += (targetY - y) * 0.1
      if (Math.abs(targetX - x) < 0.002 && Math.abs(targetY - y) < 0.002) { x = targetX; y = targetY }
      else frame = requestAnimationFrame(tick)
      el.style.setProperty("--sx", x.toFixed(4))
      el.style.setProperty("--sy", y.toFixed(4))
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(tick) }
    const onMove = (event) => {
      if (!rect) rect = el.getBoundingClientRect()
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2))
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2))
      request()
    }
    const onLeave = () => { targetX = 0; targetY = 0; request() }
    /* The stage moves under the pointer on scroll, so the cached box goes. */
    const invalidate = () => { rect = null }
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
    window.addEventListener("scroll", invalidate, { passive: true })
    window.addEventListener("resize", invalidate)
    return () => {
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("scroll", invalidate)
      window.removeEventListener("resize", invalidate)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <Tag
        ref={ref}
        className={styles.stage}
        data-tint={stack.tint}
        data-static={project.href ? undefined : ""}
        {...linkProps}
        {...trackingProps}
      >
        <span className={styles.sheet} aria-hidden="true" />
        {stack.layers.map((layer, index) => (
          <span key={layer.src || layer.text?.en} className={styles.slot} style={layerStyle(layer, index)} aria-hidden="true">
            {layer.kind === "chip"
              ? <span className={`${styles.layer} ${styles.chip}`}>{layer.text[locale] || layer.text.en}</span>
              : <span className={styles.layer}><img className={styles[layer.kind]} src={media(layer.src)} alt="" loading="lazy" decoding="async" /></span>}
          </span>
        ))}
        <span className={styles.plate}>
          <span className={styles.when}>{copy.when}</span>
          <strong>{project.title} <span className={styles.arrow} aria-hidden="true">→</span></strong>
        </span>
      </Tag>

      {/* The label the header's own logo carries, naming the one thing
          about the project a reader could not otherwise tell from three
          photos: whether it shipped. Without the mark's own dot, though -
          a stage is something you click, so the reader keeps the pointer
          that says so and the label just follows it. */}
      {tracking ? <PressRing ringRef={ringRef} label={statusLabel} dot={false} /> : null}
    </>
  )
}

export function FeaturedStacks({ projects, locale = "en" }) {
  const roleLabel = t(locale).hero.role

  return (
    <div className={styles.grid}>
      {projects.map((project) => {
        const stack = stacks[project.slug]
        if (!stack) return null
        const copy = stack.copy[locale] || stack.copy.en
        return (
          <article key={project.slug} className={styles.card}>
            <Stage project={project} stack={stack} locale={locale} />
            <div className={styles.copy}>
              <ul className={styles.facets} data-tint={stack.tint}>
                {copy.facets.map((facet) => <li key={facet} className={styles.facet}>{facet}</li>)}
              </ul>
              <p className={styles.description}>{[].concat(copy.summary).map((line, index) => <Fragment key={line}>{index > 0 && <br />}{line}</Fragment>)}</p>
              <p className={styles.role}><span>{roleLabel}</span> — {copy.role}</p>
            </div>
          </article>
        )
      })}
    </div>
  )
}
