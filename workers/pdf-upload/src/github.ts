interface CommitResult {
  sha: string;
  url: string;
}

/**
 * Commit a file to a GitHub repo using the Contents API.
 * If the file already exists, updates it (requires the existing SHA).
 */
export async function commitFile(
  repo: string,
  token: string,
  filePath: string,
  contentBase64: string,
  message: string,
): Promise<CommitResult> {
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;

  // Check if file exists (need its SHA to update)
  let existingSha: string | undefined;
  const getRes = await fetch(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'portfolio-pdf-upload-worker',
    },
  });
  if (getRes.ok) {
    const existing = (await getRes.json()) as { sha: string };
    existingSha = existing.sha;
  }

  // Create or update
  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'portfolio-pdf-upload-worker',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      content: contentBase64,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const body = await putRes.text();
    throw new Error(`GitHub API ${putRes.status}: ${body}`);
  }

  const result = (await putRes.json()) as { commit: { sha: string; html_url: string } };
  return { sha: result.commit.sha, url: result.commit.html_url };
}
