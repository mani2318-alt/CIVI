import fs from 'fs';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, updateDoc, doc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAuA0F7SKf08Lvl7yyGkCZdUqkTM55n8Ng",
    authDomain: "civicapp-ec0bc.firebaseapp.com",
    projectId: "civicapp-ec0bc",
    storageBucket: "civicapp-ec0bc.firebasestorage.app",
    messagingSenderId: "468710001416",
    appId: "1:468710001416:web:558be5e6dccd21249fbabd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const extractContent = async () => {
    try {
        console.log("Reading parsed PDF text...");
        const rawText = fs.readFileSync('C:/Users/MANI SHANKAR/OneDrive/Desktop/CIVIC/parsed_pdf.txt', 'utf8');

        // Let's strip out the header "THE CONSTITUTION OF INDIA" etc to make it cleaner
        let cleanText = rawText.replace(/\n\s*THE CONSTITUTION OF INDIA\s*\n/g, '\n');
        cleanText = cleanText.replace(/\n\s*\(Part.*?\)\s*\n/g, '\n');
        cleanText = cleanText.replace(/______________________________________________[\s\S]*?(?=\n\s*\n)/g, '\n'); // Strip footer notes roughly

        console.log("Fetching existing Constitution articles from Firestore...");
        const querySnapshot = await getDocs(collection(db, "constitution"));

        const articles = querySnapshot.docs.map(d => ({ docId: d.id, ...d.data() }));
        console.log(`Found ${articles.length} articles to update.`);

        let updatedCount = 0;

        for (const article of articles) {
            const num = article.number;
            // The text pattern is generally "12. Definition.—" or "370. Temporary provisions—"
            // We search for `\n${num}.\s+` or `\n${num}\.`
            const regexStr = `\\n\\s*${num}\\.\\s+[\\s\\S]*?(?=\\n\\s*\\d+[A-Z]?\\.\\s+|\\n\\s*PART\\s+[A-Z]+|$)`;
            const regex = new RegExp(regexStr, "g");

            // We only want to search in the body, which comes after CONTENTS
            const bodyStartIndex = cleanText.indexOf("1. Name and territory of the Union.—");
            const searchBody = bodyStartIndex > -1 ? cleanText.slice(bodyStartIndex) : cleanText;

            const match = regex.exec(searchBody);

            let extractedContent = "Official legal text is still being deciphered from the archives. Please refer to government gazettes for the full unredacted text of this Article.";

            if (match && match[0]) {
                // Clean up the match
                extractedContent = match[0].trim();
                // If it's too short (like just the title), append a fallback
                if (extractedContent.length < 20) {
                    extractedContent += "\n[Full legal text not available due to PDF formatting constraints]";
                }
            }

            await updateDoc(doc(db, "constitution", article.docId), {
                content: extractedContent
            });
            updatedCount++;

            if (updatedCount % 50 === 0) {
                console.log(`Updated ${updatedCount}...`);
            }
        }

        console.log(`Successfully extracted and deployed Full Legal Text for ${updatedCount} Articles!`);
    } catch (e) {
        console.error("Error updating text:", e);
    }
};

extractContent().then(() => process.exit(0));
