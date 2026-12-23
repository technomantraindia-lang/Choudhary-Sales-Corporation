import { renderToString } from 'react-dom/server'
import { render } from './app'
import type { Route } from './links'

export const html = async (r: Route) => renderToString(await render(r))
