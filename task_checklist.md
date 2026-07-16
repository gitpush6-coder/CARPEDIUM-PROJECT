# Carpe Diem - Production Readiness Checklist

## CRITICAL BUG FIXES
- [x] Build passes (verified - no errors)
- [ ] Fix uploadService.js import (line 5 wrong quotes)
- [ ] Fix hooks import (useAuth/useCart/useWishlist context imports)
- [ ] Fix SearchModal "MR PORTER" branding
- [ ] Fix Footer "MR PORTER" branding
- [ ] Fix cart/checkout page redirects (empty pages)

## ARCHITECTURE
- [ ] Create admin layout with Sidebar wrapper
- [ ] Fix product-details page (uses wrong product loading)
- [ ] Remove redundant cart/checkout pages

## SECURITY
- [ ] Add admin layout auth guard
- [ ] Add input validation in API routes
- [ ] Add coupon validation server-side
- [ ] Add negative stock prevention
- [ ] Add environment variable validation

## SEO
- [ ] Add metadata for all pages
- [ ] Add dynamic metadata for product pages
- [ ] Add JSON-LD structured data
- [ ] Add breadcrumbs

## PERFORMANCE
- [ ] Optimize bundle size
- [ ] Add dynamic imports
- [ ] Add loading skeletons
- [ ] Add memoization

## UI/UX
- [ ] Add loading states
- [ ] Add error states  
- [ ] Add empty states
- [ ] Add hover effects
- [ ] Improve responsive design
- [ ] Fix accessibility issues

## CODE QUALITY
- [ ] Remove unused imports
- [ ] Remove console.log statements
- [ ] Fix TODO comments
- [ ] Remove dead code
- [ ] Refactor oversized components

## TESTS
- [ ] Add unit tests
- [ ] Add API route tests