export function initSignal(scope) {
  const { $, all, ui } = scope

  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const quiet = () => ui.classList.contains('still') || reduce.matches
  const landing = $('.panorama'),
    map = $('.network'),
    layout = $('.collection')
  if (map) {
    const stops = all('.junction'),
      lanes = all('.net-board .rail'),
      note = $('.net-note'),
      initial = note.textContent
    function illuminate(index) {
      lanes.forEach((lane, j) => lane.classList.toggle('passing', Number(lane.dataset.wire) === index))
      note.textContent = index < 0 ? initial : stops[index].dataset.caption
      map.classList.toggle('transmitting', index >= 0)
    }
    stops.forEach((node, i) => {
      node.onpointerenter = () => illuminate(i)
      node.onfocus = () => illuminate(i)
      node.onblur = node.onpointerleave = () => illuminate(-1)
      node.querySelector('img').style.viewTransitionName = 'gx-model-' + (i + 1)
    })
    const observe = scope.observe(IntersectionObserver, ([e]) =>
      map.classList.toggle('visible', e.isIntersecting),
    )
    observe.observe(map)
  }
  if (layout) {
    const picks = all('button[data-layout]'),
      board = $('.hub-net'),
      grid = $('.covers')
    picks.forEach(
      (btn) =>
        (btn.onclick = () => {
          if (layout.dataset.layout === btn.dataset.layout) return
          layout.dataset.layout = btn.dataset.layout
          picks.forEach((n) => n.setAttribute('aria-pressed', btn === n))
          const surface = btn.dataset.layout === 'grid' ? grid : board
          if (!quiet())
            surface.animate(
              [
                { opacity: 0.25, transform: 'translateY(14px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              { duration: 540, easing: 'cubic-bezier(.17,.9,.2,1)' },
            )
          dispatchEvent(new Event('scroll'))
        }),
    )
  }
  const related = all('.reel-link')
  related.forEach((btn) => {
    const select = () => related.forEach((other) => other.classList.toggle('focus', other === btn))
    btn.onfocus = select
    btn.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') select()
    }
  })
  const process = $('#process')
  if (process) {
    // The intro adds scroll space after hydration, below the initial fragment position.
    const anchor = location.hash
    if (anchor === '#process' || anchor === '#technologies') {
      scope.requestAnimationFrame(() => {
        if (location.hash === anchor) $(anchor)?.scrollIntoView({ block: 'start', behavior: 'instant' })
      })
    }
    const move = () => {
      const r = process.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return
      const amount = quiet() ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.76 - r.top) / (r.height * 0.72)))
      process.style.setProperty('--draw', amount)
      ;[...process.querySelectorAll('article')].forEach((item, i) =>
        item.classList.toggle('shown', amount > i / 4),
      )
    }
    scope.listen(window, 'scroll', move, { passive: true })
    scope.listen(window, 'motionchange', move)
    scope.listen(window, 'resize', move)
    move()
  }
}
