import { addons } from 'storybook/manager-api'
import { themes } from 'storybook/theming'
import { version } from '../../package.json'

addons.setConfig({
  theme: {
    ...themes.normal,
    brandTitle: `Nuxt Layer Basic v${version}`,
  },
})
