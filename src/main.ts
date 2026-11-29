import './style.css'
import cocktailData from './data/signature-cocktails.json' with { type: 'json' }
import galleryData from './data/gallery-cocktails.json' with { type: 'json' }

const nav = document.querySelector<HTMLElement>('.nav')
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle')
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav]'))
const sections = links
  .map((link) => document.querySelector<HTMLElement>(link.getAttribute('href') ?? ''))
  .filter((section): section is HTMLElement => Boolean(section))

const setMenu = (open: boolean) => {
  nav?.classList.toggle('is-open', open)
  toggle?.classList.toggle('is-open', open)
  toggle?.setAttribute('aria-expanded', String(open))
  toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  document.body.classList.toggle('menu-open', open)
}

toggle?.addEventListener('click', () => {
  setMenu(!nav?.classList.contains('is-open'))
})

document.querySelectorAll<HTMLAnchorElement>('.nav a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false))
})

window.addEventListener('resize', () => {
  if (window.innerWidth > 980) setMenu(false)
})

const setActive = () => {
  const y = window.scrollY + 120
  let current = links[0]

  sections.forEach((section, index) => {
    if (section.offsetTop <= y) current = links[index]
  })

  links.forEach((link) => link.classList.toggle('is-active', link === current))
}

window.addEventListener('scroll', setActive, { passive: true })
setActive()

const track = document.querySelector<HTMLElement>('[data-track]')
const prev = document.querySelector<HTMLButtonElement>('.carousel-btn.prev')
const next = document.querySelector<HTMLButtonElement>('.carousel-btn.next')

const cocktailImageSrc = (image: string) =>
  `/matrials/${image.split('/').map((part) => encodeURIComponent(part)).join('/')}`

const renderCocktails = () => {
  if (!track) return

  track.replaceChildren(
    ...cocktailData.signatureCocktails.map((cocktail) => {
      const article = document.createElement('article')
      article.className = 'cocktail-card'
      article.dataset.id = cocktail.id
      article.tabIndex = 0
      article.setAttribute('role', 'button')
      article.setAttribute('aria-label', `Open ${cocktail.name} cocktail details`)

      const imageWrap = document.createElement('div')
      imageWrap.className = 'card-image'

      const img = document.createElement('img')
      img.src = cocktailImageSrc(cocktail.images[0])
      img.alt = `${cocktail.name} cocktail`
      imageWrap.append(img)

      const title = document.createElement('h3')
      title.textContent = cocktail.name
      imageWrap.append(title)
      article.append(imageWrap)
      return article
    }),
  )

  const cards = Array.from(track.querySelectorAll<HTMLElement>('.cocktail-card'))
  const cloneCard = (card: HTMLElement) => {
    const clone = card.cloneNode(true) as HTMLElement
    clone.removeAttribute('role')
    clone.removeAttribute('tabindex')
    clone.removeAttribute('aria-label')
    clone.setAttribute('aria-hidden', 'true')
    return clone
  }

  if (cards.length) {
    track.prepend(cloneCard(cards[cards.length - 1]))
    track.append(cloneCard(cards[0]))
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollLeft = cards[0].getBoundingClientRect().width + gap
  }

  track.addEventListener('scrollend', () => {
    const card = track.querySelector<HTMLElement>('.cocktail-card')
    if (!card) return
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    const cardWidth = card.getBoundingClientRect().width + gap
    const index = Math.round(track.scrollLeft / cardWidth)
    if (index === 0) {
      track.scrollLeft = cards.length * cardWidth
    } else if (index === cards.length + 1) {
      track.scrollLeft = cardWidth
    }
  })
}

const scrollCocktails = (direction: number) => {
  if (!track) return
  const card = track.querySelector<HTMLElement>('.cocktail-card')
  if (!card) return
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
  track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' })
}

renderCocktails()
prev?.addEventListener('click', () => scrollCocktails(-1))
next?.addEventListener('click', () => scrollCocktails(1))

