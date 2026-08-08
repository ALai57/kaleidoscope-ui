import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, act, waitFor } from '@testing-library/react';
import { RouterProvider } from 'react-router-dom';
// NOTE: deliberately NOT mocking '../App' — we want the real data router so this
// exercises the actual post-login navigation mechanism end to end.
import { router } from '../App';
import { onRedirectCallback } from './AuthProvider';

describe('onRedirectCallback against the real router', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/?code=abc&state=xyz');
  });

  it('drives the mounted router to the returnTo path', async () => {
    render(<RouterProvider router={router} />);
    await waitFor(() => expect(router.state.initialized).toBe(true));

    await act(async () => {
      await onRedirectCallback({ returnTo: '/library' });
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/library');
    });
  });
});
