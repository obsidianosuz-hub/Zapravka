const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src');
const oldString = 'http://127.0.0.1:3000';
const newString = 'http://192.168.199.204:3000';

function replaceInDirectory(dir) {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceInDirectory(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes(oldString)) {
                content = content.split(oldString).join(newString);
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated ${fullPath}`);
            }
        }
    });
}

replaceInDirectory(directoryPath);
console.log("Done");
