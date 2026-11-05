/** PNG imports are embedded as data URLs in the brand client bundle. */
declare module '*.png' {
  const url: string
  export default url
}
