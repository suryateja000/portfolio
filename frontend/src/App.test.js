import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

jest.mock('react-markdown', () => function MockReactMarkdown({ children }) {
  return <>{children}</>;
});

jest.mock('@lobehub/icons', () => ({
  LangGraph: function MockLangGraph() {
    return <span>LangGraph</span>;
  },
}));

let container = null;
let root = null;

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  if (root) {
    act(() => {
      root.unmount();
    });
  }
  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
  }
  container = null;
  root = null;
});

test('renders portfolio greeting', () => {
  act(() => {
    root.render(<App />);
  });
  expect(container.textContent).toMatch(/Surya/i);
});
