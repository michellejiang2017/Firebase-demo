import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

function App() {
  const [response, setResponse] = useState("");
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "pollResponses"), orderBy("upvotes", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setResponses(data);
    });

    return () => unsubscribe();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    if (response.trim() === "") return;

    await addDoc(collection(db, "pollResponses"), {
      text: response,
      upvotes: 0,
    });

    setResponse("");
  }

  async function handleUpvote(id) {
    const responseRef = doc(db, "pollResponses", id);

    await updateDoc(responseRef, {
      upvotes: increment(1),
    });
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Best place to study on campus?</h1>

      <form onSubmit={handleSubmit}>
        <input
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder="Type your answer..."
        />
        <button type="submit">Submit</button>
      </form>

      <h2>Responses</h2>

      {responses.map((item) => (
        <div key={item.id} style={{ marginBottom: "1rem" }}>
          <p>{item.text}</p>
          <button onClick={() => handleUpvote(item.id)}>
            Upvote: {item.upvotes}
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;