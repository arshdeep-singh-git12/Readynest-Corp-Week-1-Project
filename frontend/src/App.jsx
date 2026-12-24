import { useState } from "react";
import Login from "./pages/login";

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) return <Login onLogin={setUser} />;
  return <h1>{user.role} dashboard coming soon</h1>;
}