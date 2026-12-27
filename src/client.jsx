import { screens } from './screens.js'
import { hydrateRoot } from 'react-dom/client'
import { findPage, pageKind } from './content/site.js'

const route = findPage(location.pathname.replace(/index\.html$/, ''))
if (route)
  screens[pageKind(route)]().then(({ default: Page }) =>
    hydrateRoot(document.getElementById('root'), <Page page={route} />),
  )
