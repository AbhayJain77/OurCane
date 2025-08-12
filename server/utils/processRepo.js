const fetch = require("node-fetch");
const fs = require("fs");
const path = require("path");


const TARGET_EXTENSIONS = [".js", ".jsx", ".html"];
const GITHUB_API = "https://api.github.com";
const GITHUB_TOKEN = null; // Optional GitHub token
const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg"];
const { execSync } = require("child_process");


function getHeaders() {
  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "image-src-extractor",
  };
  if (GITHUB_TOKEN) headers["Authorization"] = `Bearer ${GITHUB_TOKEN}`;
  return headers;
}

function parseRepoUrl(url) {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error("Invalid GitHub repo URL");
  return { owner: match[1], repo: match[2] };
}

async function getDefaultBranchSha(owner, repo) {
  console.log("[INFO] Fetching default branch SHA...");
  const repoRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: getHeaders(),
  });
  const repoInfo = await repoRes.json();
  if (!repoInfo.default_branch) throw new Error("Default branch not found");

  const branch = repoInfo.default_branch;

  const branchRes = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/branches/${branch}`,
    { headers: getHeaders() }
  );
  const branchInfo = await branchRes.json();
  if (!branchInfo.commit?.commit?.tree?.sha)
    throw new Error("Missing commit SHA in branch data");

  return branchInfo.commit.commit.tree.sha;
}

async function getRepoTree(owner, repo, sha) {
  console.log("[INFO] Fetching full repo tree...");
  const treeRes = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${sha}?recursive=1`,
    {
      headers: getHeaders(),
    }
  );
  const tree = await treeRes.json();
  return tree.tree || [];
}

function filterTargetFiles(tree) {
  return tree
    .filter(
      (item) =>
        item.type === "blob" &&
        TARGET_EXTENSIONS.some((ext) => item.path.endsWith(ext))
    )
    .map((item) => item.path);
}

function filterImageFiles(tree) {
  return tree
    .filter(
      (item) =>
        item.type === "blob" &&
        IMAGE_EXTENSIONS.some((ext) => item.path.toLowerCase().endsWith(ext))
    )
    .map((item) => item.path);
}


async function fetchRawFile(owner, repo, branch, filePath) {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`[WARN] Failed to fetch ${filePath}: ${res.status}`);
    return null;
  }
  return await res.text();
}

async function fetchRawBinaryFile(owner, repo, branch, filePath) {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`[WARN] Failed to fetch image ${filePath}: ${res.status}`);
    return null;
  }
  return await res.buffer();
}

async function saveFileLocally(baseDir, relativePath, content) {
  const fullPath = path.join(baseDir, relativePath);
  await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.promises.writeFile(fullPath, content, "utf-8");
  console.log(`[INFO] Saved file locally: ${fullPath}`);
}

async function saveBinaryFileLocally(baseDir, fileName, buffer) {
  const fullPath = path.join(baseDir, fileName);
  await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.promises.writeFile(fullPath, buffer);
  console.log(`[INFO] Saved image file: ${fullPath}`);
}

async function processRepo(repoUrl) {
  const { owner, repo } = parseRepoUrl(repoUrl);
  const branchSha = await getDefaultBranchSha(owner, repo);
  const tree = await getRepoTree(owner, repo, branchSha);

  const codeFiles = filterTargetFiles(tree);
  const imageFiles = filterImageFiles(tree);

  console.log(`[INFO] Found ${codeFiles.length} code files.`);
  console.log(`[INFO] Found ${imageFiles.length} image files.`);

  const downloadBaseDir = path.resolve(__dirname, "downloaded_files");
  const imagesDir = path.join(downloadBaseDir, "images");

  // Download code files
  for (const filePath of codeFiles) {
    console.log(`[DEBUG] Fetching code file: ${filePath}`);
    const raw = await fetchRawFile(owner, repo, "master", filePath); // consider using real default branch
    if (raw) {
      await saveFileLocally(downloadBaseDir, filePath, raw);
    }
  }

  // Download image files
  for (const imagePath of imageFiles) {
    console.log(`[DEBUG] Fetching image: ${imagePath}`);
    const imageBuffer = await fetchRawBinaryFile(owner, repo, "master", imagePath);
    if (imageBuffer) {
      await saveBinaryFileLocally(imagesDir, path.basename(imagePath), imageBuffer);
    }
  }

  try {
    console.log("[INFO] Generating captions for downloaded images...");
    execSync("python3 caption_images.py", { stdio: "inherit" }); // Assumes Python 3 and correct env
  } catch (err) {
    console.error("[ERROR] Failed to generate captions:", err);
  }
  
  return {
    message: `Downloaded ${codeFiles.length} code files and ${imageFiles.length} image files.`,
    captionsPath: "downloaded_files/image_captions.json"
  };
  
}


module.exports = { processRepo };
