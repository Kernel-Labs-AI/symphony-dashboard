import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import IssueDetail from "./IssueDetail";
import Usage from "./Usage";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/issue/:identifier" element={<IssueDetail />} />
        <Route path="/usage" element={<Usage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
