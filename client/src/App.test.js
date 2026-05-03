jest.mock("socket.io-client", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    on: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn(),
  })),
}));

import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Login from "./components/Authentication/login_component";

test("farmer login screen renders", () => {
  render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  );
  expect(screen.getByRole("heading", { name: /farmer login/i })).toBeInTheDocument();
  expect(screen.getByText(/AgroIndia/i)).toBeInTheDocument();
});
