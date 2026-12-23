import type { createIndustryScene as Create } from '../../../src/components/industryScene'

/**
 * The 3D scene is a file of its own, fetched only when it is needed. It works on web hosting only: a page opened by
 * double-click (file://) may not use pictures in WebGL, so there IndustriesSection shows the cards and never asks for it.
 */
export const createIndustryScene: typeof Create = async (input) => {
  const url = new URL('assets/industry-scene.js', document.baseURI).href
  const scene = (await import(url)) as { createIndustryScene: typeof Create }
  return scene.createIndustryScene(input)
}
