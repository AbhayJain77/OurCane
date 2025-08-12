import { useState } from "react";

export default function App() {
  const [githubLink, setGithubLink] = useState("");
  const [username, setUsername] = useState("");
  const [repo, setRepo] = useState("");

  const handleSubmit = async () => {
    const finalURL = githubLink || `https://github.com/${username}/${repo}`;
  
    try {
      const response = await fetch('http://localhost:5000/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoURL: finalURL }),
      });
  
      const data = await response.json();
      console.log('✅ Extraction result:', data.imageData);
  
      // Optionally, display result on page (e.g., setState to show it)
  
    } catch (err) {
      console.error('❌ Error:', err);
    }
  };
  
  

  const linkFilled = githubLink.trim().length > 0;
  const userRepoFilled = username.trim().length > 0 || repo.trim().length > 0;

  return (
    <div className="min-h-screen bg-gray-950 text-white px-4 py-10 font-sans">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl font-extrabold text-teal-400 tracking-tight">
          OurCane
        </h1>
        <p className="mt-4 text-xl text-gray-300 italic">
          AI-powered Accessibility for Your Codebase
        </p>
        <p className="text-md mt-1 text-gray-400">
          Make your images meaningful with smart, automatic alt tags
        </p>
        <p className="text-sm mt-1 text-gray-500">
          No setup required. Just drop in your codebase — we’ll make it inclusive.
        </p>
      </div>

      <div className="mt-12 max-w-2xl mx-auto bg-gray-900 p-6 rounded-2xl shadow-xl border border-gray-800">
        <h2 className="text-xl font-semibold text-teal-300 mb-4">
          Submit GitHub Repository
        </h2>

        {/* Full link input */}
        <label className="block text-sm text-gray-400 mb-1">Paste Full GitHub Link</label>
        <input
          type="text"
          placeholder="https://github.com/username/repo"
          value={githubLink}
          onChange={(e) => setGithubLink(e.target.value)}
          className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-teal-500 mb-6"
          disabled={userRepoFilled}
        />

        {/* OR Divider */}
        <div className="relative my-6 text-center">
          <hr className="border-gray-700" />
          <span className="absolute inset-0 -top-3 bg-gray-900 px-3 text-gray-500 text-sm">OR</span>
        </div>

        {/* Username/Repo inputs */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">GitHub Username</label>
            <input
              type="text"
              placeholder="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-teal-500"
              disabled={linkFilled}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Repository Name</label>
            <input
              type="text"
              placeholder="repo-name"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-teal-500"
              disabled={linkFilled}
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-3 bg-teal-500 hover:bg-teal-600 rounded-lg font-bold transition disabled:opacity-40"
          disabled={!githubLink && (!username || !repo)}
        >
          Submit
        </button>
      </div>

      <div className="mt-10 max-w-md mx-auto text-center bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow">
        <h3 className="text-lg font-medium text-gray-300 mb-3">Processed Your Repo?</h3>
        <button className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold">
          Download Updated Repo
        </button>
      </div>
    </div>
  );
}
