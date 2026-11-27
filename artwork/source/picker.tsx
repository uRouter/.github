import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  ChevronsUpDown,
  Copy,
  List,
  Search,
  Settings2,
  SlidersHorizontal,
} from 'lucide-react'
import { Popover, Roll, Row, Scroll } from '../../kit'
import anthropic from './anthropic.svg'
import deepseek from './deepseek.svg'
import google from './google-color.svg'
import openai from './openai.svg'
import qwen from './qwen-color.svg'
import './picker.css'

const marks = { anthropic, deepseek, google, openai, qwen }
const featuredDiscount = 86

// Fixed examples for the illustration. The production picker reads live offers.
const models = [
  { name: 'GPT-4o Mini', creator: 'openai', discount: 46, selected: true },
  { name: 'Claude Sonnet 4.6', creator: 'anthropic', discount: 61 },
  { name: 'Gemini 3.1 Pro', creator: 'google', discount: 58 },
  { name: 'GPT 5 Mini', creator: 'openai', discount: 73 },
  { name: 'Claude Haiku 4.5', creator: 'anthropic', discount: 66 },
  { name: 'Gemini 3.6 Flash', creator: 'google', discount: 74 },
  { name: 'DeepSeek V4 Pro', creator: 'deepseek', discount: 77 },
  {
    name: 'DeepSeek V4.1 Flash',
    creator: 'deepseek',
    discount: featuredDiscount,
    featured: true,
  },
  { name: 'Qwen 3.6 27B', creator: 'qwen', discount: 71 },
  { name: 'Gemini 3.5 Flash Lite', creator: 'google', discount: 63 },
  { name: 'Claude Sonnet 4.5', creator: 'anthropic', discount: 69 },
  { name: 'GPT-4.1', creator: 'openai', discount: 55 },
] satisfies {
  name: string
  creator: keyof typeof marks
  discount: number
  selected?: boolean
  featured?: boolean
}[]

const recentDiscounts = [
  56, 58, 67, 65, 79, 74, 72, 82, 79, 71, 81, 91, 79, 82, 87, 85, 88, 83,
]
const plotStep = 16
const plotFloor = 46
const plotWidth = plotStep * recentDiscounts.length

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
  const sampleX = active === null ? null : plotStep * (active + 0.5)
  const discount = active === null ? featuredDiscount : recentDiscounts[active]

  return (
    <>
      <div className="ur-price-identity">
        <img src={deepseek} alt="" />
        <span>DeepSeek V4.1 Flash</span>
        <Copy aria-hidden="true" />
      </div>
      <div className="ur-price-body">
        <div className="ur-price-summary">
          <div className="ur-price-discount">
            <span>{active === null ? 'Discount' : 'Observed discount'}</span>
            <strong>
              <Roll>{`${discount}%`}</Roll>
            </strong>
          </div>
          <div className="ur-price-liquidity">
            <span>Available liquidity</span>
            <strong>$3.2K</strong>
          </div>
        </div>
        <div className="ur-price-caption">Recent paid discounts</div>
        <div
          className="ur-price-plot"
          data-target="history-point"
          data-cursor="crosshair"
        >
          <svg
            viewBox={`0 0 ${plotWidth} 48`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              className="ur-price-baseline"
              d={`M0 ${plotFloor + 0.5}H${plotWidth}`}
            />
            {recentDiscounts.map((value, index) => {
              const height = Math.round(value * 0.46)
              return (
                <rect
                  key={index}
                  x={index * plotStep + 3}
                  y={plotFloor - height}
                  width="10"
                  height={height}
                  rx="2"
                  data-sample={active === index || undefined}
                />
              )
            })}
            {sampleX !== null && (
              <path className="ur-price-guide" d={`M${sampleX} 0V48`} />
            )}
          </svg>
        </div>
      </div>
      <div className="ur-price-rates">
        <span>
          <ArrowDownToLine aria-hidden="true" /> Input $0.21
        </span>
        <span>
          <ArrowUpFromLine aria-hidden="true" /> Output $0.78
        </span>
        <span>per 1M tokens</span>
      </div>
    </>
  )
}

export function Picker({
  open,
  hovered,
  compact,
  scrub = null,
}: {
  open: boolean
  hovered: boolean
  compact: boolean
  scrub?: number | null
}) {
  const preview = open && hovered

  return (
    <div className="ur-catalog" data-compact={compact || undefined}>
      <Popover show={open} className="ur-catalog-menu" aria-hidden={!open}>
        <div className="ur-catalog-search">
          <Search aria-hidden="true" />
          <span>Search text models…</span>
          <SlidersHorizontal aria-hidden="true" />
        </div>
        <div className="ur-catalog-tools">
          <span>
            <List aria-hidden="true" /> All models
          </span>
          <ChevronsUpDown aria-hidden="true" />
          <Settings2 aria-hidden="true" />
        </div>
        <Scroll
          name="models"
          className="ur-catalog-list"
          data-target="picker-scroll"
        >
          {models.map((model) => (
            <Row
              key={model.name}
              className="ur-catalog-row"
              pad={8}
              selected={model.selected}
              data-preview={(model.featured && preview) || undefined}
              data-target={model.featured ? 'deepseek-option' : undefined}
              data-cursor={model.featured ? 'hand' : undefined}
              lead={
                <img
                  src={marks[model.creator]}
                  alt=""
                  data-creator={model.creator}
                />
              }
              title={
                <>
                  {model.name}
                  {model.selected && <Check aria-hidden="true" />}
                </>
              }
              meta={
                <span
                  className="ur-catalog-discount"
                  data-tone={
                    model.discount >= 75
                      ? 'green'
                      : model.discount >= 60
                        ? 'lime'
                        : 'amber'
                  }
                  data-target={model.featured ? 'deepseek-price' : undefined}
                  data-cursor={model.featured ? 'pointer' : undefined}
                >
                  {model.discount}% off
                </span>
              }
            />
          ))}
        </Scroll>
      </Popover>
      <Popover
        show={preview}
        origin={compact ? 'top right' : 'top left'}
        className="ur-catalog-preview"
        data-preview={preview || undefined}
        aria-hidden={!preview}
      >
        <PriceHistory scrub={scrub} />
      </Popover>
    </div>
  )
}
