import { redirect } from 'next/navigation';

export default function PublicPptRedirect() {
  redirect('/admin/ppt-builder');
}
