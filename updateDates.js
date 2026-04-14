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

const update = async () => {
    const snap = await getDocs(collection(db, "bills"));
    const docs = snap.docs;

    // Set 4 bills to be "active" (within the last 7 days) and the rest to be "previous" (>7 days old)
    for (let i = 0; i < docs.length; i++) {
        const d = docs[i];
        const dateObj = new Date();

        if (i < 4) {
            // Randomly 1 to 5 days ago, so they show as active (7 days limit)
            dateObj.setDate(dateObj.getDate() - (i + 1));
        } else {
            // >= 10 days ago, so they are expired "previous bills"
            dateObj.setDate(dateObj.getDate() - (i + 10));
        }

        const options = { year: 'numeric', month: 'short', day: '2-digit' };
        const formattedDate = dateObj.toLocaleDateString('en-GB', options);

        await updateDoc(doc(db, "bills", d.id), {
            date: formattedDate
        });
        console.log(`Updated ${d.id} to ${formattedDate}`);
    }
}
update().then(() => process.exit(0));
