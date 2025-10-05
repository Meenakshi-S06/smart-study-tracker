// EduGrid/backend/routes/utils.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

/** Reads content from a specified JSON file (e.g., 'users.json'). */
const getFileContent = (filename) => {
    try {
        const data = fs.readFileSync(path.join(dataDir, filename), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

/** Writes content to a specified JSON file. */
const saveFileContent = (filename, content) => {
    fs.writeFileSync(path.join(dataDir, filename), JSON.stringify(content, null, 2), 'utf8');
};

module.exports = { getFileContent, saveFileContent };