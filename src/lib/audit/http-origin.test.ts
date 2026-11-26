import { it, expect } from "vitest";
import { sameOrigin } from "../tutor/http";
const request = (url: string, origin: string, host?: string, extra: Record<string,string> = {}) => new Request(url,{headers:{origin,...(host?{host}:{}),...extra}});
it("accepts the browser's real host when Next's internal bind URL is 0.0.0.0", () => {
  expect(sameOrigin(request("http://0.0.0.0:3000/api/tutor","http://127.0.0.1:3000","127.0.0.1:3000"))).toBe(true);
  expect(sameOrigin(request("http://localhost/api/tutor","http://localhost"))).toBe(true);
});
it("rejects cross-origin, malformed host and non-origin URL strings", () => {
  for(const [origin,host] of [
    ["https://evil.example","lab.example"], ["null","lab.example"],
    ["https://lab.example/path","lab.example"], ["https://lab.example/","lab.example"],
    ["https://lab.example","user@lab.example"], ["https://lab.example","lab.example/path"],
    ["http://lab.example","lab.example"], ["https://lab.example","lab.example?bad=1"],
  ]) expect(sameOrigin(request("https://internal.invalid/api/tutor",origin,host))).toBe(false);
});
it("does not use caller-supplied forwarded host/protocol as an origin allowlist", () => {
  expect(sameOrigin(request("https://internal.invalid/api/tutor","https://evil.example","lab.example",{"x-forwarded-host":"evil.example","x-forwarded-proto":"https"}))).toBe(false);
});
it("preserves the request scheme when a trusted ingress preserves the original Host", () => {
  expect(sameOrigin(request("https://internal.invalid/api/tutor","https://lab.example","lab.example"))).toBe(true);
  expect(sameOrigin(request("http://internal.invalid/api/tutor","https://lab.example","lab.example"))).toBe(false);
});
