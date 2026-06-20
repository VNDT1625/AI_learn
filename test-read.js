const fs = require('fs');
console.log(fs.readFileSync('frontend/app/login/page.tsx', 'utf8').substring(0, 150));
