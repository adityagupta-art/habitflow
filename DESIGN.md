# Design Brief: HabitFlow — Spreadsheet Tracker

## Purpose & Tone
Data-driven habit tracking via spreadsheet grid metaphor. Emphasizes daily completion visibility and streak momentum. Clean, utilitarian, motivating visual feedback through color states and smooth animations.

## Color Palette

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| Primary | `0.52 0.19 154` | `0.68 0.2 154` | CTAs, today column accent, interactive states |
| Secondary | `0.76 0.18 68` | `0.82 0.21 68` | Secondary actions, badges |
| Success | `0.6 0.19 142` | `0.7 0.2 142` | ✓ Completed cells (green) |
| Info | `0.58 0.18 259` | `0.68 0.19 259` | ⊙ Progress cells (blue) |
| Warning | `0.75 0.16 89` | `0.85 0.18 89` | Missed/inactive cells (gray) |
| Muted | `0.93 0.02 0` | `0.2 0 0` | Future/dimmed cells, disabled |

## Typography
- **Display**: General Sans (geometric, high-confidence headers)
- **Body**: DM Sans (readable content, goal names)
- **Mono**: JetBrains Mono (dates, data cells, streaks)
- **Scale**: 12/14/16/18/20/24/32/40px

## Shape Language
- **Cells**: 6px radius (grid feels tight, friendly)
- **Buttons**: 24px+ pill (tappable, friendly)
- **Cards**: 10px radius (analytics cards, reward cards)
- **Grid gaps**: 4px (compact, spreadsheet-like)

## Structural Zones

| Zone | Light | Dark | Detail |
|------|-------|------|--------|
| Header | `bg-card` border-b | `bg-card` border-border | Month nav, theme toggle, sticky |
| Grid Container | `bg-background` | `bg-background` | Scrollable, sticky left/top |
| Left Column | `bg-card` border-r sticky | `bg-card` border-border sticky | Goal names, drag handles |
| Top Row | `bg-card` border-b sticky | `bg-card` border-border sticky | Date numbers, today highlighted |
| Grid Cells | Color-coded by state | Color-coded by state | 48×48px, smooth state transitions |
| Right Sidebar | `bg-background` | `bg-background` | Analytics charts, rewards |
| Footer | `bg-muted/40` border-t | `bg-muted/20` border-t | Stats summary |

## Spacing & Rhythm
- **Grid base**: 4px (4, 8, 12, 16, 20, 24, 32px)
- **Cell size**: 48×48px with 4px gap
- **Left column width**: 160px min
- **Sidebar width**: 280px on desktop, hidden on mobile
- **Header height**: 64px

## Component Patterns
- **Grid Cell**: `grid-cell` base + state classes `.cell-completed`, `.cell-progress`, `.cell-missed`, `.cell-future`, `.cell-today`
- **Cell Checkbox**: `.cell-checkbox` with active:scale-90, state color-coded
- **Drag Handle**: `.dragging-goal` (opacity-50, scale-95), `.drag-over` (left accent border)
- **Sticky Headers**: `.sticky-header-row` (top), `.sticky-header-col` (left)
- **Reward Card**: `.reward-locked` (grayscale), `.reward-unlocked` (full color)

## Motion & Animation
- **Cell toggle**: 300ms smooth color transition + scale-90 on active
- **Reward unlock**: `reward-cascade` keyframe (scale 0→1.1→1, 0.8s spring-like easing)
- **Drag reorder**: Ripple via `.drag-over` border, smooth reflow
- **Checkbox draw**: 600ms strokeDashoffset animation on completion
- **Today highlight**: Subtle `cell-pulse` (optional 2s glow)
- **Entry animations**: Fade-in 300ms, slide-up 400ms for page load

## Constraints
- No full-page gradients; grid structure is the primary visual pattern
- No bounce animations; all easing is smooth cubic or spring-like
- Cell states must be accessible (color + icon or text)
- Sticky columns/rows must respect z-index hierarchy (left-col z-10, top-row z-20, header z-30)
- Mobile: Single-column layout with scrollable grid, hide sidebar analytics
- Future days ≤50% opacity to deemphasize

## Signature Detail
Color-coded completion states (green=done, blue=partial, gray=missed) update instantly on tap with 300ms smooth transition. Missed cells fade-in at month start. Reward milestone cards cascade-unlock with spring physics. Today column shows subtle animated pulse to draw focus without distraction.

## Accessibility
- All text meets AA+ contrast on both modes
- Touch targets ≥48px (cell size)
- Keyboard nav: arrow keys move focus between cells
- ARIA labels for grid cell states ("completed", "missed", "future")
- Focus ring matches primary color, 2px width

## Responsive Design
- **Base**: Single column, no sidebar, full-width grid
- **sm (640px)**: Grid starts showing 20 visible days with horizontal scroll
- **md (768px)**: Sidebar appears, show all 31 days
- **lg (1024px)**: Full layout, analytics visible
- Sticky headers work at all breakpoints

## Breakpoints
- `sm`: 640px (mobile landscape)
- `md`: 768px (tablet)
- `lg`: 1024px (desktop)
- `2xl`: 1400px (ultra-wide)


