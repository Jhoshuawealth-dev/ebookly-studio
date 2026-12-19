export type AuthPortal = "reader" | "vendor";
export function portalDestination(portal: AuthPortal) {
  return portal === "vendor" ? "/vendor" : "/marketplace";
}
export function portalSignIn(portal: AuthPortal) {
  return portal === "vendor" ? "/vendor/signin" : "/signin";
}
export function portalSignUp(portal: AuthPortal) {
  return portal === "vendor" ? "/vendor/signup" : "/signup";
}
