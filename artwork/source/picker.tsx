import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  Filter,
  Gauge,
  Infinity as InfinityIcon,
  List,
  ListFilter,
  ShieldOff,
  SlidersHorizontal,
  Star,
  Timer,
  Workflow,
} from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Popover, Scroll } from '../../kit'
import abliteration from './abliteration-ai.svg'
import aion from './aionlabs-color.svg'
import anthropic from './anthropic.svg'
import bytedance from './bytedance-color.svg'
import cohere from './cohere-color.svg'
import deepseek from './deepseek.svg'
import elorian from './elorian.svg'
import fireworks from './fireworks-color.svg'
import google from './google-color.svg'
import liquid from './liquid.svg'
import meta from './meta-color.svg'
import minimax from './minimax-color.svg'
import openai from './openai.svg'
import qwen from './qwen-color.svg'
import xai from './xai.svg'
import './picker.css'

const labs = [
  ['OpenAI', openai, true],
  ['Anthropic', anthropic, true],
  ['Google', google],
  ['DeepSeek', deepseek],
  ['Alibaba', qwen],
  ['Meta', meta],
  ['xAI', xai, true],
  ['Abliteration AI', abliteration, true],
  ['Aion Labs', aion],
  ['ByteDance Seed', bytedance],
  ['Cohere', cohere],
  ['Elorian', elorian, true],
  ['Fireworks', fireworks],
  ['LiquidAI', liquid],
  ['MiniMax', minimax],
] as const

// A snapshot of the public catalog and anonymous picker taken on 2026-11-27.
const featuredDiscount = 76.19
const models = [
  ['DeepSeek V4.1 Flash', 'Sign-up required'],
  ['DeepSeek V4.1 Flash 1017', 'Sign-up required'],
  ['DeepSeek V4.1 Flash 1017 Uncensored', '$0.335407 min'],
  ['DeepSeek V4.1 Flash Uncensored', '$0.351437 min'],
  ['DeepSeek V4 Pro', '$1.369125 min'],
  ['DeepSeek V4 Pro 0813', '$1.400341 min'],
  ['DeepSeek V4 Flash', 'Sign-up required'],
  ['DeepSeek V4 Flash (Venice private)', 'Sign-up required'],
  ['DeepSeek V4 Flash 0731', 'Sign-up required'],
  ['DeepSeek V4 Flash 0731 Fast', '$0.352868 min'],
  ['DeepSeek: DeepSeek V4 Flash Vision Exp', 'Sign-up required'],
  ['DeepSeek V3.2', featuredDiscount],
  ['DeepSeek V3.1', 75.25],
] as const

const recentDiscounts = [
  82.88, 82.96, 83.63, 83.31, 83.07, 80.75, 81.21, 79.37, 80.53, 81, 80.92,
  81.19, 82.16, 81.99, 80.47, 81.09, 81.01, 81.1, 82.41, 80.75, 81.47, 77.88,
  79.75, 81.58,
]
const plotStep = 288 / recentDiscounts.length
const plotFloor = 118

function discountColor(value: number): CSSProperties {
  const successMix = (Math.min(99, value) / 99 - 0.5) * 200
  return { color: `color-mix(in oklch, #f59e0b, #6ee7b7 ${successMix}%)` }
}

function PriceHistory({ scrub }: { scrub: number | null }) {
  const active =
    scrub === null
      ? null
      : Math.max(
          0,
          Math.min(
            recentDiscounts.length - 1,
            Math.floor(scrub * recentDiscounts.length),
          ),
        )
  const discount = active === null ? featuredDiscount : recentDiscounts[active]

  return (
    <>
      <div className="ur-price-identity">
        <img src={deepseek} alt="" />
        <code>deepseek-v3.2</code>
        <Copy aria-hidden="true" />
        <Star aria-hidden="true" />
      </div>
      <div className="ur-price-body">
        <dl className="ur-price-summary">
          <dt>{active === null ? 'Discount' : 'Observed discount'}</dt>
          <dd className="ur-price-value" style={discountColor(discount)}>
            {discount}%
          </dd>
          <dt>Available liquidity</dt>
          <dd className="ur-price-liquidity">
            $7.4K + <InfinityIcon aria-label="Uncapped" />
          </dd>
          <dt>Minimum credit</dt>
          <dd className="ur-price-minimum">$0.043157</dd>
        </dl>
        <svg
          className="ur-price-plot"
          data-target="history-point"
          data-cursor="crosshair"
          viewBox="0 0 288 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={`M0 ${plotFloor}H288`} opacity=".12" />
          {recentDiscounts.map((value, index) => {
            const height = value * 0.84
            return (
              <rect
                key={index}
                x={plotStep * (index + 0.14)}
                y={plotFloor - height}
                width={plotStep * 0.72}
                height={height}
                rx="1"
                fill="currentColor"
                style={discountColor(value)}
                opacity={active === null ? 0.24 : active === index ? 0.8 : 0.12}
              />
            )
          })}
          {active !== null && (
            <path
              d={`M${plotStep * (active + 0.5)} 0V120`}
              strokeDasharray="2 3"
              opacity=".35"
            />
          )}
        </svg>
        <div className="ur-price-metrics">
          <span>
            <Expand aria-hidden="true" /> 160k
          </span>
          <span>
            <Gauge aria-hidden="true" /> 29.8 tok/s
          </span>
          <span>
            <Timer aria-hidden="true" /> 1.67s
          </span>
          <span>
            <ArrowDownToLine aria-hidden="true" /> $0.061906/m
          </span>
          <span>
            <ArrowUpFromLine aria-hidden="true" /> $0.090478/m
          </span>
        </div>
      </div>
    </>
  )
}

