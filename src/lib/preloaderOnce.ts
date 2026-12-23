/** Runs before the first paint: visitors who already saw the loader in this visit do not see it again. */
export const PRELOADER_ONCE = `try{sessionStorage.getItem('csc-seen')?document.documentElement.classList.add('seen'):sessionStorage.setItem('csc-seen','1')}catch(e){}`
