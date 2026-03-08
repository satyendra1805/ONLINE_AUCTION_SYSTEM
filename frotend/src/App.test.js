import { render, screen } from "@testing-library/react";

jest.mock("./components/Navbar/Navbar", () => () => <div>Navbar</div>);
jest.mock("./components/Footer/Footer", () => () => <div>Footer</div>);

// Mock route components to keep this test as a pure App routing smoke test.
jest.mock("./pages/Home/Home", () => () => <div>Home</div>);
jest.mock("./pages/UserLogin/UserLogin", () => () => <div>UserLogin</div>);
jest.mock("./pages/Register/Register", () => () => <div>Register</div>);
jest.mock("./pages/RegisterSeller/RegisterSeller", () => () => <div>RegisterSeller</div>);
jest.mock("./pages/UserHome/UserHome", () => () => <div>UserHome</div>);
jest.mock("./pages/PostAuction/PostAuction", () => () => <div>PostAuction</div>);
jest.mock("./pages/AuctionStatus/AuctionStatus", () => () => <div>AuctionStatus</div>);
jest.mock("./pages/LiveAuctions/LiveAuctions", () => () => <div>LiveAuctions</div>);
jest.mock("./pages/MyBidding/MyBidding", () => () => <div>MyBidding</div>);
jest.mock("./pages/AdminHome/AdminHome", () => () => <div>AdminHome</div>);
jest.mock("./pages/UserDetails/UserDetails", () => () => <div>UserDetails</div>);
jest.mock("./pages/BiddingDetails/BiddingDetails", () => () => <div>BiddingDetails</div>);
jest.mock("./pages/Graph/Graph", () => () => <div>Graph</div>);
jest.mock("./pages/Profile/Profile", () => () => <div>Profile</div>);
jest.mock("./pages/Orders/Orders", () => () => <div>Orders</div>);
jest.mock("./pages/Invoice/Invoice", () => () => <div>Invoice</div>);
jest.mock("./pages/Payment/Payment", () => () => <div>Payment</div>);

import App from "./App";

test("renders app chrome", () => {
  render(<App />);
  expect(screen.getByText("Navbar")).toBeInTheDocument();
});