function LabRow({
  title,
  icon,
  featured = false,
  active = false,
  shortcut = false,
}: {
  title: string
  icon: ReactNode
  featured?: boolean
  active?: boolean
  shortcut?: boolean
}) {
  return (
    <div
      className="ur-catalog-row ur-lab-row"
      data-shortcut={shortcut || undefined}
      data-active={active || undefined}
      data-target={featured ? 'deepseek-lab' : undefined}
      data-cursor={featured ? 'hand' : undefined}
    >
      {icon}
      <span className="ur-catalog-label">{title}</span>
      <ChevronRight className="ur-catalog-chevron" aria-hidden="true" />
    </div>
  )
}

export function Picker({
  open,
  expanded = false,
  hovered,
  compact,
  scrub = null,
}: {
  open: boolean
  expanded?: boolean
  hovered: boolean
  compact: boolean
  scrub?: number | null
}) {
  const drilldown = open && expanded
  const preview = drilldown && hovered

  return (
    <div className="ur-catalog" data-compact={compact || undefined}>
      <Popover show={open} className="ur-catalog-menu" aria-hidden={!open}>
        <div className="ur-catalog-search">
          <span>Search 213 language models...</span>
          <span className="ur-catalog-control">
            <Filter aria-hidden="true" />
            <small>1</small>
          </span>
        </div>
        <div className="ur-catalog-labs">
          <LabRow
            title="View all"
            icon={<List aria-hidden="true" />}
            shortcut
          />
          <LabRow
            title="View uncensored"
            icon={<ShieldOff aria-hidden="true" />}
            shortcut
          />
          <hr />
          {labs.map(([name, icon, monochrome]) => (
            <LabRow
              key={name}
              title={name}
              icon={
                <img src={icon} alt="" data-invert={monochrome || undefined} />
              }
              featured={name === 'DeepSeek'}
              active={name === 'DeepSeek' && drilldown}
            />
          ))}
        </div>
        <div className="ur-catalog-balances">
          <span>
            Free chat usage <b>(Reset)</b>
          </span>
          <span>$0.10</span>
          <span>
            Credit balance <b>(Top-up)</b>
          </span>
          <span>$0.00</span>
        </div>
      </Popover>

      <Popover
        show={drilldown}
        className="ur-catalog-drilldown"
        aria-hidden={!drilldown}
      >
        {compact && (
          <div className="ur-catalog-back">
            <ChevronLeft aria-hidden="true" />
            Back
          </div>
        )}
        <div className="ur-catalog-search">
          <span>Search 13 DeepSeek models...</span>
          <span className="ur-catalog-control">
            <SlidersHorizontal aria-hidden="true" />
          </span>
          <span className="ur-catalog-control">
            <ListFilter aria-hidden="true" />
            <Workflow className="ur-catalog-sort" aria-hidden="true" />
          </span>
        </div>
        <Scroll name="models" className="ur-catalog-list">
          {models.map(([name, headline]) => {
            const featured = name === 'DeepSeek V3.2'
            return (
              <div
                key={name}
                className="ur-catalog-row ur-model-row"
                data-active={(featured && preview) || undefined}
                data-funded={typeof headline === 'number' || undefined}
                data-target={featured ? 'deepseek-option' : undefined}
                data-cursor={featured ? 'hand' : undefined}
              >
                <img src={deepseek} alt="" />
                <span className="ur-catalog-label">{name}</span>
                {typeof headline === 'number' ? (
                  <span
                    className="ur-catalog-discount"
                    data-target={featured ? 'deepseek-price' : undefined}
                    data-cursor={featured ? 'pointer' : undefined}
                    style={discountColor(headline)}
                  >
                    {headline}% off
                  </span>
                ) : (
                  <span className="ur-catalog-minimum">{headline}</span>
                )}
              </div>
            )
          })}
        </Scroll>
      </Popover>

      <Popover
        show={preview}
        className="ur-catalog-preview"
        origin={compact ? 'top right' : 'top left'}
        aria-hidden={!preview}
      >
        <PriceHistory scrub={scrub} />
      </Popover>
    </div>
  )
}
