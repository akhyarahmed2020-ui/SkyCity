import '@fontsource/jersey-15/latin-400.css';
import './app.css';
import { App } from '@capacitor/app';
import { createRef, h, render } from 'preact';
import { Game } from './core/Game';
import { flush, load, save } from './saves/storage';

const start = async () => {
  const [saved] = await Promise.all([load(), document.fonts.load('20px "Jersey 15"').catch(() => null)]);
  const game = createRef<Game>();
  render(h(Game, { saved, save, ref: game } as any), document.getElementById('app')!);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    else game.current?.forceUpdate();
  });
  // Android's back button closes what is open first, then leaves the app running in the background.
  App.addListener('backButton', () => {
    if (!game.current?.back()) App.minimizeApp();
  }).catch(() => {});
};
start();
