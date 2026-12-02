import type { Metadata } from 'next';
import CommunityView from '@/components/community/CommunityView';
import { authConfigured } from '@/lib/auth-config';

// Not for search engines in v1 (posts are written by visitors); no canonical, not in the sitemap.
export const metadata: Metadata = {
  title: 'Typing Community — Tips, Questions and Runs',
  description: 'Ask questions, share a run and swap typing tips with other typists on FreeTyper.',
  robots: { index: false, follow: false },
};

export default function CommunityPage() {
  return (
    <div className="px-6 py-10 sm:px-10 lg:px-12">
      <CommunityView enabled={authConfigured()} />
    </div>
  );
}
