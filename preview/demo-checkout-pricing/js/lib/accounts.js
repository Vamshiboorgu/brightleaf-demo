// Demo accounts for this test store. Real stores never ship credentials to the browser.
export const ACCOUNTS = [
  { email: "demo@brightleaf.test", password: "Demo1234", name: "Dana Demo", role: "customer" },
  { email: "staff@brightleaf.test", password: "Staff1234", name: "Sam Staff", role: "staff" },
  { email: "admin@brightleaf.test", password: "Admin1234", name: "Avery Admin", role: "admin" },
];

export function findAccount(email) {
  return ACCOUNTS.find((item) => item.email === email.trim().toLowerCase()) ?? null;
}
