// What the store's error pages say. They stand apart from what those pages do (error-page.ts), since the
// one of a page that couldn't load at all is sent with every page and does less.
export const ERROR_WORDS = {
  tab: "Something went wrong",
  title: "Something went wrong on our side",
  line: "This page didn't load, and it's nothing you did. Try again in a moment.",
  retry: "Try again",
  home: "Go to the home page",
}
