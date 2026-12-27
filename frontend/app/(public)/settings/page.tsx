import { redirect } from 'next/navigation';

/** The tabs are on every account page, so there is no separate menu page. */
export default function SettingsIndex() {
  redirect('/settings/profile');
}