const cocktails = cocktailData.signatureCocktails
const banner = document.querySelector<HTMLElement>('[data-banner]')
const bannerDialog = banner?.querySelector<HTMLElement>('.cocktail-banner__dialog')
const bannerPanel = banner?.querySelector<HTMLElement>('.cocktail-banner__panel')
const bannerLayout = banner?.querySelector<HTMLElement>('.cocktail-banner__layout')
const bannerDetails = banner?.querySelector<HTMLElement>('.cocktail-banner__details')
const bannerImage = banner?.querySelector<HTMLImageElement>('[data-banner-image]')
const bannerExpand = banner?.querySelector<HTMLButtonElement>('[data-banner-expand]')
const bannerPrev = banner?.querySelector<HTMLButtonElement>('[data-banner-prev]')
const bannerNext = banner?.querySelector<HTMLButtonElement>('[data-banner-next]')
const bannerTitle = banner?.querySelector<HTMLElement>('[data-banner-title]')
const bannerDescription = banner?.querySelector<HTMLElement>('[data-banner-description]')
const bannerEmpty = banner?.querySelector<HTMLElement>('[data-banner-empty]')
const bannerIngredients = banner?.querySelector<HTMLElement>('[data-banner-ingredients]')
const bannerIngredientsTitle = banner?.querySelector<HTMLElement>('[data-banner-ingredients-title]')
const bannerTags = banner?.querySelector<HTMLElement>('[data-banner-tags]')
const bannerThumbs = banner?.querySelector<HTMLElement>('[data-banner-thumbs]')
let bannerIndex = 0
let bannerImageIndex = 0

const renderBanner = () => {
  const cocktail = cocktails[bannerIndex]
  if (!cocktail || !bannerImage || !bannerTitle || !bannerDescription) return

  const image = cocktail.images[bannerImageIndex]
  const hasMultipleImages = cocktail.images.length > 1
  bannerImage.src = cocktailImageSrc(image)
  bannerImage.alt = `${cocktail.name} cocktail, photo ${bannerImageIndex + 1} of ${cocktail.images.length}`
  banner?.classList.toggle('has-single-image', !hasMultipleImages)
  if (bannerPrev) bannerPrev.hidden = cocktails.length < 2
  if (bannerNext) bannerNext.hidden = cocktails.length < 2
  bannerTitle.textContent = cocktail.name
  bannerDescription.textContent = cocktail.description
  bannerDescription.hidden = !cocktail.description
  if (bannerEmpty) {
    const hasDetails =
      Boolean(cocktail.description) ||
      cocktail.ingredients.length > 0 ||
      cocktail.profile.length > 0
    bannerEmpty.hidden = hasDetails
  }

  if (bannerIngredients) {
    bannerIngredients.replaceChildren(
      ...cocktail.ingredients.map((ingredient) => {
        const item = document.createElement('li')
        item.textContent = ingredient
        return item
      }),
    )
    bannerIngredients.hidden = cocktail.ingredients.length === 0
  }
  if (bannerIngredientsTitle) {
    bannerIngredientsTitle.hidden = cocktail.ingredients.length === 0
  }

  if (bannerTags) {
    bannerTags.replaceChildren(
      ...cocktail.profile.map((tag) => {
        const span = document.createElement('span')
        span.textContent = tag
        return span
      }),
    )
    bannerTags.hidden = cocktail.profile.length === 0
  }

  renderBannerThumbs()
}

const renderBannerThumbs = () => {
  const cocktail = cocktails[bannerIndex]
  if (!bannerThumbs || !cocktail) return
  if (cocktail.images.length < 2) {
    bannerThumbs.replaceChildren()
    bannerThumbs.hidden = true
    return
  }

  bannerThumbs.hidden = false
  bannerThumbs.replaceChildren(
    ...cocktail.images.slice(1, 3).map((_, offset) => {
      const index = (bannerImageIndex + offset + 1) % cocktail.images.length
      const image = cocktail.images[index]
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute('aria-label', `Show ${cocktail.name} photo ${index + 1}`)

      const img = document.createElement('img')
      img.src = cocktailImageSrc(image)
      img.alt = ''
      button.append(img)
      button.addEventListener('click', () => {
        bannerImageIndex = index
        renderBanner()
      })
      return button
    }),
  )
}

