import { delay, http, HttpResponse } from 'msw';

export const handlers = [
  http.post(/\/graphql$/i, async ({ request }) => {
    const body = await request.json().catch(() => ({}));
    if (!body.query?.includes('subscription')) return;

    const boundary = 'graphql';
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(
          encoder.encode(
            `--${boundary}\r\ncontent-type: application/json\r\n\r\n{}\r\n`
          )
        );
        await delay(50);
        controller.enqueue(
          encoder.encode(
            `--${boundary}\r\ncontent-type: application/json\r\n\r\n${JSON.stringify(
              {
                payload: { errors: [{ message: 'Simulated error' }] },
              }
            )}\r\n`
          )
        );
        controller.enqueue(encoder.encode(`--${boundary}--\r\n`));
        controller.close();
      },
    });

    return new HttpResponse(stream, {
      headers: {
        'Content-Type': `multipart/mixed; boundary=${boundary}`,
        'Transfer-Encoding': 'chunked',
      },
    });
  }),
];
