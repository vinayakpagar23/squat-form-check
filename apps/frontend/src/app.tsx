import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';

import { createQueryClient } from '@/lib/query/query-client';
import { HomePage } from '@/pages/home/home-page';

export const App = (): ReactElement => {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <HomePage />
    </QueryClientProvider>
  );
};
