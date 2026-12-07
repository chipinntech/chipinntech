// Accounts allowed into the Ops Console.
// Keep in step with isAdmin() in firestore.rules, which is what actually
// protects the data; this list only decides who the console lets in.
export const OPS_ADMIN_EMAILS = ['silaskwarteng17@gmail.com'];

export const isOpsAdmin = (user) =>
  !!user &&
  user.emailVerified === true &&
  OPS_ADMIN_EMAILS.includes((user.email || '').toLowerCase());
