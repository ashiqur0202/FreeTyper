import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(300);

export default function Page() {
  return <DurationTestPage seconds={300} />;
}
