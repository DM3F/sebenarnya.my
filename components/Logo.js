import Image from 'next/image';
import Link from 'next/link';
import { withBase } from '@/lib/basePath';

// Site wordmark (sebenarnya.my, "benar" in red); clicking it goes back to the main page.
// 200×24 keeps the file's 947×114 ratio; CSS sets the rendered height per breakpoint.
export default function Logo() {
  return (
    <Link href="/" className="logo-link" aria-label="Sebenarnya.my – Laman utama">
      <Image
        src={withBase('/images/logo/wordmark.png')}
        alt="Sebenarnya.my"
        width={200}
        height={24}
        priority
      />
    </Link>
  );
}
