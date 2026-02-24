import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import { HttpLink } from '@apollo/client/link/http';
import { ApolloProvider } from '@apollo/client/react';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';

const client = new ApolloClient({
  cache: new InMemoryCache(),
  link: new HttpLink({ uri: '/graphql' }),
});

const SUB = gql`
  subscription NumberIncremented {
    numberIncremented
  }
`;

function App() {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const start = () => {
    setStatus('subscribing');
    setError(null);
    const sub = client.subscribe({ query: SUB }).subscribe({
      next: ({ data, error: e }) => {
        if (e) {
          setError(e.message);
          setStatus('error');
          sub.unsubscribe(); // triggers AbortError
        } else {
          setStatus('data');
        }
      },
      complete: () => setStatus('complete'),
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AbortError reproduction</h1>
      <button onClick={start}>Start subscription</button>
      <p>Status: {status}</p>
      {error && <p>Error: {error}</p>}
      <p style={{ color: '#666', marginTop: 20 }}>
        Check console for: Uncaught AbortError: BodyStreamBuffer was aborted
      </p>
    </div>
  );
}

async function init() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser.js');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
  createRoot(document.getElementById('root')).render(
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  );
}

init();
