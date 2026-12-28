import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: { authorized: ({ token }) => token?.fixedAccountsVersion === 1 },
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/partituras/:path*", "/api/users/:path*"],
};
