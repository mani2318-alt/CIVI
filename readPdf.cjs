const fs = require('fs');
const pdf = require('pdf-parse');

let dataBuffer = fs.readFileSync('C:/Users/MANI SHANKAR/Downloads/constitution.pdf');

pdf(dataBuffer).then(function (data) {
    const text = data.text;
    const lines = text.split('\n');

    // Output the first 100 lines to see structure
    for (let i = 0; i < 200; i++) {
        console.log(`[${i}] ${lines[i]}`);
    }
}).catch(err => {
    console.error(err);
});
