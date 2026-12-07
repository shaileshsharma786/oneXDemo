import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App';
import './styles.css';

let root: Root | undefined;
export async function bootstrap() { return Promise.resolve(); }
export async function mount() {
  const container = document.getElementById('associate-communications');
  if (!container) throw new Error('Associate Communications mount element was not found');
  root = createRoot(container);
  root.render(<App/>);
}
export async function unmount() { root?.unmount(); root = undefined; }
