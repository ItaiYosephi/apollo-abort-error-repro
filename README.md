# Apollo AbortError Reproduction

Minimal reproduction for [apollographql/apollo-client#13125](https://github.com/apollographql/apollo-client/issues/13125).

**Bug:** Calling `subscription.unsubscribe()` in the `next` handler when receiving a GraphQL error during a multipart HTTP subscription causes `Uncaught AbortError: BodyStreamBuffer was aborted`.

## Run

```bash
npm install
npm start
```

1. Open http://localhost:3000
2. Click "Start subscription"
3. Check console for `AbortError: BodyStreamBuffer was aborted`

## Structure

- `src/index.jsx` – Apollo Client + subscription that calls `unsubscribe()` on error
- `src/mocks/` – MSW handler returning multipart response with error chunk
- `public/mockServiceWorker.js` – MSW worker (generated via `npx msw init public/`)
