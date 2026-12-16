import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App';
import './styles.css';

let root: Root | undefined;

function loadStyles() {
  const id = 'associate-communications-styles';
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = new URL('./associate-communications.css', import.meta.url).href;
  document.head.appendChild(link);
}

function removeStyles() {
  document.getElementById('associate-communications-styles')?.remove();
}

export async function bootstrap() { return Promise.resolve(); }
export async function mount() {
  loadStyles();
  const container = document.getElementById('associate-communications');
  if (!container) throw new Error('Associate Communications mount element was not found');
  root = createRoot(container);
  root.render(<App/>);
}
export async function unmount() {
  root?.unmount();
  root = undefined;
  removeStyles();
}
