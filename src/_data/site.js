module.exports = {
  name: "Raghav Kohli",
  email: "raghavkohli31@gmail.com",
  linkedin: "https://www.linkedin.com/in/raghavkohli/", // <-- confirm/replace
  github: "https://github.com/raghavk31", // "" to hide
  scholar: "",   // <-- Google Scholar URL, or "" to hide
  substack: "",  // <-- Substack URL, or "" to hide
  url: "https://raghavkohli.xyz",
  // the thoughts journal (worker/): the API's URL once deployed. Only the owner key writes, so there
  // is no bot check to configure. For a local build against `wrangler dev`:
  //   THOUGHTS_API=http://localhost:8788 npx eleventy --serve
  // Cloudflare Web Analytics: on only in the production build, the deploy workflow's run on main
  // (GitHub Actions sets both variables). Local builds, `eleventy --serve` and any other branch get no beacon.
  analytics: process.env.GITHUB_ACTIONS === "true" && process.env.GITHUB_REF === "refs/heads/main",
  thoughtsApi: process.env.THOUGHTS_API !== undefined ? process.env.THOUGHTS_API : "https://thoughts.raghavkohli31.workers.dev",
};
