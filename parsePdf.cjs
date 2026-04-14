const fs = require('fs');
const pdf = require('pdf-parse');

let dataBuffer = fs.readFileSync('C:/Users/MANI SHANKAR/Downloads/constitution.pdf');

pdf(dataBuffer).then(function (data) {
    fs.writeFileSync('C:/Users/MANI SHANKAR/OneDrive/Desktop/CIVIC/parsed_pdf.txt', data.text);
}).catch(err => {
    console.error(err);
});
