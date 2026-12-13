import { redirect } from 'next/navigation';

export default function AdminQuotesRedirect() {
  redirect('/admin/songs/upload#quotes-marquee');
}
