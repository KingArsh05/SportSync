import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY || "dummy_groq_key_to_prevent_startup_crash";
const groq = new Groq({
  apiKey,
});

export default groq;