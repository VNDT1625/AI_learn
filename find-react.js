const fs = require('fs');
const path = require('path');

function findReact(dir) {
  if (dir.includes('node_modules')) {
    if (fs.existsSync(path.join(dir, 'react', 'package.json'))) {
      console.log('React found at:', dir);
    }
  }
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
    fs.readdirSync(dir).forEach(file => {
      const fullPath = path.join(dir, file);
      if (file !== '.git' && file !== '.next') {
        try {
          if (fs.statSync(fullPath).isDirectory()) {
            findReact(fullPath);
          }
        } catch(e) {}
      }
    });
  }
}

findReact('.');
