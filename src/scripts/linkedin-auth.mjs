import http from "node:http";
import { URL } from "node:url";
import crypto from "node:crypto";

const CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;
const REDIRECT_URI = "http://localhost:3002/callback";
const SCOPES = "openid profile email w_member_social";
const PORT = 3002;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Missing LINKEDIN_CLIENT_ID or LINKEDIN_CLIENT_SECRET env vars.\n" +
      "Run: LINKEDIN_CLIENT_ID=xxx LINKEDIN_CLIENT_SECRET=yyy node src/scripts/linkedin-auth.mjs"
  );
  process.exit(1);
}

const state = crypto.randomBytes(16).toString("hex");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname !== "/callback") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const error = url.searchParams.get("error");
  if (error) {
    const description = url.searchParams.get("error_description") || error;
    res.writeHead(400, { "Content-Type": "text/html" });
    res.end(`<h1>Authorization failed</h1><p>${description}</p>`);
    console.error("Authorization failed:", description);
    shutdown(1);
    return;
  }

  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");

  if (returnedState !== state) {
    res.writeHead(400, { "Content-Type": "text/html" });
    res.end("<h1>State mismatch — possible CSRF</h1>");
    console.error("State mismatch. Expected:", state, "Got:", returnedState);
    shutdown(1);
    return;
  }

  if (!code) {
    res.writeHead(400, { "Content-Type": "text/html" });
    res.end("<h1>Missing authorization code</h1>");
    shutdown(1);
    return;
  }

  try {
    const tokenRes = await fetch(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: REDIRECT_URI,
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
        }),
      }
    );

    const data = await tokenRes.json();

    if (!tokenRes.ok) {
      throw new Error(JSON.stringify(data));
    }

    console.log("\n=== LinkedIn Tokens ===\n");
    console.log("ACCESS_TOKEN:", data.access_token);
    console.log("EXPIRES_IN:", data.expires_in, "seconds");
    if (data.refresh_token) {
      console.log("REFRESH_TOKEN:", data.refresh_token);
      console.log("REFRESH_TOKEN_EXPIRES_IN:", data.refresh_token_expires_in, "seconds");
    } else {
      console.log("REFRESH_TOKEN: (not returned — your app may not have refresh token enabled)");
    }
    console.log("\nAdd to your .env:\n");
    console.log(`LINKEDIN_ACCESS_TOKEN=${data.access_token}`);
    if (data.refresh_token) {
      console.log(`LINKEDIN_REFRESH_TOKEN=${data.refresh_token}`);
    }

    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(
      "<h1>Done!</h1><p>Tokens printed to terminal. You can close this tab.</p>"
    );
    shutdown(0);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/html" });
    res.end(`<h1>Token exchange failed</h1><pre>${err.message}</pre>`);
    console.error("Token exchange failed:", err.message);
    shutdown(1);
  }
});

function shutdown(code) {
  server.close(() => process.exit(code));
  setTimeout(() => process.exit(code), 1000);
}

server.listen(PORT, () => {
  const authUrl =
    `https://www.linkedin.com/oauth/v2/authorization?` +
    new URLSearchParams({
      response_type: "code",
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      state,
      scope: SCOPES,
    }).toString();

  console.log("Open this URL in your browser:\n");
  console.log(authUrl, "\n");
});
