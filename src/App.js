import React, { useState } from 'react';
import { db, auth, provider } from './firebase';
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { signInWithPopup, signOut } from "firebase/auth";
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import './App.css';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.continuous = false;
recognition.lang = "en-US";

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  
const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, provider);
  setUser(result.user);
};

const logout = async () => {
  await signOut(auth);
  setUser(null);
};

 const speakResult = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
  };

const handleAddCustomerByVoice = async (voiceText) => {
  setLoading(true);

  const text = voiceText.toLowerCase();

  // Example: "add customer Ravi Sharma balance 200"
  const nameMatch = voiceText.match(/add customer (.*?) balance/i);
  const balanceMatch = voiceText.match(/balance (.*?) phone/i);
  const phoneMatch = voiceText.match(/phone(.*)/i)

  if (!nameMatch || !balanceMatch) {
    speakResult("Please say add customer, name, balance and phone number clearly");
    setLoading(false);
    return;
  }

  const customerName = nameMatch[1].trim();
  const customerBalance = balanceMatch[1].trim() + " rupees";
  const customerPhone = phoneMatch[1].trim();

  const newCustomer = {
    name: customerName,
    balance: customerBalance,
    phone: customerPhone,
    address: "Address not added",
    status: "active"
  };

  await addDoc(collection(db, "customers"), newCustomer);

  speakResult(`${customerName} added successfully`);
  setTranscript(voiceText);
  setResults([newCustomer]);
  setLoading(false);
};

 const handleVoiceQuery = async (name) => {
    setLoading(true);
    
    // We add .trim() here to remove any accidental spaces from the mic
    const cleanNameForQuery = name.trim(); 
    
    console.log("Searching Firebase for:", `|${cleanNameForQuery}|`);

    const q = query(
      collection(db, "customers"), 
      where("name", "==", cleanNameForQuery)
    );

    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => doc.data());
    
    setResults(data);
    // SPEAK BACK RESULT
    if (data.length > 0) {
      speakResult(
        `${data[0].name} has a pending balance of ${data[0].balance}`
      );
    } else {
      speakResult("No customer found");
    }

    setLoading(false);
  };
  const startRecording = () => {
    setIsRecording(true);
    recognition.start();
  };

  // Move this INSIDE the App function
  recognition.onresult = (event) => {
    const rawText = event.results[0][0].transcript;
    
    // Clean period and "search for", but keep Capital Letters for "Naveen Kumar"
    const cleanName = rawText
      .replace(/\./g, "") 
      .replace(/search for/i, "") 
      .trim();

    setTranscript(cleanName);
    setIsRecording(false);
    
    console.log("Searching Firebase for:", cleanName); 
    if (rawText.toLowerCase().startsWith("add customer")) {
      handleAddCustomerByVoice(rawText);
    }
   else {
    handleVoiceQuery(cleanName);
    } 
  };

  // Optional: Handle errors so the app doesn't crash if mic fails
  recognition.onerror = () => {
    setIsRecording(false);
  };
  
 if (!user) {
    return (
      <div className="app-container">
        <header>
          <h1>Vendor Assistant</h1>
        </header>

        <button
          onClick={loginWithGoogle}
          className="login-btn"
        >
          Login with Google
        </button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header>
        <h1>Vendor Assistant</h1>
         <button onClick={logout} className="logout-btn">
            Logout
        </button>
      </header>

      <main>
        <div className="voice-section">
          <p>{isRecording ? "Listening..." : "Tap the mic and say a name"}</p>
          <button 
            className={`mic-btn ${isRecording ? 'active' : ''}`} 
            onClick={startRecording}
          >
            🎤
          </button>
    
          {transcript && <p className="transcript">" {transcript} "</p>}
        </div>

        <div className="results-section">
          {loading && <p>Searching database...</p>}
          {results.length > 0 ? (
            results.map((user, index) => (
              <div key={index} className="card">
                <h3>{user.name}</h3>
                <p><strong>Address:</strong> {user.address}</p>
                <p><strong>Status:</strong> {user.status}</p>
                <p><strong>Newspaper Name:</strong>{user.newspaper}</p>
                <p><strong>Phone:</strong>{user.phone}</p>
                <p className="balance"><strong>Balance:</strong> {user.balance}</p>
              </div>
            ))
          ) : (
            !loading && transcript && <p>No customer found.</p>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;