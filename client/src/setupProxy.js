const { createProxyMiddleware } = require("http-proxy-middleware");

/**
 * Forwards API routes to the Express app during `npm start` (port 3000).
 * One middleware with an array context keeps the full path (e.g. /admin/login);
 * mounting with app.use("/admin", proxy) can forward /login only and 404 on Express.
 *
 * Set REACT_APP_PROXY_TARGET if the API is not on http://127.0.0.1:8000
 * (restart the dev server after changing env).
 */
module.exports = function (app) {
  const target =
    process.env.REACT_APP_PROXY_TARGET || "http://127.0.0.1:8000";

  /** FastAPI ML service (GrowFarm-main/ML FAST API). Same-origin in dev avoids CORS; target must be running on 5000. */
  const mlTarget =
    process.env.REACT_APP_ML_PROXY_TARGET || "http://127.0.0.1:5000";
  app.use(
    createProxyMiddleware(
      function proxyMl(pathname /*, req */) {
        if (!pathname || typeof pathname !== "string") return false;
        return (
          pathname.startsWith("/Crop_Recommandation") ||
          pathname.startsWith("/Crop_Yield") ||
          pathname.startsWith("/Crop_Diseas")
        );
      },
      {
        target: mlTarget,
        changeOrigin: true,
        timeout: 120000,
        proxyTimeout: 120000,
        logLevel: "silent",
      }
    )
  );

  const paths = [
    "/admin",
    "/farmer",
    "/scheme",
    "/district",
    "/District",
    "/area",
    "/cropdata",
    "/farm",
    "/expert",
    "/trader",
    "/APMC",
    "/training",
    "/insurance",
    "/isha",
  ];

  function shouldProxyApi(pathname /*, req */) {
    if (!pathname || typeof pathname !== "string") return false;
    return paths.some((p) => pathname === p || pathname.startsWith(p + "/"));
  }

  app.use(
    createProxyMiddleware(shouldProxyApi, {
      target,
      changeOrigin: true,
      // Avoid premature 504 while Express/MongoDB respond (default can be tight).
      timeout: 120000,
      proxyTimeout: 120000,
    })
  );
};
