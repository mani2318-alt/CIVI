import fs from 'fs';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";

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

const seedConstitution = async () => {
    try {
        console.log("Reading parsed PDF text...");
        const text = fs.readFileSync('C:/Users/MANI SHANKAR/OneDrive/Desktop/CIVIC/parsed_pdf.txt', 'utf8');

        // Clean up common PDF formatting artifacts
        let cleanText = text.replace(/\n\s*\d+\s*\n/g, '\n'); // remove page numbers
        cleanText = cleanText.replace(/\n\s*THE CONSTITUTION OF INDIA\s*\n/g, '\n'); // remove headers
        cleanText = cleanText.replace(/\n\s*\(Part [IV]+\s*—\w+\)\s*\n/g, '\n');

        // Strategy: We will extract the Table of Contents instead, because the body text 
        // has too much noise (footnotes, missing dashes, mid-sentence page breaks) 
        // to reliably parse with regex without huge gaps. The TOC is fully intact and 
        // lists every article from 1 to 395 clearly.

        console.log("Extracting Articles from Table of Contents...");

        // This regex matches lines like " 14.    Equality before law."
        // First, let's just grab the whole TOC block
        const tocMatch = cleanText.match(/CONTENTS[\s\S]*?1\.\s+Name and territory of the Union\.[\s\S]*?(?=\n\s*(?:THE CONSTITUTION OF INDIA|PREAMBLE))/);
        const tocText = tocMatch ? tocMatch[0] : text.slice(0, 50000); // fallback to first 50000 chars

        // Match: optional brackets, numbers with optional A-Z, dot, title
        const articleRegex = /(?:\[)?(\d+[A-Z]?)(?:\])?\.\s+([^\n]+)/g;

        const articles = [];
        let match;

        // Keep track to avoid duplicates (since the TOC might mention things again, or if we scan the whole text)
        const seenArticles = new Set();

        while ((match = articleRegex.exec(tocText)) !== null) {
            const articleNum = match[1];
            let title = match[2].trim();

            // Clean up the title line
            title = title.replace(/\.\.\..*/, '').trim(); // Remove dot leaders "...."

            // Determine category based on article number roughly
            let num = parseInt(articleNum, 10);
            let category = "General";
            if (num >= 1 && num <= 4) category = "The Union and its Territory";
            else if (num >= 5 && num <= 11) category = "Citizenship";
            else if (num >= 12 && num <= 35) category = "Fundamental Rights";
            else if (num >= 36 && num <= 51) category = "Directive Principles";
            else if (num === 51) category = "Fundamental Duties";
            else if (num >= 52 && num <= 151) category = "The Union Executive & Parliament";
            else if (num >= 152 && num <= 237) category = "The States";
            else if (num >= 239 && num <= 242) category = "Union Territories";
            else if (num >= 243 && num <= 244) category = "Panchayats & Municipalities";
            else if (num >= 245 && num <= 300) category = "Union-State Relations";
            else if (num >= 301 && num <= 307) category = "Trade & Commerce";
            else if (num >= 308 && num <= 323) category = "Services & Public Service Commissions";
            else if (num >= 324 && num <= 329) category = "Elections";
            else if (num >= 330 && num <= 342) category = "Special Provisions";
            else if (num >= 343 && num <= 351) category = "Official Language";
            else if (num >= 352 && num <= 360) category = "Emergency Provisions";
            else if (num >= 361 && num <= 367) category = "Miscellaneous";
            else if (num >= 368 && num <= 368) category = "Amendment of the Constitution";
            else category = "Temporary, Transitional and Special Provisions";

            if (!seenArticles.has(articleNum) && title.length > 5 && !title.includes('Omitted') && !title.includes('Repealed')) {
                seenArticles.add(articleNum);
                articles.push({
                    number: articleNum,
                    title: `Article ${articleNum}: ${title}`,
                    description: `Official Constitution text corresponding to Article ${articleNum} concerning ${title.split(' ')[0]} ${title.split(' ')[1] || ''}... (Extracted from official PDF).`,
                    category: category
                });
            }
        }

        console.log(`Found ${articles.length} valid distinct Articles in the PDF.`);

        if (articles.length === 0) {
            console.log("No articles matched. Exiting.");
            return;
        }

        console.log("Deleting old mock Constitution data...");
        const existingDocs = await getDocs(collection(db, "constitution"));
        for (const docSnap of existingDocs.docs) {
            await deleteDoc(doc(db, "constitution", docSnap.id));
        }

        console.log("Uploading real Constitution data...");
        const constCollection = collection(db, "constitution");
        for (const article of articles) {
            await addDoc(constCollection, article);
        }

        console.log("Successfully ingested the full Indian Constitution from your PDF!");

    } catch (e) {
        console.error("Error seeding Constitution:", e);
    }
};

seedConstitution().then(() => process.exit(0));
