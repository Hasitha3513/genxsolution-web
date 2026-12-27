import { icon } from '../layout/icons.jsx'
export function initServices(scope) {
  const { $, all, ui } = scope,
    brief = $('#brief')

  const video = $('#reel'),
    play = $('#play'),
    seek = $('#seek'),
    screen = $('.screen'),
    cinema = $('.cinema')
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const quiet = () => ui.classList.contains('still')
  let wantsPlay = !quiet(),
    inView = false,
    changing = 0
  video.controls = false
  video.muted = true
  $('.transport').hidden = false
  function sync() {
    if (!wantsPlay || !inView || document.hidden || brief.open) {
      video.pause()
      return
    }
    if (video.paused) video.play().catch(() => showState())
  }
  function showState() {
    const label = video.paused ? 'Play video' : 'Pause video'
    play.setAttribute('aria-label', label)
    play.title = label
    play.innerHTML = icon(video.paused ? 'play' : 'pause')
  }
  function toggle() {
    wantsPlay = video.paused
    sync()
  }
  play.onclick = screen.onclick = toggle
  $('#restart').onclick = () => {
    video.currentTime = 0
    wantsPlay = true
    sync()
  }
  function timeline() {
    const d = Number.isFinite(video.duration) ? video.duration : 9
    seek.max = d
    seek.value = video.currentTime || 0
    seek.style.setProperty('--time', (seek.value / d) * 100 + '%')
    $('.counter').textContent = '0:0' + Math.floor(seek.value) + ' / 0:0' + Math.round(d)
    seek.setAttribute('aria-valuetext', Number(seek.value).toFixed(1) + ' of ' + d + ' seconds')
  }
  video.onplay = video.onpause = showState
  video.ontimeupdate = video.onloadedmetadata = timeline
  video.onerror = () => {
    $('#playback-issue').hidden = false
    showState()
  }
  seek.oninput = () => {
    if (!video.readyState) video.preload = 'metadata'
    video.currentTime = Number(seek.value)
    timeline()
  }
  const expand = $('#expand')
  function expansionState() {
    const expanded = document.fullscreenElement === cinema || cinema.classList.contains('theater')
    expand.setAttribute('aria-label', expanded ? 'Exit expanded view' : 'Expand video')
    if (expanded) {
      inView = true
      sync()
    }
  }
  function theater() {
    const open = cinema.classList.toggle('theater')
    for (const el of [$('#header'), $('.intro'), $('footer'), ...all('main>section:not(.mast)')])
      el.inert = open
    expansionState()
    expand.focus({ preventScroll: true })
  }
  expand.onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (cinema.classList.contains('theater')) return theater()
    try {
      await cinema.requestFullscreen()
    } catch {
      theater()
    }
  }
  scope.listen(document, 'fullscreenchange', expansionState)
  scope.listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && cinema.classList.contains('theater')) theater()
  })
  for (const button of all('[data-brief]')) button.addEventListener('click', sync)
  brief.addEventListener('close', sync)
  scope
    .observe(
      IntersectionObserver,
      ([item]) => {
        inView = item.isIntersecting
        sync()
      },
      { threshold: 0.04 },
    )
    .observe(video)
  scope.listen(document, 'visibilitychange', sync)
  const links = all('.rowlink[data-source]')
  let selected = links[0]
  selected?.classList.add('on')
  function swap(link) {
    if (selected === link) return
    selected.classList.remove('on')
    link.classList.add('on')
    selected = link
    const data = link.dataset
    ui.style.setProperty('--acc', data.color)
    $('#playback-issue').hidden = true
    video.pause()
    video.poster = data.source + '.webp'
    video.src = data.source + '.mp4'
    video.setAttribute('aria-label', data.title)
    $('#film-title').textContent = data.title
    $('#transcript').textContent = data.caption
    if (!quiet()) screen.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 410, easing: 'ease-out' })
    timeline()
    sync()
  }
  for (const link of links) {
    link.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') {
        scope.clearTimeout(changing)
        changing = scope.setTimeout(() => swap(link), 125)
      }
    }
    link.onpointerleave = () => scope.clearTimeout(changing)
    link.onfocus = () => {
      scope.clearTimeout(changing)
      swap(link)
    }
  }

  // Pointer lighting and tilt are independent from the video timeline.
  const mast = $('.mast')
  function look(x = 0, y = 0) {
    screen.style.setProperty('--rx', -y * 4.3 + 'deg')
    screen.style.setProperty('--ry', x * 5.6 + 'deg')
    screen.style.setProperty('--px', (x + 1) * 50 + '%')
    screen.style.setProperty('--py', (y + 1) * 50 + '%')
  }
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max))
  mast.onpointermove = (e) => {
    if (
      quiet() ||
      e.pointerType !== 'mouse' ||
      document.fullscreenElement ||
      cinema.classList.contains('theater')
    )
      return
    const box = screen.getBoundingClientRect()
    look(
      clamp((2 * (e.clientX - box.left)) / box.width - 1, -1, 1),
      clamp((2 * (e.clientY - box.top)) / box.height - 1, -1, 1),
    )
  }
  mast.onpointerleave = () => look()
  const observer = scope.observe(
    IntersectionObserver,
    (changes) => {
      for (const item of changes)
        if (item.isIntersecting) {
          item.target.classList.remove('pending')
          observer.unobserve(item.target)
        }
    },
    { rootMargin: '0px 0px -4%' },
  )
  for (const el of all('.reveal'))
    if (el.getBoundingClientRect().top > innerHeight && !quiet()) {
      el.classList.add('pending')
      observer.observe(el)
    }

  // A projected particle loop follows the actual scroll position, including reverse scroll.
  const signal = $('#signal'),
    ctx = signal?.getContext('2d'),
    steps = all('.explain article'),
    nodes = all('.nodes a'),
    edge = $('.edge')
  let ax = 0,
    ay = 0,
    phase = 0,
    stage = null,
    queued = false
  const tone = getComputedStyle(ui).getPropertyValue('--acc').trim()
  function draw() {
    const w = signal.clientWidth,
      h = signal.clientHeight,
      r = Math.min(w * 0.424, h * 0.425),
      dpi = Math.min(devicePixelRatio, 2)
    if (!r) return
    if (signal.width !== Math.round(w * dpi) || signal.height !== Math.round(h * dpi)) {
      signal.width = Math.round(w * dpi)
      signal.height = Math.round(h * dpi)
    }
    ctx.setTransform(dpi, 0, 0, dpi, (w * dpi) / 2, (h * dpi) / 2)
    ctx.clearRect(-w / 2, -h / 2, w, h)
    const gradient = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.2)
    gradient.addColorStop(0, tone + '00')
    gradient.addColorStop(0.66, tone + '13')
    gradient.addColorStop(1, tone + '00')
    ctx.fillStyle = gradient
    ctx.fillRect(-w / 2, -h / 2, w, h)
    const rotation = phase * 2.7 + ax * 0.17
    for (let i = 0; i < 1760; i++) {
      const t = i * 2.399963,
        offset = i * 0.02513 + rotation,
        z = Math.sin(offset),
        u = 0.095 * Math.cos(offset)
      const dist = r * (0.94 + u + 0.085 * Math.cos(3 * t + rotation * 2) + 0.045 * Math.cos(7 * t - phase))
      const a = t + rotation,
        px = dist * Math.cos(a) + z * ax * 0.15 * r,
        py = dist * Math.sin(a) + z * ay * 0.15 * r
      ctx.fillStyle = i % 7 ? tone : '#ffffff'
      ctx.globalAlpha = 0.5 + 0.4 * z
      const size = (1.4 + z * 0.7) * (i % 71 === 0 ? 2 : 1)
      ctx.fillRect(px, py, size, size)
    }
    ctx.globalAlpha = 1
  }
  function update() {
    queued = false
    const max = document.documentElement.scrollHeight - innerHeight
    $('#header').classList.toggle('scrolled', scrollY > 18)
    $('#header').style.setProperty('--progress', clamp(scrollY / Math.max(max, 1)))
    screen.style.setProperty('--drift', (quiet() ? 0 : -Math.min(20, scrollY * 0.045)) + 'px')
    if (!signal) return
    const middle = innerHeight * (innerWidth > 675 ? 0.52 : 0.71),
      rects = steps.map((el) => el.getBoundingClientRect())
    const centers = rects.map((b) => b.top + b.height / 2)
    phase = clamp((middle - centers[0]) / (centers[2] - centers[0]))
    if (!quiet()) phase = phase * 1.1 - 0.05
    const i = centers.reduce(
      (best, n, j) => (Math.abs(n - middle) < Math.abs(centers[best] - middle) ? j : best),
      0,
    )
    const isException = edge.open && edge.getBoundingClientRect().top < innerHeight * 0.98 && i === 2
    const active = isException ? edge : steps[i]
    if (stage !== active) {
      stage = active
      $('#phase').textContent = active.dataset.label
      $('#event').textContent = active.dataset.value
      if (!quiet())
        $('.readout').animate(
          [
            { opacity: 0, transform: 'translateY(9px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 370, easing: 'ease-out' },
        )
      nodes.forEach((node, j) => {
        if (j === i) node.setAttribute('aria-current', 'step')
        else node.removeAttribute('aria-current')
        node.classList.toggle('lit', j <= i)
        steps[j].classList.toggle('here', i === j)
      })
    }
    $('.nodes').style.setProperty('--done', clamp(phase) * 100 + '%')
    if (quiet()) phase = 0
    if (rects[0].top < innerHeight * 1.6 && rects[2].bottom > -innerHeight) draw()
  }
  function schedule() {
    if (!queued) {
      queued = true
      scope.requestAnimationFrame(update)
    }
  }
  if (signal) {
    edge.ontoggle = schedule
    $('.flow').onpointermove = (e) => {
      if (quiet() || e.pointerType !== 'mouse') return
      const r = signal.getBoundingClientRect()
      ax = clamp((e.clientX - r.left) / r.width - 0.5, -1, 1)
      ay = clamp((e.clientY - r.top) / r.height - 0.5, -1, 1)
      schedule()
    }
    $('.flow').onpointerleave = () => {
      ax = ay = 0
      schedule()
    }
  }
  scope.listen(reduce, 'change', (e) => {
    ui.classList.toggle('still', e.matches)
    wantsPlay = !quiet()
    look()
    ax = ay = 0
    sync()
    schedule()
  })
  scope.listen(window, 'motionchange', () => {
    look()
    ax = ay = 0
    schedule()
  })
  scope.listen(window, 'scroll', schedule, { passive: true })
  scope.observe(ResizeObserver, schedule).observe(document.body)
  scope.listen(window, 'resize', schedule)
  update()
}
