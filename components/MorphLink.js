'use client';

import Link from 'next/link';
import { StoryMorphCard } from '@sebenarnya/design-system';

// StoryMorphCard is a Client Component: next/link is passed here, on the client side, because a
// component cannot be sent as a prop from a Server Component.
export default function MorphLink(props) {
  return <StoryMorphCard {...props} linkAs={Link} />;
}
