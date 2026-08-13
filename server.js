const express = require('express');
const path = require('path');
const app = express();

app.use(express.json({ limit: '10mb' })); // Allow large image payloads
app.use(express.static(path.join(__dirname))); // Serve frontend HTML

// Configuration (Replace with your actual GitHub Details)
const GITHUB_TOKEN = 'YOUR_GITHUB_PERSONAL_ACCESS_TOKEN';
const GITHUB_USERNAME = 'YOUR_GITHUB_USERNAME';
const REPO_NAME = 'YOUR_REPOSITORY_NAME';
const BRANCH = 'main'; // or 'master'

app.post('/api/upload', async (req, res) => {
    const { filename, content } = req.body;

    if (!filename || !content) {
        return res.status(400).json({ error: 'Missing filename or file content.' });
    }

    const filePath = `uploads/${filename}`; // Saves inside an 'uploads' folder in your repo
    const githubApiUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/contents/${filePath}`;

    try {
        const response = await fetch(githubApiUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${GITHUB_TOKEN}`,
                'Content-Type': 'application/json',
                'User-Agent': 'Node.js-Image-Uploader'
            },
            body: JSON.stringify({
                message: `Upload image ${filename} via web app`,
                content: content,
                branch: BRANCH
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Construct the Raw GitHub URL
            const rawUrl = `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${REPO_NAME}/${BRANCH}/${filePath}`;
            return res.json({ success: true, url: rawUrl });
        } else {
            return res.status(response.status).json({ error: data.message || 'GitHub API error' });
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Server error communicating with GitHub.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});