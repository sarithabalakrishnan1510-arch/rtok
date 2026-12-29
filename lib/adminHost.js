// the admin app lives on its own address so that the phone installs it as a second app
export const ADMIN_HOST = 'rtok-admin.vercel.app';
export const isAdminHost = (h) => /^rtok-admin\./.test(String(h || ''));
