import "./design.css";
import Button from "../components/ui/Buttons.jsx";

function Leftlog() {
  return (
    <div className="left-container">
      <div className="Logo">
        <img src="/path/to/logo.png" alt="Logo" />
        <h2>SmartSales</h2>
      </div>
      <h1>
        See what sold. <br></br>Know what is next.
      </h1>
      <p>
        Sales, Products, and a forecast build from this store's own history.
      </p>
    </div>
  );
}

function Rightlog() {
  return (
    <div className="right-container">
      <div className="login-header">
        <h1>Sign in</h1>
        <p>BrightCorner Market</p>
      </div>
      <form>
        <label for="email">Email</label>
        <input type="email" id="email" placeholder="Email" />
        <label for="password">Password</label>
        <input type="password" id="password" placeholder="Password" />
        <Button className="reg-btn" text="Sign in" color="#2563EB"/>
      </form>
    </div>
  );
}

export default function Login() {
  return (
    <div className="login-page">
      <Leftlog />
      <Rightlog />
    </div>
  );
}
