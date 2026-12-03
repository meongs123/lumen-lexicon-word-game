// Lumen Lexicon — boot: one Game owns the page. No build step, no network,
// no libraries: the page, its styles and its modules are the whole game.
import { Game } from './game.js';

const game = new Game(document);

// A handle for the screenshot harness and for manual play-testing.
window.lumen = game;