const setBannerCocktail = (index: number) => {
  bannerIndex = (index + cocktails.length) % cocktails.length
  bannerImageIndex = 0
  renderBanner()
  if (bannerLayout) bannerLayout.scrollTop = 0
  if (bannerDetails) bannerDetails.scrollTop = 0
}

const openBanner = (index: number) => {
  setBannerCocktail(index)
  if (!banner) return
  banner.hidden = false
  document.body.classList.add('banner-open')
  bannerDialog?.focus()
}

const closeBanner = () => {
  if (!banner) return
  banner.hidden = true
  document.body.classList.remove('banner-open')
  banner.classList.remove('is-image-expanded')
  bannerExpand?.setAttribute('aria-pressed', 'false')
  bannerExpand?.setAttribute('aria-label', 'Expand cocktail photo')
}

document.querySelectorAll<HTMLAnchorElement>('.site-header a[href^="#"]').forEach((link) => {
  link.addEventListener('click', closeBanner)
})

if (bannerExpand) {
  bannerExpand.addEventListener('click', () => {
    const expanded = !banner?.classList.contains('is-image-expanded')
    banner?.classList.toggle('is-image-expanded', expanded)
    bannerExpand.setAttribute('aria-pressed', String(expanded))
    bannerExpand.setAttribute('aria-label', expanded ? 'Return to cocktail details' : 'Expand cocktail photo')
  })
}

renderBannerThumbs()

track?.addEventListener('click', (event) => {
  const card = (event.target as HTMLElement).closest<HTMLElement>('.cocktail-card')
  if (!card?.dataset.id) return
  const index = cocktails.findIndex((cocktail) => cocktail.id === card.dataset.id)
  if (index >= 0) openBanner(index)
})

track?.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return
  const card = (event.target as HTMLElement).closest<HTMLElement>('.cocktail-card')
  if (!card?.dataset.id) return
  event.preventDefault()
  const index = cocktails.findIndex((cocktail) => cocktail.id === card.dataset.id)
  if (index >= 0) openBanner(index)
})

document.querySelectorAll<HTMLAnchorElement>('[data-open-banner]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault()
    openBanner(0)
  })
})

banner?.querySelectorAll('[data-banner-close]').forEach((el) => {
  el.addEventListener('click', closeBanner)
})

bannerPrev?.addEventListener('click', () => setBannerCocktail(bannerIndex - 1))
bannerNext?.addEventListener('click', () => setBannerCocktail(bannerIndex + 1))

let swipeStart: { x: number; y: number } | null = null

bannerPanel?.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || event.button !== 0) return
  if ((event.target as HTMLElement).closest('button, a, [data-banner-thumbs]')) return
  swipeStart = { x: event.clientX, y: event.clientY }
})

bannerPanel?.addEventListener('pointerup', (event) => {
  if (!swipeStart) return
  const deltaX = event.clientX - swipeStart.x
  const deltaY = event.clientY - swipeStart.y
  swipeStart = null

  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return
  setBannerCocktail(bannerIndex + (deltaX < 0 ? 1 : -1))
})

bannerPanel?.addEventListener('pointercancel', () => {
  swipeStart = null
})

window.addEventListener('keydown', (event) => {
  if (!banner || banner.hidden) return
  if (event.key === 'Escape') {
    if (banner.classList.contains('is-image-expanded')) {
      banner.classList.remove('is-image-expanded')
      bannerExpand?.setAttribute('aria-pressed', 'false')
      bannerExpand?.setAttribute('aria-label', 'Expand cocktail photo')
    } else {
      closeBanner()
    }
  }
  if (event.key === 'ArrowLeft') setBannerCocktail(bannerIndex - 1)
  if (event.key === 'ArrowRight') setBannerCocktail(bannerIndex + 1)
})

const gallery = document.querySelector<HTMLElement>('[data-gallery]')

const renderGallery = () => {
  if (!gallery) return

  gallery.replaceChildren(
    ...galleryData.cocktails.map((cocktail) => {
      const figure = document.createElement('figure')

      const img = document.createElement('img')
      img.src = cocktailImageSrc(cocktail.image)
      img.alt = `${cocktail.name} cocktail`

      const caption = document.createElement('figcaption')
      caption.textContent = cocktail.name

      figure.append(img, caption)
      return figure
    }),
  )
}

renderGallery()
