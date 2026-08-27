import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';

import { appEnv } from '@/lib/env';
import { appRouter } from '@/routes/app-router';

function App() {
  useEffect(() => {
    document.title = appEnv.appTagline;

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute('content', appEnv.appDescription);
    }
  }, []);

  return <RouterProvider router={appRouter} />;
}

export default App;
