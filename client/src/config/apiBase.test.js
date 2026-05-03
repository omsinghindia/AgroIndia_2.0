import { getApiBase, getSocketUrl } from "./apiBase";

describe("apiBase", () => {
  const backup = { ...process.env };

  afterEach(() => {
    process.env.REACT_APP_API_URL = backup.REACT_APP_API_URL;
    process.env.REACT_APP_SOCKET_URL = backup.REACT_APP_SOCKET_URL;
  });

  it("getApiBase honors REACT_APP_API_URL", () => {
    process.env.REACT_APP_API_URL = "http://api.test:8000";
    expect(getApiBase()).toBe("http://api.test:8000");
  });

  it("getSocketUrl maps localhost to 127.0.0.1 when set via env", () => {
    process.env.REACT_APP_SOCKET_URL = "http://localhost:7000";
    expect(getSocketUrl()).toBe("http://127.0.0.1:7000");
  });
});
