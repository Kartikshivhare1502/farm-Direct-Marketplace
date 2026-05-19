# Animations and Transitions Guide

This document describes all the animations and transitions implemented in the FarmDirect application.

## Global Animations

### Smooth Scrolling

- Applied to all anchor links and scroll behavior
- Automatically disabled for users with `prefers-reduced-motion` preference

### Link Transitions

- All links have smooth color transitions (200ms)
- Hover states transition smoothly

### Page Transitions

- `.page-enter` class adds a subtle fade-in and slide-up animation (300ms)
- Applied to main content areas in AppShell

## Component Animations

### Cards

- **Hover Effect**: Cards lift slightly with enhanced shadow on hover
- **Transition**: `transition-all duration-200 hover:shadow-md`
- **Border Highlight**: Feature cards on HomePage highlight border on hover

### Buttons

- **Base Transition**: All buttons have `transition-all` for smooth state changes
- **Hover Scale**: CTA buttons on HomePage scale up slightly (105%) on hover
- **Loading State**: Smooth spinner animation when loading

### Sidebar Navigation

- **Link Hover**: Navigation items slide right (1px) on hover with smooth transition
- **Icon Animation**: Icons have subtle transform transitions
- **Active State**: Active links have shadow for depth
- **Mobile Overlay**: Fade-in animation (300ms) for mobile overlay
- **Sidebar Slide**: Smooth slide-in/out animation (300ms) on mobile

### Images

- **Product Images**: Scale up (105%) on hover with smooth transition (300ms)
- **Icon Placeholders**: Scale up (110%) on hover

### Navbar

- **Logo Hover**: Logo icon rotates 12° on hover
- **Mobile Menu**: Slide-in animation from top when opened
- **Menu Button**: Smooth background color transition on hover

### Tables

- **Row Hover**: Smooth background color transition on row hover
- **Already implemented** in shadcn table component

### Forms

- **Input Focus**: Smooth ring and border color transitions
- **Field Errors**: Smooth appearance of error states
- **Already implemented** in shadcn form components

### Dialogs

- **Overlay**: Fade-in animation when opening
- **Content**: Zoom and fade animation (95% to 100% scale)
- **Close Button**: Opacity transition on hover

## Utility Classes

### Custom Animation Classes

#### `.page-enter`

Fade-in with slide-up animation for page content

```css
animation: fadeIn 300ms ease-in-out;
```

#### `.stagger-item`

Staggered fade-in animation for list items (up to 6 items)

```css
animation: fadeInUp 400ms ease-out backwards;
/* Delays: 50ms, 100ms, 150ms, 200ms, 250ms, 300ms */
```

#### `.hover-lift`

Lift effect on hover with shadow enhancement

```css
transition: transform 200ms ease-out, box-shadow 200ms ease-out;
transform: translateY(-2px) on hover;
```

#### `.transition-smooth`

General smooth transition utility

```css
transition-property: all;
transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
transition-duration: 200ms;
```

## Accessibility

### Reduced Motion Support

All animations respect the `prefers-reduced-motion` media query:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

This ensures users who prefer reduced motion have a comfortable experience.

## Animation Timing

- **Fast transitions**: 200ms (hover states, color changes)
- **Medium transitions**: 300ms (page transitions, overlays, image scales)
- **Slow transitions**: 400ms (staggered list animations)

All animations use `ease-out` or `ease-in-out` timing functions for natural motion.

## Best Practices

1. **Keep it subtle**: Animations should enhance, not distract
2. **Performance**: Use `transform` and `opacity` for best performance
3. **Consistency**: Use standard durations (200ms, 300ms, 400ms)
4. **Accessibility**: Always respect `prefers-reduced-motion`
5. **Purpose**: Every animation should have a clear purpose (feedback, hierarchy, delight)

## Examples

### Adding hover effect to a card

```tsx
<Card className="hover:border-primary/50 group">
  <Icon className="transition-transform duration-200 group-hover:scale-110" />
</Card>
```

### Adding page transition

```tsx
<main className="page-enter">{children}</main>
```

### Adding staggered list animation

```tsx
<div className="grid gap-4">
  {items.map((item, i) => (
    <div key={i} className="stagger-item">
      {item}
    </div>
  ))}
</div>
```

## Future Enhancements

Potential animation improvements for future iterations:

- Skeleton loading animations for better perceived performance
- Micro-interactions for form validation feedback
- Page transition animations between routes
- Toast notification animations
- Loading state animations for data fetching
