import {wordById} from './speech-data.js?v=care-world-1';
// User-provided cards; do not silently substitute a drawing for a missing asset.
export function picture(id){const word=wordById[id];if(!word)throw new Error('Unknown approved card: '+id);return `<img src="assets/speech/${word.position}/${word.id}.png" class="word-art" alt="" aria-hidden="true" decoding="async">`}
