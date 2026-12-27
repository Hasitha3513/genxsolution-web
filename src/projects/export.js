export function download(name, body, mime = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: mime + ';charset=utf-8' }))
  a.download = 'GenX-demo-' + name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
export const csv = (name, rows) =>
  download(
    name + '.csv',
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^(?=[\s]*[=+@-])/, "'")
                .replaceAll('"', '""') +
              '"',
          )
          .join(','),
      )
      .join('\r\n'),
    'text/csv',
  )

export function saveImage(app, toast) {
  return function sampleImage(title, id, rows) {
    const paper = document.createElement('canvas'),
      g = paper.getContext('2d'),
      image = document.getElementById('scene')
    paper.width = 1080
    paper.height = 720 + rows.length * 90
    const h = paper.height
    g.fillStyle = '#0d1422'
    g.fillRect(0, 0, 1080, h)
    if (image.naturalWidth) g.drawImage(image, 0, -54, 1080, 608)
    const fog = g.createLinearGradient(0, 0, 0, 550)
    fog.addColorStop(0, '#0d142262')
    fog.addColorStop(1, '#0d1422')
    g.fillStyle = fog
    g.fillRect(0, 0, 1080, 555)
    const text = (s, y, size, color = '#fff', font = 'DM') => {
      g.font = size + 'px ' + font
      g.fillStyle = color
      g.fillText(s, 66, y, 946)
    }
    text('GENX  /  SAMPLE  ' + id, 88, 34, '#fff', 'Mono')
    text(title, 510, 76)
    rows.forEach((v, i) => {
      text(v, 616 + i * 90, 40)
      g.fillStyle = '#ffffff30'
      g.fillRect(66, 643 + i * 90, 946, 2)
    })
    text(
      'DEMO ONLY  /  ' + (app === 'retail' ? 'NO PAYMENT MADE' : 'NOT VALID FOR ADMISSION OR TRAVEL'),
      h - 65,
      29,
      '#ffda92',
      'Mono',
    )
    paper.toBlob((blob) => {
      if (blob) download(app + '-' + id + '.png', blob, 'image/png')
      else toast('Image export unavailable')
    }, 'image/png')
  }
}
