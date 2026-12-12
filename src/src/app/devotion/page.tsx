import DailyDevotionClient from '@/components/devotion/DailyDevotionClient';
import { BUILTIN_DEVOTIONS } from '@/lib/dailyDevotionData';

export const dynamic = 'force-dynamic';

export default function DailyDevotionPage() {
  return <DailyDevotionClient entries={BUILTIN_DEVOTIONS} />;
}
