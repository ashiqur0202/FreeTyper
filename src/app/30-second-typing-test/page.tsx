import DurationTestPage, { durationMetadata } from '@/components/tools/DurationTestPage';

export const metadata = durationMetadata(30);

export default function Page() {
  return <DurationTestPage seconds={30} />;
}
