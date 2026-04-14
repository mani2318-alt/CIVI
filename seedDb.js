import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAuA0F7SKf08Lvl7yyGkCZdUqkTM55n8Ng",
    authDomain: "civicapp-ec0bc.firebaseapp.com",
    projectId: "civicapp-ec0bc",
    storageBucket: "civicapp-ec0bc.firebasestorage.app",
    messagingSenderId: "468710001416",
    appId: "1:468710001416:web:558be5e6dccd21249fbabd",
    measurementId: "G-WLYWXGPV76"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const seedBills = async () => {
    const billsRef = collection(db, "bills");
    const snapshot = await getDocs(billsRef);

    if (!snapshot.empty) {
        console.log("Bills already seeded!");
        return;
    }

    const mockBills = [
        {
            title: "Digital Data Protection Bill",
            summary: "Establishes a framework for processing digital personal data, ensuring citizens' privacy rights while allowing data use for lawful purposes.",
            category: "Technology",
            introducedBy: "Ministry of IT",
            date: "12 Aug 2025"
        },
        {
            title: "National Education Policy Implementation",
            summary: "Restructures school curriculum to 5+3+3+4 system and promotes regional languages in primary education across all states.",
            category: "Education",
            introducedBy: "Ministry of Education",
            date: "25 Sep 2025"
        },
        {
            title: "Urban Startup Subsidy Scheme",
            summary: "Provides tax benefits and subsidized loans to tech startups registered in tier 2 and tier 3 cities to boost local economies.",
            category: "Economy",
            introducedBy: "Finance Ministry",
            date: "04 Oct 2025"
        }
    ];

    console.log("Seeding Bills...");
    for (const bill of mockBills) {
        await addDoc(billsRef, bill);
        console.log(`Added bill: ${bill.title}`);
    }
};

seedBills().then(() => {
    console.log("Database seeded successfully!");
    process.exit(0);
}).catch(err => {
    console.error("Error seeding database:", err);
    process.exit(1);
});
